import { createRootRouteWithContext } from '@tanstack/react-router'
import { RootLayout } from '@/components/layout/RootLayout' // Import the UI
import type { AuthContextType } from '@/features/auth/AuthContext'

interface MyRouterContext {
  auth: AuthContextType
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  component: RootLayout, // Just point to the imported component
})