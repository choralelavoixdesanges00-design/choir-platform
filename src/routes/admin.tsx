import { createFileRoute, Outlet, redirect, Link, useNavigate } from '@tanstack/react-router'
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { 
  LayoutDashboard, Newspaper, Users, Music2, 
  ClipboardList, Settings, LogOut, Music, ImageIcon, BarChart3, Calendar, MessageSquare
} from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext' 

interface ContactInquiry {
  id: string
  name: string
  email: string
  subject: string
  message: string
  status?: string
  created_at?: string
}

export const Route = createFileRoute('/admin')({
  beforeLoad: ({ context, location }) => {
    if (!context.auth.isAuthenticated) {
      throw redirect({
        to: '/auth/login',
        search: { redirect: location.href },
      })
    }
  },
  component: AdminLayout,
})

function AdminLayout() {
  const { logout, user } = useAuth()
  const navigate = useNavigate()

  const [pendingCount, setPendingCount] = useState<number>(0)
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([])

  const fetchInquiries = useCallback(async () => {
    const { data, error } = await supabase
      .from('contact_inquiries') 
      .select('*')
    
    if (!error) setInquiries(data || [])
  }, [])

  const fetchPendingCount = useCallback(async () => {
    const { count, error } = await supabase
      .from('members')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending')
    
    if (!error) setPendingCount(count || 0)
  }, [])

  useEffect(() => {
    // Call fetch functions - use async IIFE to avoid synchronous setState in effect
    const initData = async () => {
      await Promise.all([fetchPendingCount(), fetchInquiries()])
    }
    initData()

    const channel = supabase
      .channel('admin-notifications')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'members' }, 
        (payload) => {
          if (payload.eventType === 'DELETE') {
            setTimeout(() => fetchPendingCount(), 500)
          } else {
            fetchPendingCount()
          }
        }
      )
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'contact_inquiries' }, 
        () => {
          fetchInquiries()
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [fetchPendingCount, fetchInquiries])

  const handleLogout = async () => {
    try {
      await logout()
      try {
        localStorage.removeItem('choir-user')
        localStorage.removeItem('userRole')
      } catch (storageError) {
        console.warn('localStorage not available:', storageError)
      }
      navigate({ to: '/auth/login' })
    } catch (error) {
      console.error("Logout failed:", error)
      window.location.href = '/auth/login'
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <aside className="w-72 bg-slate-900 text-white hidden md:flex flex-col fixed h-full z-20 shadow-2xl">
        <div className="p-8 border-b border-slate-800 flex items-center gap-3">
          <div className="size-9 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
            <Music className="h-5 w-5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold tracking-tight text-sm">LDA Portal</span>
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">Admin Dashboard</span>
          </div>
        </div>

        <div className="px-6 py-5 border-b border-slate-800/40 bg-slate-900/50">
           <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Connected User</p>
           <div className="flex items-center gap-2">
              <div className="size-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px] font-bold text-primary uppercase">
                {user?.email?.[0]}
              </div>
              <p className="text-xs font-semibold text-slate-300 truncate w-full">{user?.email}</p>
           </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 mt-4 overflow-y-auto custom-scrollbar">
          <h2 className="px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 mb-4">Management</h2>
          
          <AdminNavLink to="/admin" icon={LayoutDashboard} label="System Status" />
          <AdminNavLink 
            to="/admin/inquiries" 
            icon={MessageSquare} 
            label="Public Inbox" 
            badge={inquiries.filter(i => i.status === 'unread').length} 
          />
          <AdminNavLink to="/admin/news" icon={Newspaper} label="News & Alerts" />
          <AdminNavLink to="/admin/gallery" icon={ImageIcon} label="Gallery" />
          <AdminNavLink to="/admin/events" icon={Calendar} label="Events & Rehearsals" />
          
          <AdminNavLink 
            to="/admin/members" 
            icon={Users} 
            label="Members List" 
            badge={pendingCount > 0 ? pendingCount : undefined} 
          />
          
          <AdminNavLink to="/admin/library" icon={Music2} label="Sheet Music" />
          <AdminNavLink to="/admin/attendance" icon={ClipboardList} label="Attendance" />
          <AdminNavLink to="/admin/reports" icon={BarChart3} label="Reports" />
          
          <div className="pt-6 mt-6 border-t border-slate-800">
            <AdminNavLink to="/admin/settings" icon={Settings} label="Portal Settings" />
          </div>
        </nav>

        <div className="p-4 border-t border-slate-800 bg-slate-900">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 w-full p-3.5 text-slate-400 hover:text-white hover:bg-red-500/20 rounded-2xl transition-all text-sm font-bold group"
          >
            <div className="p-1.5 rounded-lg bg-slate-800 group-hover:bg-red-500/20 group-hover:text-red-400 transition-colors">
              <LogOut className="h-4 w-4" />
            </div>
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex-1 md:ml-72 flex flex-col">
        <header className="bg-white border-b border-slate-200 px-10 py-5 flex justify-between items-center sticky top-0 z-10">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-0.5">Control Panel</span>
            <h1 className="text-xs font-bold text-slate-900 uppercase">Chorale La Voix Des Anges</h1>
          </div>
          <div className="flex items-center gap-3 px-4 py-2 bg-emerald-50 border border-emerald-100 rounded-full">
             <div className="size-2 rounded-full bg-emerald-500 animate-pulse" />
             <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-tight">Active Session</span>
          </div>
        </header>

        <main className="p-10 lg:p-14">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function AdminNavLink({ to, icon: Icon, label, badge }: { to: string, icon: React.ComponentType<{ className?: string }>, label: string, badge?: number }) {
  return (
    <Link 
      to={to} 
      activeOptions={{ exact: true }} 
      activeProps={{ 
        className: 'bg-primary text-white shadow-xl shadow-primary/20 scale-[1.02]' 
      }}
      className="flex items-center justify-between p-3.5 rounded-2xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all text-sm font-bold group"
    >
      <div className="flex items-center gap-3">
        <Icon className="h-4 w-4 group-hover:scale-110 transition-transform" />
        {label}
      </div>
      
      {badge !== undefined && badge > 0 && (
        <span className="bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full animate-bounce shadow-lg shadow-red-500/40">
          {badge}
        </span>
      )}
    </Link>
  )
}