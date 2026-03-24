import { redirect } from '@tanstack/react-router'
import { supabase } from '@/lib/supabase'
import { UserRole, getUserRole, hasMinimumRole, hasPermission } from '@/lib/rbac'

/**
 * Route guard: Check if user is authenticated
 * Redirects to login if not authenticated
 */
export async function requireAuth() {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    throw redirect({ to: '/auth/login' })
  }
  return session
}

/**
 * Route guard: Check if user has required role
 * Redirects to admin dashboard if insufficient role
 */
export async function requireRole(minimumRole: UserRole) {
  const session = await requireAuth()
  const userRole = getUserRole(session.user?.user_metadata)
  
  if (!hasMinimumRole(userRole, minimumRole)) {
    throw redirect({ to: '/admin' })
  }
  
  return { session, role: userRole }
}

/**
 * Route guard: Check if user has required permission
 * Redirects to admin dashboard if insufficient permission
 */
export async function requirePermission(permission: keyof import('@/lib/rbac').RolePermissions) {
  const session = await requireAuth()
  const userRole = getUserRole(session.user?.user_metadata)
  
  if (!hasPermission(userRole, permission)) {
    throw redirect({ to: '/admin' })
  }
  
  return { session, role: userRole }
}
