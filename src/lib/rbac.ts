// Role-Based Access Control (RBAC) utilities

export type UserRole = 'admin'

export interface RolePermissions {
  canPublishNews: boolean
  canAddPhotos: boolean
  canAddMembers: boolean
  canMakeAttendance: boolean
  canMakeReports: boolean
  canManageEvents: boolean
  canManageSettings: boolean
  canManageRoles: boolean
  canDeleteContent: boolean
}

// Define permission mappings for each role
export const rolePermissions: Record<UserRole, RolePermissions> = {
  admin: {
    canPublishNews: true,
    canAddPhotos: true,
    canAddMembers: true,
    canMakeAttendance: true,
    canMakeReports: true,
    canManageEvents: true,
    canManageSettings: true,
    canManageRoles: true,
    canDeleteContent: true,
  },
}

/**
 * Get the role from user metadata
 */
export function getUserRole(_userMetadata?: Record<string, unknown>): UserRole {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  void _userMetadata
  return 'admin' // Everyone is admin by default
}

/**
 * Get permissions for a given role
 */
export function getRolePermissions(role: UserRole): RolePermissions {
  return rolePermissions[role]
}

/**
 * Check if user has a specific permission
 */
export function hasPermission(
  role: UserRole | null | undefined,
  permission: keyof RolePermissions
): boolean {
  if (!role) return false
  const permissions = rolePermissions[role]
  return permissions[permission] || false
}

/**
 * Check if user has one of multiple roles
 */
export function hasAnyRole(
  userRole: UserRole | null | undefined,
  allowedRoles: UserRole[]
): boolean {
  if (!userRole) return false
  return allowedRoles.includes(userRole)
}

/**
 * Check if user has all of the specified roles (for role hierarchy)
 */
export function hasMinimumRole(
  userRole: UserRole | null | undefined,
  minimumRole: UserRole
): boolean {
  if (!userRole) return false
  return userRole === minimumRole || userRole === 'admin'
}
