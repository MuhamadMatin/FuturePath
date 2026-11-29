/** Global session guard composable. */
import type { Database } from '~/types/database.types'

export function useSessionGuard() {
  const supabase = useSupabaseClient<Database>()
  const isSessionExpired = useState<boolean>('session-expired', () => false)

  /** Check whether the current Supabase session is valid. */
  async function checkSession(): Promise<boolean> {
    try {
      const { data, error } = await supabase.auth.getSession()

      if (error || !data?.session) {
        isSessionExpired.value = true
        return false
      }

      // Check if the access token has expired
      const expiresAt = data.session.expires_at
      if (expiresAt && expiresAt * 1000 < Date.now()) {
        // Try to refresh
        const { data: refreshData, error: refreshError } = await supabase.auth.refreshSession()
        if (refreshError || !refreshData?.session) {
          isSessionExpired.value = true
          return false
        }
      }

      isSessionExpired.value = false
      return true
    } catch {
      isSessionExpired.value = true
      return false
    }
  }

  /** Full session cleanup. */
  async function performLogout() {
    try {
      await supabase.auth.signOut()
    } catch (e) {
      console.warn('[SessionGuard] signOut error (non-fatal):', e)
    }

    // Clear all client-side storage
    if (import.meta.client) {
      try { localStorage.clear() } catch {}
      try { sessionStorage.clear() } catch {}

      // Clear all cookies accessible to JS
      document.cookie.split(';').forEach((c) => {
        const name = c.split('=')[0].trim()
        if (name) {
          document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`
        }
      })
    }

    isSessionExpired.value = false
    await navigateTo('/login', { replace: true })
  }

  /** Auth state listener. */
  function initAuthListener() {
    if (!import.meta.client) return

    supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        isSessionExpired.value = true
      }
      if (event === 'TOKEN_REFRESHED') {
        isSessionExpired.value = false
      }
    })
  }

  return {
    isSessionExpired,
    checkSession,
    performLogout,
    initAuthListener,
  }
}
