/** Composable that provides an authenticated fetch wrapper. */
import type { Database } from '~/types/database.types'

export function useAuthFetch() {
  const supabase = useSupabaseClient<Database>()

  /** Fetch with auth token. Drop-in replacement for $fetch(). */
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
