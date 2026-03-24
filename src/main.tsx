import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'
import './index.css'
import { AuthProvider, useAuth, type AuthContextType } from '@/features/auth/AuthContext'
import { Loader2, Music2 } from 'lucide-react'
import { Toaster } from "sonner"
import { ErrorBoundary } from '@/components/ErrorBoundary'

const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  scrollRestoration: true,
  context: { auth: undefined! as AuthContextType },
})

declare module '@tanstack/react-router' {
  interface Register { router: typeof router }
}

// Keep this as a local function, do NOT export it
function InnerApp() {
  const auth = useAuth()
  if (auth.isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <div className="size-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-4 animate-pulse">
          <Music2 className="h-8 w-8" />
        </div>
        <div className="flex items-center gap-2 text-slate-500 font-medium text-sm">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Chorale La Voix Des Anges</span>
        </div>
      </div>
    )
  }
  return <RouterProvider router={router} context={{ auth }} />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <AuthProvider>
        <InnerApp />
        <Toaster position="top-right" richColors closeButton />
      </AuthProvider>
    </ErrorBoundary>
  </StrictMode>,
)