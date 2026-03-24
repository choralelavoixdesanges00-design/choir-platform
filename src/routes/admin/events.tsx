import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { 
  Plus, Calendar, Music, 
  Trash2, Pencil, Users, Loader2, X,
  BookOpen, Heart, Trophy, Info
} from 'lucide-react'
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

export const Route = createFileRoute('/admin/events')({
  component: AdminEvents,
})

// --- Define Event Categories & Styling ---
const EVENT_TYPES = [
  { id: 'Concert', label: 'Concert', icon: Music, color: 'text-blue-600 bg-blue-50 border-blue-100' },
  { id: 'Service', label: 'Service', icon: BookOpen, color: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
  { id: 'Wedding', label: 'Wedding', icon: Heart, color: 'text-pink-600 bg-pink-50 border-pink-100' },
  { id: 'Sports', label: 'Sports', icon: Trophy, color: 'text-amber-600 bg-amber-50 border-amber-100' },
  { id: 'Meeting', label: 'Meeting', icon: Info, color: 'text-slate-600 bg-slate-50 border-slate-100' },
]

function AdminEvents() {
  const [events, setEvents] = useState<any[]>([])
  const [rehearsals, setRehearsals] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  
  const [formData, setFormData] = useState<any>({
    title: '', date: '', time: '', location: '', description: '', type: 'Concert', status: 'New'
  })
  const [rehearsalData, setRehearsalData] = useState<any>({
    day: 'Monday', time: '17:15 - 19:00', location: 'ROOM 10'
  })

  useEffect(() => { fetchData() }, [])

  async function fetchData() {
    setLoading(true)
    const { data: evs } = await supabase.from('events').select('*').order('date')
    const { data: rehs } = await supabase.from('rehearsals').select('*').order('day')
    setEvents(evs || [])
    setRehearsals(rehs || [])
    setLoading(false)
  }

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault()
    const action = editingId 
      ? supabase.from('events').update(formData).eq('id', editingId)
      : supabase.from('events').insert([formData])

    const { error } = await action
    if (error) {
      toast.error(error.message)
    } else {
      toast.success(editingId ? "Event updated" : "Event posted to calendar")
      closeModal()
      fetchData()
    }
  }

  const handleEditOpen = (event: any) => {
    setEditingId(event.id)
    setFormData({ ...event })
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingId(null)
    setFormData({ title: '', date: '', time: '', location: '', description: '', type: 'Concert', status: 'New' })
  }

  const handleAddRehearsal = async (e: React.FormEvent) => {
    e.preventDefault()
    const { error } = await supabase.from('rehearsals').insert([rehearsalData])
    if (error) toast.error(error.message)
    else {
      toast.success("Schedule updated")
      fetchData()
    }
  }

  const handleDelete = async (table: string, id: string) => {
    if (window.confirm("Are you sure? This will remove it from the public website immediately.")) {
      const { error } = await supabase.from(table).delete().eq('id', id)
      if (error) toast.error(error.message)
      else {
        toast.success("Deleted successfully")
        fetchData()
      }
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-10 animate-in fade-in duration-700">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Schedule Manager</h1>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mt-1">Performances & Rehearsals</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="h-12 px-6 rounded-2xl bg-[#0081ff] font-bold shadow-xl shadow-blue-100">
          <Plus className="mr-2 size-4" /> Create New Event
        </Button>
      </div>

      <div className="grid lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2 px-2">
            <Calendar className="size-3" /> Upcoming Engagements
          </h2>
          <div className="bg-white border border-slate-100 rounded-[2rem] overflow-hidden shadow-sm">
            <table className="w-full text-left">
              <thead className="bg-slate-50/50 border-b border-slate-50 text-[10px] font-black uppercase text-slate-400">
                <tr>
                  <th className="px-6 py-4">Event & Category</th>
                  <th className="px-6 py-4">Date/Time</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loading ? (
                  <tr><td colSpan={3} className="py-20 text-center"><Loader2 className="animate-spin mx-auto text-blue-500/20" /></td></tr>
                ) : events.map((ev) => {
                  const typeInfo = EVENT_TYPES.find(t => t.id === ev.type) || EVENT_TYPES[0];
                  return (
                    <tr key={ev.id} className="group hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-bold text-slate-900 leading-tight">{ev.title}</p>
                        <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[8px] font-black uppercase border mt-1.5 ${typeInfo.color}`}>
                          <typeInfo.icon className="size-2.5" /> {typeInfo.label}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-xs font-bold text-slate-600">{ev.date}</p>
                        <p className="text-[10px] text-slate-400">{ev.time} • {ev.location}</p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => handleEditOpen(ev)} className="p-2 text-slate-300 hover:text-blue-500 transition-colors">
                            <Pencil className="size-4" />
                          </button>
                          <button onClick={() => handleDelete('events', ev.id)} className="p-2 text-slate-300 hover:text-red-500 transition-colors">
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Rehearsal Sidebar (Right) */}
        <div className="space-y-4">
          <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2 px-2">
            <Users className="size-3" /> Rehearsal Times
          </h2>
          <div className="bg-slate-900 text-white rounded-[2.5rem] p-8 shadow-xl">
             <div className="space-y-6">
                {rehearsals.map((r) => (
                  <div key={r.id} className="flex items-center justify-between group">
                    <div>
                      <p className="text-sm font-black uppercase tracking-tighter text-blue-400">{r.day}s</p>
                      <p className="text-xs font-medium text-slate-400">{r.time} • {r.location}</p>
                    </div>
                    <button onClick={() => handleDelete('rehearsals', r.id)} className="opacity-0 group-hover:opacity-100 p-2 text-slate-600 hover:text-red-400 transition-all">
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                ))}
             </div>
             
             <form onSubmit={handleAddRehearsal} className="mt-10 pt-8 border-t border-slate-800 space-y-4">
                <select value={rehearsalData.day} onChange={(e) => setRehearsalData({...rehearsalData, day: e.target.value})} className="w-full bg-slate-800 border-none rounded-xl text-xs font-bold p-3 outline-none">
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(d => <option key={d}>{d}</option>)}
                </select>
                <input placeholder="Time" value={rehearsalData.time} onChange={(e) => setRehearsalData({...rehearsalData, time: e.target.value})} className="w-full bg-slate-800 border-none rounded-xl text-xs font-bold p-3 outline-none" />
                <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 rounded-xl text-[10px] font-black uppercase">Add Schedule</Button>
             </form>
          </div>
        </div>
      </div>

      {/* --- EVENT MODAL --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md">
          <div className="bg-white w-full max-w-xl rounded-[3rem] p-10 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-8 right-8 text-slate-400 hover:text-slate-900"><X /></button>
            <h2 className="text-2xl font-black text-slate-900 tracking-tighter mb-8">
              {editingId ? "Update Details" : "New Engagement"}
            </h2>
            
            <form onSubmit={handleSaveEvent} className="space-y-6">
              {/* --- TYPE SELECTOR GRID --- */}
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Engagement Type</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {EVENT_TYPES.map((type) => (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setFormData({...formData, type: type.id})}
                      className={`px-4 py-3 rounded-xl border text-[10px] font-black uppercase transition-all flex items-center justify-center gap-2 ${
                        formData.type === type.id
                          ? 'bg-[#0081ff] text-white border-[#0081ff] shadow-lg shadow-blue-100'
                          : 'bg-slate-50 text-slate-400 border-slate-100 hover:border-slate-200'
                      }`}
                    >
                      <type.icon className="size-3.5" />
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4 pt-2">
                <input required placeholder="Event Title" className="w-full px-6 py-4 bg-slate-50 rounded-2xl border-none font-bold shadow-sm" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                
                <div className="grid grid-cols-2 gap-4">
                  <input required type="date" className="px-6 py-4 bg-slate-50 rounded-2xl border-none font-bold shadow-sm" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
                  <input required placeholder="Time (e.g. 10:30)" className="px-6 py-4 bg-slate-50 rounded-2xl border-none font-bold shadow-sm" value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})} />
                </div>
                
                <input required placeholder="Venue / Location" className="w-full px-6 py-4 bg-slate-50 rounded-2xl border-none font-bold shadow-sm" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
                
                <textarea placeholder="Brief Details" rows={3} className="w-full px-6 py-4 bg-slate-50 rounded-2xl border-none font-bold shadow-sm" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              </div>

              <Button type="submit" className="w-full h-16 rounded-2xl bg-[#0081ff] text-lg font-black uppercase tracking-widest shadow-xl shadow-blue-100 mt-4">
                {editingId ? "Update Record" : "Post to Platform"}
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}