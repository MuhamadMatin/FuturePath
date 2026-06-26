export default defineEventHandler(async (event) => {
  const userId = await getUserIdFromEvent(event)
  const client = await getSupabaseClient(event)

  // Fetch user profile
  const { data: profile, error: profileError } = await client
    .from('users')
    .select('id, full_name, birth_date, auth_provider, created_at')
    .eq('id', userId)
    .single()

  if (profileError) {
    throw createError({ statusCode: 500, message: 'Failed to fetch profile' })
  }

  // Fetch user skills with category info
  const { data: userSkills } = await client
    .from('user_skills')
    .select(`
      id,
      proficiency_level,
      skill:skills (
        id,
        name,
        category:skill_categories (
          id,
          name
        )
      )
    `)
    .eq('user_id', userId)

  // Fetch user educations with institution info
  const { data: userEducations } = await client
    .from('user_educations')
    .select(`
      id,
      major,
      start_year,
      end_year,
      institution:institutions (
        id,
        name,
        type
      )
    `)
    .eq('user_id', userId)

  return {
    profile,
    skills: userSkills || [],
    educations: userEducations || [],
  }
})
