/** Global session guard composable with non-blocking periodic verification. */
import type { Database } from '~/types/database.types'

const SESSION_RECHECK_INTERVAL_MS = 60_000
const TOKEN_EXPIRY_BUFFER_MS = 30_000

let activeCheckPromise: Promise<boolean> | null = null
let authListenerInitialized = false

export function useSessionGuard() {
  const supabase = useSupabaseClient<Database>()
  const user = useSupabaseUser()
  const { clearUserRole } = useUserRole()
  const isSessionExpired = useState<boolean>('session-expired', () => false)
  const lastVerifiedAt = useState<number>('session-last-verified-at', () => 0)
  const sessionExpiresAtMs = useState<number>('session-expires-at-ms', () => 0)

  function syncVerifiedTimestamp(expiresAtSeconds?: number) {
    lastVerifiedAt.value = Date.now()
    if (typeof expiresAtSeconds === 'number') {
      sessionExpiresAtMs.value = expiresAtSeconds * 1000
    }
  }

  function resetVerificationCache() {
    lastVerifiedAt.value = 0
    sessionExpiresAtMs.value = 0
  }

  /** Returns true when cached JWT expiry time is already in the past. */
  function isTokenExpiredLocally(): boolean {
    return (
      sessionExpiresAtMs.value > 0 &&
      Date.now() >= sessionExpiresAtMs.value
    )
  }

  /** Returns true when session was verified recently and token is not near expiry. */
  function isSessionFresh(): boolean {
    if (isSessionExpired.value || lastVerifiedAt.value === 0) return false

    const now = Date.now()
    const withinInterval = now - lastVerifiedAt.value < SESSION_RECHECK_INTERVAL_MS
    const tokenNotNearExpiry =
      sessionExpiresAtMs.value === 0 ||
      sessionExpiresAtMs.value - now > TOKEN_EXPIRY_BUFFER_MS

    return withinInterval && tokenNotNearExpiry
  }

  /** Check whether the current Supabase session is valid (deduplicated). */
  function checkSession(): Promise<boolean> {
    if (activeCheckPromise) {
      return activeCheckPromise
    }

    activeCheckPromise = (async () => {
      try {
        const { data, error } = await supabase.auth.getSession()

        if (error || !data?.session) {
          resetVerificationCache()
          isSessionExpired.value = true
          return false
        }

        let activeSession = data.session
        const expiresAt = activeSession.expires_at
        if (expiresAt && expiresAt * 1000 <= Date.now() + TOKEN_EXPIRY_BUFFER_MS) {
          const { data: refreshData, error: refreshError } =
            await supabase.auth.refreshSession()
          if (refreshError || !refreshData?.session) {
            resetVerificationCache()
            isSessionExpired.value = true
            return false
          }
          activeSession = refreshData.session
        }

        isSessionExpired.value = false
        syncVerifiedTimestamp(activeSession.expires_at)
        return true
      } catch {
        resetVerificationCache()
        isSessionExpired.value = true
        return false
      } finally {
        activeCheckPromise = null
      }
    })()

    return activeCheckPromise
  }

  /** Trigger session verification in the background without blocking navigation. */
  function verifySessionInBackground() {
    if (!import.meta.client || isSessionFresh()) return
    void checkSession()
  }

  /** Full session cleanup. */
  async function performLogout() {
    try {
      await supabase.auth.signOut()
    } catch (e) {
      console.warn('[SessionGuard] signOut error (non-fatal):', e)
    }

    if (import.meta.client) {
      try { localStorage.clear() } catch {}
      try { sessionStorage.clear() } catch {}

      document.cookie.split(';').forEach((c) => {
        const name = c.split('=')[0]?.trim()
        if (name) {
          document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`
        }
      })
    }

    resetVerificationCache()
    clearUserRole()
    isSessionExpired.value = false
    await navigateTo('/login', { replace: true })
  }

  /** Auth state and tab visibility listener. */
  function initAuthListener() {
    if (!import.meta.client || authListenerInitialized) return
    authListenerInitialized = true

    supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        resetVerificationCache()
        clearUserRole()
        isSessionExpired.value = true
        return
      }

      if (
        (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') &&
        session
      ) {
        isSessionExpired.value = false
        syncVerifiedTimestamp(session.expires_at)
      }
    })

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && user.value && !isSessionFresh()) {
        verifySessionInBackground()
      }
    })
  }

  return {
    isSessionExpired,
    isSessionFresh,
    isTokenExpiredLocally,
    checkSession,
    verifySessionInBackground,
    performLogout,
    initAuthListener,
  }
}
