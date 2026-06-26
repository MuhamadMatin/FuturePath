export default defineEventHandler(async (event) => {
  const userId = await getUserIdFromEvent(event)
  const body = await readBody(event)
  const admin = useSupabaseAdmin()

  // Update basic profile fields
  const { error: profileError } = await admin
    .from('users')
    .update({
      full_name: body.full_name,
      birth_date: body.birth_date || null,
      updated_by: userId,
    })
    .eq('id', userId)

  if (profileError) {
    throw createError({ statusCode: 500, message: 'Failed to update profile: ' + profileError.message })
  }

  // Update skills: delete old, insert new
  if (Array.isArray(body.skills)) {
    // Soft delete existing skills
    await admin
      .from('user_skills')
      .delete()
      .eq('user_id', userId)

    // Insert new skills
    if (body.skills.length > 0) {
      const skillRows = body.skills.map((s: { skill_id: string; proficiency_level?: string }) => ({
        user_id: userId,
        skill_id: s.skill_id,
        proficiency_level: s.proficiency_level || null,
        created_by: userId,
      }))

      const { error: skillError } = await admin
        .from('user_skills')
        .insert(skillRows)

      if (skillError) {
        throw createError({ statusCode: 500, message: 'Failed to update skills: ' + skillError.message })
      }
    }
  }

  // Update educations: delete old, insert new
  if (Array.isArray(body.educations)) {
    await admin
      .from('user_educations')
      .delete()
      .eq('user_id', userId)

    if (body.educations.length > 0) {
      const eduRows = body.educations.map((e: { institution_id: string; major: string; start_year: number; end_year?: number }) => ({
        user_id: userId,
        institution_id: e.institution_id,
        major: e.major,
        start_year: e.start_year,
        end_year: e.end_year || null,
        created_by: userId,
      }))

      const { error: eduError } = await admin
        .from('user_educations')
        .insert(eduRows)

      if (eduError) {
        throw createError({ statusCode: 500, message: 'Failed to update educations: ' + eduError.message })
      }
    }
  }

  return { success: true }
})
