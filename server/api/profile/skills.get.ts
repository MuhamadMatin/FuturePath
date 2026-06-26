export default defineEventHandler(async (event) => {
  const admin = useSupabaseAdmin()

  const { data, error } = await admin
    .from('skills')
    .select(`
      id,
      name,
      category:skill_categories (
        id,
        name
      )
    `)
    .is('deleted_at', null)
    .order('name')

  if (error) {
    throw createError({ statusCode: 500, message: 'Failed to fetch skills' })
  }

  return data || []
})
