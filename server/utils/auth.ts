import { H3Event } from 'h3'
import { getUserIdFromEvent } from './supabaseServer'

/**
 * Validates the user session from the request event.
 * Returns the user ID if authenticated, throws 401 otherwise.
 */
export async function requireUser(event: H3Event): Promise<string> {
  const userId = await getUserIdFromEvent(event)
  if (!userId) {
    throw createError({
      statusCode: 401,
      message: 'Unauthorized: User is not logged in',
    })
  }
  return userId
}
