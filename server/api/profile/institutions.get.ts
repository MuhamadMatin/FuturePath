export default defineEventHandler(async (event) => {
  const admin = useSupabaseAdmin()

  const { data, error } = await admin
    .from('institutions')
    .select('id, name, type')
    .is('deleted_at', null)
    .order('type')
    .order('name')

  if (error) {
    throw createError({ statusCode: 500, message: 'Failed to fetch institutions' })
  }

  return data || []
})
