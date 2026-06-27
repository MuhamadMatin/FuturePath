import { createClient } from '@supabase/supabase-js'
import { serverSupabaseUser, serverSupabaseClient } from '#supabase/server'
import type { Database } from '~/types/database.types'
import type { H3Event } from 'h3'

/** UUID v4 regex for strict validation */
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * Validate that a value is a proper UUID string.
 */
export function isValidUUID(val: unknown): val is string {
  return typeof val === 'string' && UUID_REGEX.test(val)
}

/**
 * Create a Supabase client using the service_role key (bypasses RLS).
 * Use this for server-side operations where admin access is needed
 * (e.g., Gemini API endpoints that also need to write to DB).
 */
export function useSupabaseAdmin() {
  const config = useRuntimeConfig()
  const supabaseUrl = config.public?.supabaseUrl || process.env.NUXT_PUBLIC_SUPABASE_URL || ''
  const supabaseServiceKey = config.supabaseServiceKey || process.env.SUPABASE_SERVICE_ROLE_KEY || ''

  if (!supabaseUrl || !supabaseServiceKey) {
    console.error('[useSupabaseAdmin] Missing config:', {
      hasUrl: !!supabaseUrl,
      hasKey: !!supabaseServiceKey,
    })
    throw createError({
      statusCode: 500,
      message: 'Supabase server configuration missing',
    })
  }

  return createClient<Database>(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}

/**
 * Extract Bearer token from the Authorization header, if present.
 */
function getBearerToken(event: H3Event): string | null {
  const authHeader = getHeader(event, 'authorization')
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7)
  }
  return null
}

/**
 * Get the authenticated user ID from the request event.
 *
 * Strategy (with fallback for post-OAuth cookie sync issues):
 *  1. Try @nuxtjs/supabase's serverSupabaseUser (reads from cookies).
 *  2. If cookies fail, check for Authorization: Bearer <token> header.
 *     Verify the JWT via Supabase's auth.getUser(token) using the anon key.
 *
 * NOTE: The Bearer fallback uses the PUBLIC anon key (not service_role).
 * auth.getUser(token) verifies the JWT against Supabase's auth server
 * regardless of which project key initializes the client, so anon key works fine.
 * This avoids the "Invalid API key" error when SUPABASE_SERVICE_ROLE_KEY is
 * missing or invalid.
 *
 * Throws 401 if no authenticated user or invalid user ID.
 */
export async function getUserIdFromEvent(event: H3Event): Promise<string> {
  // --- Attempt 1: Cookie-based auth (standard @nuxtjs/supabase flow) ---
  try {
    const user = await serverSupabaseUser(event)
    if (user && user.id && isValidUUID(user.id)) {
      return user.id
    }
  } catch (cookieErr) {
    // Cookie auth failed — will try Bearer token fallback
    console.warn('[getUserIdFromEvent] Cookie auth failed, trying Bearer token fallback.')
  }

  // --- Attempt 2: Bearer token fallback (uses anon key, NOT service_role) ---
  const token = getBearerToken(event)
  if (token) {
    try {
      const config = useRuntimeConfig()
      const supabaseUrl = config.public?.supabaseUrl || process.env.NUXT_PUBLIC_SUPABASE_URL || ''
      const supabaseAnonKey = config.public?.supabaseKey || process.env.NUXT_PUBLIC_SUPABASE_KEY || ''

      if (supabaseUrl && supabaseAnonKey) {
        const client = createClient(supabaseUrl, supabaseAnonKey, {
          auth: { autoRefreshToken: false, persistSession: false },
        })

        const { data: userData, error: authError } = await client.auth.getUser(token)

        if (!authError && userData?.user?.id && isValidUUID(userData.user.id)) {
          // Store the verified user and token in event context for downstream use
          event.context._supabaseUser = userData.user
          event.context._supabaseBearerToken = token
          return userData.user.id
        }

        if (authError) {
          console.error('[getUserIdFromEvent] Bearer token verification failed:', authError.message)
        }
      }
    } catch (tokenErr: any) {
      console.error('[getUserIdFromEvent] Bearer token fallback error:', tokenErr?.message)
    }
  }

  // Both methods failed
  throw createError({
    statusCode: 401,
    message: 'Unauthorized: No authenticated user found in cookies or Authorization header.',
  })
}

/**
 * Get a typed Supabase client scoped to the current user's session.
 *
 * Strategy:
 *  1. Try @nuxtjs/supabase's serverSupabaseClient (cookie-based RLS).
 *  2. If a Bearer token was verified (stored in event context by getUserIdFromEvent),
 *     create a client authenticated with that token so RLS policies work correctly.
 */
export async function getSupabaseClient(event: H3Event) {
  // If Bearer token was verified and stored by getUserIdFromEvent, use it
  const bearerToken = event.context._supabaseBearerToken as string | undefined
  if (bearerToken) {
    const config = useRuntimeConfig()
    const supabaseUrl = config.public?.supabaseUrl || process.env.NUXT_PUBLIC_SUPABASE_URL || ''
    const supabaseAnonKey = config.public?.supabaseKey || process.env.NUXT_PUBLIC_SUPABASE_KEY || ''

    if (supabaseUrl && supabaseAnonKey) {
      const client = createClient<Database>(supabaseUrl, supabaseAnonKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
        global: {
          headers: {
            Authorization: `Bearer ${bearerToken}`,
          },
        },
      })
      return client
    }
  }

  // Default: cookie-based client from @nuxtjs/supabase
  return serverSupabaseClient<Database>(event)
}

/**
 * Validate and return a UUID from a route parameter.
 * Throws 400 if the value is missing or not a valid UUID.
 */
export function validateRouteUUID(event: H3Event, paramName: string): string {
  const value = getRouterParam(event, paramName)

  if (!value || !isValidUUID(value)) {
    throw createError({
      statusCode: 400,
      message: `Invalid ${paramName}: must be a valid UUID`,
    })
  }

  return value
}
