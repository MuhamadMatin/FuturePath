import type { UserRoleCode } from '~/types/database.types'
import {
  BK_WORKSPACE_ROLES,
  STUDENT_WORKSPACE_ROLES,
  TEACHER_MANAGEMENT_ROLES,
  getDefaultRouteForRole,
} from '~/composables/useUserRole'

function resolveAllowedRolesByPath(path: string): readonly UserRoleCode[] {
  if (path === '/bk/kelola-guru' || path.startsWith('/bk/kelola-guru/')) {
    return TEACHER_MANAGEMENT_ROLES
  }

  if (path === '/bk' || path.startsWith('/bk/')) {
    return BK_WORKSPACE_ROLES
  }

  if (path === '/super-admin' || path.startsWith('/super-admin/')) {
    return ['super_admin']
  }

  return STUDENT_WORKSPACE_ROLES
}

export default defineNuxtRouteMiddleware(async (to) => {
  const user = useSupabaseUser()
  if (!user.value) {
    return navigateTo('/login')
  }

  const { fetchUserRole } = useUserRole()
  const userRole = await fetchUserRole()

  if (!userRole) {
    return navigateTo('/login')
  }

  // Super Admin (developer) has unrestricted access to all roles & features
  if (userRole === 'super_admin') {
    return
  }

  const metaAllowedRoles = Array.isArray(to.meta.allowedRoles)
    ? (to.meta.allowedRoles as UserRoleCode[])
    : null

  const allowedRoles =
    metaAllowedRoles && metaAllowedRoles.length > 0
      ? metaAllowedRoles
      : resolveAllowedRolesByPath(to.path)

  if (allowedRoles.includes(userRole)) {
    return
  }

  const fallbackRoute = getDefaultRouteForRole(userRole)
  if (to.path === fallbackRoute) {
    return
  }

  return navigateTo(fallbackRoute)
})
