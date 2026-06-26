/**
 * Composable that provides an authenticated fetch wrapper.
 *
 * Ensures Supabase session token is sent as Authorization header
 * on all API requests to server routes. Also includes credentials
 * so browser cookies are forwarded as a secondary auth path.
 *
 * This fixes the 401 Unauthorized errors that occur when:
 * - Google OAuth session is in memory but cookies haven't synced yet
 * - $fetch() in onMounted() doesn't forward Supabase session cookies
 * - serverSupabaseUser(event) returns null on the server side
 *
 * The server-side getUserIdFromEvent() will try cookies first,
 * then fall back to the Bearer token this composable provides.
 */
import type { Database } from '~/types/database.types'

export function useAuthFetch() {
  const supabase = useSupabaseClient<Database>()

  /**
   * Fetch with auth token. Drop-in replacement for `$fetch()`.
   * Automatically attaches the Supabase access_token as Bearer token
   * and includes credentials for cookie forwarding.
   */
  async function authFetch<T = any>(
    url: string,
    options: Record<string, any> = {}
  ): Promise<T> {
    // Get the current session's access token
    const { data: sessionData } = await supabase.auth.getSession()
    const accessToken = sessionData?.session?.access_token

    if (!accessToken) {
      console.warn('[authFetch] No access token found in session. Request may fail with 401.')
    }

    // Merge Authorization header
    const headers: Record<string, string> = {
      ...(options.headers || {}),
    }

    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`
    }

    return $fetch<T>(url, {
      ...options,
      headers,
      // Also forward browser cookies as a redundant auth path
      credentials: 'include',
    })
  }

  return { authFetch }
}
