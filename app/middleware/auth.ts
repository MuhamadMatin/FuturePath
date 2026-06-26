export default defineNuxtRouteMiddleware((to) => {
  const user = useSupabaseUser()

  // Protect all /dashboard routes
  if (to.path.startsWith('/dashboard') && !user.value) {
    return navigateTo('/login')
  }

  // Redirect logged-in users away from login and register pages
  if ((to.path === '/login' || to.path === '/register') && user.value) {
    return navigateTo('/dashboard')
  }
})
