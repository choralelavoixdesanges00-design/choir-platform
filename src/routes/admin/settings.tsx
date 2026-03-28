import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { requirePermission } from '@/lib/routeGuards'
import { 
  Shield, Globe, Bell, 
  Save, Key, 
  Database, Loader2
} from 'lucide-react'
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

// eslint-disable-next-line react-refresh/only-export-components
export const Route = createFileRoute('/admin/settings')({
  beforeLoad: () => requirePermission('canManageSettings'),
  component: SiteSettings,
})

function SiteSettings() {
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [admins, setAdmins] = useState<any[]>([])
  const [config, setConfig] = useState({
    choir_name: '',
    institution: '',
    contact_email: '',
    maintenance_mode: false
  })

  // 1. Fetch initial data
  useEffect(() => {
    async function loadSettings() {
      setLoading(true)
      
      // Load Global Config
      const { data: settingData } = await supabase.from('site_settings').select('*').eq('id', 1).single()
      if (settingData) setConfig(settingData)

      // Load Admins (Fetch from members table where status is active and they are committee/leadership)
      const { data: adminData } = await supabase
        .from('members')
        .select('id, first_name, last_name, email, role')
        .eq('is_committee', true)
      
      setAdmins(adminData || [])
      setLoading(false)
    }
    loadSettings()
  }, [])

  // 2. Save handler
  const handleSaveConfig = async () => {
    setIsSaving(true)
    const { error } = await supabase
      .from('site_settings')
      .upsert({ id: 1, ...config })

    if (error) {
      toast.error("Update failed: " + error.message)
    } else {
      toast.success("System configurations updated")
    }
    setIsSaving(false)
  }

  // 3. Maintenance Toggle
  const toggleMaintenance = async () => {
    const newVal = !config.maintenance_mode
    setConfig({ ...config, maintenance_mode: newVal })
    
    const { error } = await supabase
      .from('site_settings')
      .update({ maintenance_mode: newVal })
      .eq('id', 1)

    if (error) toast.error("Failed to toggle mode")
    else toast.info(`Maintenance mode ${newVal ? 'ENABLED' : 'DISABLED'}`)
  }

  if (loading) return <div className="py-20 text-center"><Loader2 className="animate-spin mx-auto text-blue-500" /></div>

  return (
    <div className="max-w-4xl space-y-10 animate-in fade-in duration-500 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Portal Settings</h1>
          <p className="text-sm text-slate-500">Configure the platform and manage administrative access.</p>
        </div>
        <Button 
          onClick={handleSaveConfig}
          className="rounded-xl gap-2 shadow-lg shadow-blue-100 px-6 bg-[#0081ff]"
          disabled={isSaving}
        >
          {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      {/* 1. General Configuration */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 px-1">
          <Globe className="h-4 w-4 text-slate-400" />
          <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400">General Information</h2>
        </div>
        <div className="bg-white border border-slate-200 rounded-4xl p-8 shadow-sm space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 ml-1">Choir Name</label>
              <input 
                type="text" 
                value={config.choir_name}
                onChange={(e) => setConfig({...config, choir_name: e.target.value})}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 ml-1">College/Institution</label>
              <input 
                type="text" 
                value={config.institution}
                onChange={(e) => setConfig({...config, institution: e.target.value})}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 ml-1">Contact Email (Public)</label>
            <input 
              type="email" 
              value={config.contact_email}
              onChange={(e) => setConfig({...config, contact_email: e.target.value})}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
            />
          </div>
        </div>
      </section>

      {/* 2. Security & Maintenance */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 px-1">
          <Shield className="h-4 w-4 text-slate-400" />
          <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400">Security & Access</h2>
        </div>
        <div className="bg-white border border-slate-200 rounded-4xl p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl ${config.maintenance_mode ? 'bg-amber-100 text-amber-600' : 'bg-white text-slate-400'}`}>
                <Database className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">Maintenance Mode</p>
                <p className="text-xs text-slate-500">Temporarily disable the public website.</p>
              </div>
            </div>
            <button 
              onClick={toggleMaintenance}
              className={`w-12 h-6 rounded-full transition-all relative ${config.maintenance_mode ? 'bg-amber-500' : 'bg-slate-200'}`}
            >
              <div className={`absolute top-1 size-4 bg-white rounded-full transition-all ${config.maintenance_mode ? 'right-1' : 'left-1'}`} />
            </button>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row gap-4">
            <Button variant="outline" className="rounded-xl gap-2 border-slate-200 flex-1 py-6 hover:bg-slate-50">
              <Key className="h-4 w-4" /> Change Root Password
            </Button>
            <Button variant="outline" className="rounded-xl gap-2 border-slate-200 flex-1 py-6 hover:bg-slate-50">
              <Bell className="h-4 w-4" /> Edit Email Templates
            </Button>
          </div>
        </div>
      </section>

      {/* 3. Authenticated Admin Directory */}
      <section className="space-y-4">
        <div className="flex items-center px-1">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-slate-400" />
            <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400">Authenticated Admin Directory</h2>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-4xl overflow-hidden shadow-sm">
          <table className="w-full text-left">
            <thead className="bg-slate-50/50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-[10px] font-bold uppercase text-slate-400 tracking-widest">Identity</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase text-slate-400 tracking-widest">Portal Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {admins.map((admin) => (
                <tr key={admin.id} className="hover:bg-slate-50/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="size-8 rounded-full bg-blue-50 text-[#0081ff] flex items-center justify-center text-[10px] font-bold">
                        {admin.first_name?.[0] || '?'}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{admin.first_name} {admin.last_name}</p>
                        <p className="text-[10px] text-slate-400">{admin.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[10px] font-bold px-2 py-1 bg-slate-100 text-slate-600 rounded uppercase">
                      {admin.role || 'admin'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Auth note */}
        <div className="bg-blue-50 border border-blue-200 rounded-4xl p-6 space-y-4">
          <p className="text-xs font-bold uppercase text-blue-900 tracking-widest">Supabase Auth-Only Access</p>
          <p className="text-xs text-blue-800">This panel uses authenticated Supabase sessions for access checks. User metadata edits are intentionally not performed from the browser client.</p>
        </div>
      </section>
    </div>
  )
}