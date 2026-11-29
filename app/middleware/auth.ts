export default defineNuxtRouteMiddleware(async (to) => {
  const user = useSupabaseUser()

  // Routes that don't require auth
  const publicRoutes = ['/login', '/register', '/', '/confirm']
  const isPublicRoute = publicRoutes.includes(to.path)

  // Redirect logged-in users away from login and register pages
  if ((to.path === '/login' || to.path === '/register') && user.value) {
    return navigateTo('/dashboard')
  }

  // For protected routes, verify session presence
  if (!isPublicRoute && !user.value) {
    // Only trigger modal if user was previously logged in (not a fresh visit)
    if (import.meta.client) {
      const hasSessionHistory =
        localStorage.getItem('futurepath-theme') !== null ||
        sessionStorage.length > 0
      if (hasSessionHistory) {
        const { isSessionExpired } = useSessionGuard()
        isSessionExpired.value = true
        return false
      }
    }
    return navigateTo('/login')
  }

  // For authenticated users on protected routes, avoid blocking every route switch
  if (!isPublicRoute && user.value && import.meta.client) {
    const {
      isTokenExpiredLocally,
      isSessionFresh,
      checkSession,
      verifySessionInBackground,
    } = useSessionGuard()

    // Only block navigation when the cached token is already known to be expired
    if (isTokenExpiredLocally()) {
      const isValid = await checkSession()
      if (!isValid) {
        return false
      }
      return
    }

    // Re-verify periodically in the background without delaying page transition
    if (!isSessionFresh()) {
      verifySessionInBackground()
    }
  }
})
