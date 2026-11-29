import type { UserRoleCode } from './database.types'

declare module 'nuxt/app' {
  interface PageMeta {
    /** Roles explicitly permitted to access this page (super_admin is always allowed). */
    allowedRoles?: UserRoleCode[]
  }
}

export {}
