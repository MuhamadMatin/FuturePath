const PUBLIC_ROUTES = new Set(['/', '/login', '/register', '/confirm'])

export default defineNuxtRouteMiddleware(async (to) => {
  const user = useSupabaseUser()
  const isPublicRoute = PUBLIC_ROUTES.has(to.path)

  // Redirect logged-in users away from login and register pages based on their role
  if ((to.path === '/login' || to.path === '/register') && user.value) {
    const { resolveHomeRoute } = useUserRole()
    const homeRoute = await resolveHomeRoute()
    if (to.path !== homeRoute) {
      return navigateTo(homeRoute)
    }
    return
  }

  // For protected routes, verify session presence
  if (!isPublicRoute && !user.value) {
    const { clearUserRole } = useUserRole()
    clearUserRole()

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
