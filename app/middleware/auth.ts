export default defineNuxtRouteMiddleware(async (to) => {
  const user = useSupabaseUser()

  // Routes that don't require auth
  const publicRoutes = ['/login', '/register', '/', '/confirm']
  const isPublicRoute = publicRoutes.includes(to.path)

  // Redirect logged-in users away from login and register pages
  if ((to.path === '/login' || to.path === '/register') && user.value) {
    return navigateTo('/dashboard')
  }

  // For protected routes, verify session validity
  if (!isPublicRoute && !user.value) {
    // Only trigger modal if user was previously logged in (not a fresh visit)
    if (import.meta.client) {
      const hasSessionHistory = localStorage.getItem('futurepath-theme') !== null
        || sessionStorage.length > 0
      if (hasSessionHistory) {
        const { isSessionExpired } = useSessionGuard()
        isSessionExpired.value = true
        return false
      }
    }
    return navigateTo('/login')
  }

  // For authenticated users on protected routes, verify token is still valid
  if (!isPublicRoute && user.value && import.meta.client) {
    const { checkSession } = useSessionGuard()
    const isValid = await checkSession()
    if (!isValid) {
      // Modal will be shown by the session guard
      return false
    }
  }
})
