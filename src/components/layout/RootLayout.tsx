import { Outlet, useLocation } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { AuthProvider } from '@/features/auth/AuthContext'
import { MaintenanceView } from '@/components/MaintenanceView'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'

// We define the UI here. It is NOT exported as a "Route".
export function RootLayout() {
  const location = useLocation()
  const [settings, setSettings] = useState<{
    id: number
    choir_name: string
    institution: string
    contact_email: string
    maintenance_mode: boolean
  } | null>(null)
  const [settingsLoading, setSettingsLoading] = useState(true)

  useEffect(() => {
    async function checkMaintenanceStatus() {
      try {
        const { data } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle()
        if (data) setSettings(data)
      } catch (err) {
        console.error("Database check failed:", err)
      } finally {
        setSettingsLoading(false)
      }
    }
    checkMaintenanceStatus()

    if (import.meta.env.PROD) {
      const channel = supabase.channel('public-site-settings')
        .on('postgres_changes', { 
          event: 'UPDATE', schema: 'public', table: 'site_settings', filter: 'id=eq.1' 
        }, (payload) => setSettings(payload.new as typeof settings))
        .subscribe()
      return () => { supabase.removeChannel(channel) }
    }
  }, [])

  const isControlPanel = location.pathname.startsWith('/admin') || location.pathname.startsWith('/auth')
  const shouldBlockAccess = settings?.maintenance_mode === true && !isControlPanel

  if (settingsLoading) return null

  return (
    <AuthProvider>
      <div className="flex min-h-screen flex-col bg-white font-sans text-slate-900">
        {shouldBlockAccess ? (
          <MaintenanceView settings={settings} />
        ) : (
          <>
            {!isControlPanel && <Navbar />}
            <main className="flex-1">
              <Outlet />
            </main>
            {!isControlPanel && <Footer />}
          </>
        )}
      </div>
      {import.meta.env.DEV && <TanStackRouterDevtools position="bottom-right" />}
    </AuthProvider>
  )
}