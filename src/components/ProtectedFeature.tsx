import { ReactNode } from 'react'
import { useAuth } from '@/features/auth/AuthContext'
import { UserRole, hasPermission, hasMinimumRole } from '@/lib/rbac'
import { Card } from '@/components/ui/card'
import { AlertCircle } from 'lucide-react'

interface ProtectedFeatureProps {
  permission?: keyof import('@/lib/rbac').RolePermissions
  minimumRole?: UserRole
  fallback?: ReactNode
  children: ReactNode
}

/**
 * Wraps a component to only show if user has the required permission or role
 */
export function ProtectedFeature({
  permission,
  minimumRole,
  fallback,
  children,
}: ProtectedFeatureProps) {
  const { role } = useAuth()

  const hasAccess =
    (permission ? hasPermission(role, permission) : true) &&
    (minimumRole ? hasMinimumRole(role, minimumRole) : true)

  if (!hasAccess) {
    return fallback ? (
      <>{fallback}</>
    ) : (
      <Card className="border-amber-200 bg-amber-50 p-4">
        <div className="flex items-center gap-2 text-amber-900">
          <AlertCircle className="h-5 w-5" />
          <p>You don't have permission to access this feature.</p>
        </div>
      </Card>
    )
  }

  return <>{children}</>
}

// eslint-disable-next-line react-refresh/only-export-components
/**
 * Hook to check if current user has a permission
 */
export function useHasPermission(permission: keyof import('@/lib/rbac').RolePermissions) {
  const { role } = useAuth()
  return hasPermission(role, permission)
}

// eslint-disable-next-line react-refresh/only-export-components
/**
 * Hook to check if current user meets minimum role
 */
export function useHasMinimumRole(minimumRole: UserRole) {
  const { role } = useAuth()
  return hasMinimumRole(role, minimumRole)
}
