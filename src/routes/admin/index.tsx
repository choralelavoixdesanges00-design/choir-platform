import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { requireAuth } from '@/lib/routeGuards'
import { useAuth } from '@/features/auth/AuthContext'
import { useHasPermission } from '@/components/ProtectedFeature'
import { 
  Users, Newspaper, Music2, 
  CheckCircle2, ShieldCheck, 
  Server, RefreshCw, Loader2, Plus, 
  ArrowUpRight, Zap, ListChecks, ImageIcon, BarChart3
} from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export const Route = createFileRoute('/admin/')({
  beforeLoad: requireAuth,
  component: AdminDashboard,
})

function AdminDashboard() {
  const { role } = useAuth()
  const canPublishNews = useHasPermission('canPublishNews')
  const canAddPhotos = useHasPermission('canAddPhotos')
  const canAddMembers = useHasPermission('canAddMembers')
  const canMakeAttendance = useHasPermission('canMakeAttendance')
  const canMakeReports = useHasPermission('canMakeReports')
  const canManageSettings = useHasPermission('canManageSettings')

  const [data, setData] = useState({
    members: 0,
    news: 0,
    library: 0,
    gallery: 0, // [NEW] Gallery count
    latestMember: '',
    latestNews: '',
    loading: true,
  })

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const [members, news, library, gallery, recentMember, recentNews] = await Promise.all([
          supabase.from('members').select('*', { count: 'exact', head: true }),
          supabase.from('announcements').select('*', { count: 'exact', head: true }),
          supabase.from('repertoire').select('*', { count: 'exact', head: true }),
          supabase.from('gallery').select('*', { count: 'exact', head: true }), // [NEW]
          supabase.from('members').select('name').order('created_at', { ascending: false }).limit(1).single(),
          supabase.from('announcements').select('title').order('created_at', { ascending: false }).limit(1).single(),
        ])

        setData({
          members: members.count || 0,
          news: news.count || 0,
          library: library.count || 0,
          gallery: gallery.count || 0, // [NEW]
          latestMember: recentMember.data?.name || 'None',
          latestNews: recentNews.data?.title || 'None',
          loading: false,
        })
      } catch (error) {
        console.error(error)
        setData(prev => ({ ...prev, loading: false }))
      }
    }
    fetchDashboardData()
  }, [])

  const stats = [
    { label: 'Total Singers', value: data.members, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'News Posts', value: data.news, icon: Newspaper, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Library Scores', value: data.library, icon: Music2, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Gallery Photos', value: data.gallery, icon: ImageIcon, color: 'text-indigo-600', bg: 'bg-indigo-50' }, // [NEW]
  ]

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      {/* 1. Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Admin Terminal</h1>
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold capitalize">
              {role}
            </span>
          </div>
          <p className="mt-1 text-slate-500 font-medium">Chorale La Voix Des Anges – Management Suite</p>
        </div>

        <div className="flex items-center gap-3 px-5 py-2.5 bg-white border border-slate-200 rounded-2xl shadow-sm">
          <div className="size-2 rounded-full bg-emerald-500 animate-ping" />
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
            System: Operational
          </span>
        </div>
      </div>

      {/* 2. Quick Action Command Bar - Conditional based on permissions */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
         {canPublishNews && <QuickAction to="/admin/news/new" icon={Newspaper} label="New Post" color="bg-emerald-500" />}
         {canAddPhotos && <QuickAction to="/admin/gallery" icon={ImageIcon} label="Add Photo" color="bg-indigo-500" />}
         {canAddMembers && <QuickAction to="/admin/members" icon={Plus} label="Add Member" color="bg-blue-500" />}
         <QuickAction to="/admin/library" icon={Music2} label="Upload Score" color="bg-amber-500" />
         {canMakeAttendance && <QuickAction to="/admin/attendance" icon={ListChecks} label="Take Attendance" color="bg-slate-900" />}
         {canMakeReports && <QuickAction to="/admin/reports" icon={BarChart3} label="View Reports" color="bg-slate-900" />}
         {canManageSettings && <QuickAction to="/admin/settings" icon={ShieldCheck} label="Settings" color="bg-purple-500" />}
      </div>

      {/* 3. Primary Metrics */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-none bg-white rounded-4xl shadow-sm hover:shadow-md transition-all">
            <CardContent className="p-8">
               <div className={`size-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center mb-6`}>
                  <stat.icon className="h-6 w-6" />
               </div>
               <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
               <h3 className="text-3xl font-bold text-slate-900 leading-none">
                 {data.loading ? <Loader2 className="h-6 w-6 animate-spin text-slate-200" /> : stat.value}
               </h3>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* 4. Integrity & Logs */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.25em] text-slate-400 ml-2">Platform Integrity</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <SystemHealthCard name="Supabase DB" status="Cloud Connected" icon={Server} health="good" />
            <SystemHealthCard name="Auth Gateway" status="Active Session" icon={ShieldCheck} health="good" />
            <SystemHealthCard name="Media Bucket" status="CDN Optimized" icon={Zap} health="good" />
            <SystemHealthCard name="Live Sync" status="Real-time Ready" icon={RefreshCw} health="good" />
          </div>
        </div>

        {/* 5. Recent Activity Feed */}
        <div className="space-y-6">
          <div className="flex items-center justify-between ml-2">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.25em] text-slate-400">Database Pulse</h2>
            <div className="px-2 py-0.5 bg-slate-100 rounded text-[9px] font-bold text-slate-500 uppercase">Live</div>
          </div>
          <Card className="border-none bg-white rounded-[2.5rem] shadow-sm overflow-hidden">
            <CardContent className="p-8 space-y-8">
              {data.loading ? (
                <div className="py-10 text-center text-slate-300 font-bold text-xs uppercase">Reading logs...</div>
              ) : (
                <>
                  <LogItem title="Latest Member" detail={data.latestMember} time="Registered" color="bg-blue-500" />
                  <LogItem title="Latest Broadcast" detail={data.latestNews} time="Published" color="bg-emerald-500" />
                  <LogItem title="Session" detail="Committee Access" time="Authorized" color="bg-slate-300" />
                </>
              )}
              <Button variant="ghost" className="w-full rounded-xl text-xs font-bold text-slate-400 hover:text-primary mt-4">
                View System Logs
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function QuickAction({ to, icon: Icon, label, color }: any) {
  return (
    <Link to={to} className="group">
      <div className="p-4 bg-white border border-slate-100 rounded-2xl flex items-center justify-between hover:border-primary/20 hover:shadow-lg transition-all h-full">
        <div className="flex items-center gap-3">
          <div className={`size-10 ${color} text-white rounded-xl flex items-center justify-center shadow-lg shadow-black/5`}>
            <Icon className="h-5 w-5" />
          </div>
          <span className="text-sm font-bold text-slate-700">{label}</span>
        </div>
        <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-primary transition-colors" />
      </div>
    </Link>
  )
}

function SystemHealthCard({ name, status, icon: Icon, health: _health }: any) {
  return (
    <Card className="border-none bg-slate-50/50 rounded-3xl">
      <CardContent className="p-5 flex items-center gap-4">
        <div className="p-3 bg-white rounded-2xl shadow-sm border border-slate-100">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1">
          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{name}</h3>
          <p className="text-sm font-bold text-slate-900 mt-0.5">{status}</p>
        </div>
        <CheckCircle2 className="h-5 w-5 text-emerald-500" />
      </CardContent>
    </Card>
  )
}

function LogItem({ title, detail, time, color }: any) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex gap-3">
        <div className={`size-2 rounded-full mt-1.5 shrink-0 ${color}`} />
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mb-0.5">{title}</p>
          <p className="text-sm font-bold text-slate-900 leading-tight line-clamp-1">{detail}</p>
        </div>
      </div>
      <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest mt-1 shrink-0">{time}</span>
    </div>
  )
}