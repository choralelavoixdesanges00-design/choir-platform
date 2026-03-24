import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { requirePermission } from '@/lib/routeGuards'
import { 
  Calendar, Check, X, Clock, Save, 
  Search, Loader2, ArrowLeft, Lock, ShieldCheck, FileEdit
} from 'lucide-react'
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

export const Route = createFileRoute('/admin/attendance')({
  beforeLoad: () => requirePermission('canMakeAttendance'),
  component: AttendanceTracker,
})

function AttendanceTracker() {
  const [members, setMembers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isLocked, setIsLocked] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])

  useEffect(() => {
    async function loadInitialData() {
      setLoading(true)
      
      const { data: memberData } = await supabase
        .from('members')
        .select('id, first_name, last_name, voice_part')
        .eq('status', 'active')
        .order('first_name')

      const { data: attendanceData } = await supabase
        .from('attendance')
        .select('member_id, status, committed')
        .eq('date', selectedDate)

      const merged = (memberData || []).map(m => {
        const existing = attendanceData?.find(a => a.member_id === m.id)
        return {
          id: m.id,
          name: `${m.first_name} ${m.last_name}`,
          voice: m.voice_part || 'SATB',
          status: existing ? existing.status.toLowerCase() : null
        }
      })

      setMembers(merged)
      setIsLocked(attendanceData?.some(record => record.committed === true) || false)
      setLoading(false)
    }

    loadInitialData()
  }, [selectedDate])

  const toggleStatus = (id: string, newStatus: string) => {
    if (isLocked) return 
    setMembers(prev => prev.map(m => m.id === id ? { ...m, status: newStatus } : m))
  }

  // --- FIXED SAVE LOGIC ---
  const handleSave = async (isFinal: boolean) => {
    if (isLocked) return
    setIsSaving(true)
    
    // 1. Filter: If it's a DRAFT, we only save the ones we actually clicked (status !== null)
    // If it's FINAL, we save everyone (missing ones become 'Absent')
    const relevantMembers = isFinal 
      ? members 
      : members.filter(m => m.status !== null);

    if (relevantMembers.length === 0 && !isFinal) {
      toast.error("Nothing marked yet to save as draft");
      setIsSaving(false);
      return;
    }

    const logsToUpload = relevantMembers.map(m => ({
      member_id: m.id,
      date: selectedDate,
      status: m.status ? (m.status.charAt(0).toUpperCase() + m.status.slice(1)) : 'Absent',
      committed: isFinal
    }))

    const { error } = await supabase
      .from('attendance')
      .upsert(logsToUpload, { onConflict: 'member_id, date' })

    if (error) {
      toast.error("Sync failed: " + error.message)
    } else {
      toast.success(isFinal ? "Log Committed" : "Draft Progress Saved")
      if (isFinal) setIsLocked(true)
    }
    setIsSaving(false)
  }

  const stats = {
    present: members.filter(m => m.status === 'present').length,
    absent: members.filter(m => m.status === 'absent').length,
    excused: members.filter(m => m.status === 'excused').length,
  }

  const filteredMembers = members.filter(m => 
    (m.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (m.voice || '').toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="max-w-5xl mx-auto p-6 md:p-10 space-y-10 animate-in fade-in duration-700">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-4">
          <Link to="/admin/members" className="inline-flex items-center gap-2 text-[10px] font-black text-slate-400 hover:text-[#0081ff] transition-all uppercase tracking-[0.3em] group">
            <ArrowLeft className="h-3 w-3 group-hover:-translate-x-1 transition-transform" />
            Registry Hub
          </Link>
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-none flex items-center gap-4">
              Roll Call
              {isLocked && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 text-white text-[10px] uppercase tracking-widest">
                  <Lock className="size-3" /> Committed
                </span>
              )}
            </h1>
            <p className="text-sm text-slate-500 mt-2 font-medium">
              {isLocked ? "This log is finalized." : "Drafts will only save members you have explicitly marked."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-white p-2 px-4 rounded-2xl border border-slate-100 shadow-sm">
           <Calendar className="h-4 w-4 text-[#0081ff]" />
           <input 
            type="date" 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border-none font-bold text-slate-700 focus:ring-0 cursor-pointer" 
           />
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatCard label="Present" value={stats.present} color="text-emerald-600" bg="bg-emerald-50" icon={Check} />
        <StatCard label="Absent" value={stats.absent} color="text-red-600" bg="bg-red-50" icon={X} />
        <StatCard label="Excused" value={stats.excused} color="text-amber-600" bg="bg-amber-50" icon={Clock} />
      </div>

      {/* Control Bar */}
      <div className="flex flex-col lg:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input 
            placeholder="Search by name or voice..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-6 h-14 bg-white border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-blue-50 transition-all font-medium"
          />
        </div>
        
        <div className="flex gap-3 w-full lg:w-auto">
          <Button 
            onClick={() => handleSave(false)} 
            disabled={isSaving || isLocked}
            variant="outline"
            className="h-14 flex-1 lg:px-8 rounded-2xl border-slate-200 font-black uppercase tracking-widest gap-2"
          >
            <FileEdit className="size-4" /> Save Draft
          </Button>

          <Button 
            onClick={() => handleSave(true)} 
            disabled={isSaving || isLocked}
            className={`h-14 flex-1 lg:px-8 rounded-2xl shadow-xl font-black uppercase tracking-widest gap-3 transition-all ${
              isLocked ? 'bg-slate-100 text-slate-400 shadow-none' : 'bg-[#0081ff] text-white shadow-blue-100'
            }`}
          >
            {isSaving ? <Loader2 className="animate-spin h-4 w-4" /> : isLocked ? <ShieldCheck className="h-4 w-4" /> : <Save className="h-4 w-4" />}
            {isLocked ? "Log Committed" : "Commit Log"}
          </Button>
        </div>
      </div>

      {/* Member List */}
      <div className="bg-white border border-slate-50 rounded-[2.5rem] overflow-hidden shadow-sm">
        {loading ? (
          <div className="py-24 text-center"><Loader2 className="animate-spin h-10 w-10 mx-auto text-blue-200" /></div>
        ) : (
          <div className="divide-y divide-slate-50">
            {filteredMembers.map((member) => (
              <div key={member.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-6 px-10 hover:bg-slate-50/50 transition-colors gap-4">
                <div className="flex items-center gap-5">
                  <div className="size-12 rounded-2xl bg-slate-50 flex items-center justify-center text-xs font-black text-slate-400 border border-slate-100 uppercase">
                    {member.name?.[0]}
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 leading-tight">{member.name}</p>
                    <p className="text-[10px] font-black text-[#0081ff] uppercase tracking-widest mt-1">{member.voice}</p>
                  </div>
                </div>

                <div className={`flex p-1.5 rounded-2xl border transition-all ${isLocked ? 'bg-slate-50 border-transparent opacity-60' : 'bg-slate-100/50 border-slate-100'}`}>
                  <StatusPill active={member.status === 'present'} disabled={isLocked} onClick={() => toggleStatus(member.id, 'present')} label="Present" color="bg-emerald-500" />
                  <StatusPill active={member.status === 'absent'} disabled={isLocked} onClick={() => toggleStatus(member.id, 'absent')} label="Absent" color="bg-red-500" />
                  <StatusPill active={member.status === 'excused'} disabled={isLocked} onClick={() => toggleStatus(member.id, 'excused')} label="Excused" color="bg-amber-500" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

/* UI Helpers */
function StatCard({ label, value, color, bg, icon: Icon }: any) {
  return (
    <div className="p-8 rounded-[2.5rem] bg-white border border-slate-50 shadow-sm flex items-center justify-between">
      <div className="space-y-1">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
        <p className={`text-4xl font-black ${color}`}>{value}</p>
      </div>
      <div className={`size-14 rounded-2xl ${bg} ${color} flex items-center justify-center`}><Icon className="h-6 w-6" /></div>
    </div>
  )
}

function StatusPill({ active, onClick, label, color, disabled }: any) {
  return (
    <button 
      onClick={onClick} 
      disabled={disabled}
      className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
        active ? `${color} text-white shadow-lg` : 'text-slate-400'
      } ${disabled && !active ? 'opacity-30' : ''}`}
    >
      {label}
    </button>
  )
}