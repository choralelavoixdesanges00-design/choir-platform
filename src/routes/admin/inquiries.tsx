import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { 
  Mail, MessageSquare, Trash2, CheckCircle2, 
  Clock, Loader2, User, Inbox
} from 'lucide-react'
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

export const Route = createFileRoute('/admin/inquiries')({
  component: AdminInquiries,
})

function AdminInquiries() {
  const [inquiries, setInquiries] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedInquiry, setSelectedInquiry] = useState<any>(null)

  useEffect(() => { fetchInquiries() }, [])

  async function fetchInquiries() {
    setLoading(true)
    const { data, error } = await supabase
      .from('contact_inquiries')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) toast.error("Could not load messages")
    else setInquiries(data || [])
    setLoading(false)
  }

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    const { error } = await supabase
      .from('contact_inquiries')
      .update({ status: newStatus })
      .eq('id', id)

    if (error) toast.error("Update failed")
    else {
      toast.success(`Marked as ${newStatus}`)
      if (selectedInquiry) setSelectedInquiry({ ...selectedInquiry, status: newStatus })
      fetchInquiries()
    }
  }

  const handleDelete = async (id: string) => {
    if (window.confirm("Permanently delete this inquiry?")) {
      const { error } = await supabase.from('contact_inquiries').delete().eq('id', id)
      if (error) toast.error("Delete failed")
      else {
        toast.success("Message removed")
        setSelectedInquiry(null)
        fetchInquiries()
      }
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight leading-none">Inbox</h1>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">
            {inquiries.filter(i => i.status === 'unread').length} Unread Inquiries
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Message List */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white border border-slate-100 rounded-[2rem] overflow-hidden shadow-sm h-[70vh] flex flex-col">
            <div className="p-6 border-b border-slate-50 bg-slate-50/50">
              <h2 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Recent Messages</h2>
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar">
              {loading ? (
                <div className="py-20 text-center"><Loader2 className="animate-spin mx-auto text-blue-500/20" /></div>
              ) : inquiries.length > 0 ? (
                inquiries.map((msg) => (
                  <button
                    key={msg.id}
                    onClick={() => setSelectedInquiry(msg)}
                    className={`w-full p-6 text-left border-b border-slate-50 transition-all hover:bg-slate-50 flex items-start gap-4 ${
                      selectedInquiry?.id === msg.id ? 'bg-blue-50/50 border-l-4 border-l-[#0081ff]' : ''
                    }`}
                  >
                    <div className={`size-10 rounded-xl flex items-center justify-center shrink-0 ${
                      msg.status === 'unread' ? 'bg-[#0081ff] text-white shadow-lg shadow-blue-100' : 'bg-slate-100 text-slate-400'
                    }`}>
                      <Mail className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 text-sm truncate">{msg.name}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase truncate">{msg.subject}</p>
                      <span className="text-[9px] text-slate-300 block mt-1">
                        {new Date(msg.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </button>
                ))
              ) : (
                <div className="py-20 text-center space-y-3">
                  <Inbox className="size-8 text-slate-100 mx-auto" />
                  <p className="text-[10px] font-black text-slate-300 uppercase">Inbox is Empty</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Message Detail View */}
        <div className="lg:col-span-2">
          {selectedInquiry ? (
            <div className="bg-white border border-slate-100 rounded-[2.5rem] p-10 shadow-xl shadow-slate-200/40 space-y-8 sticky top-24">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="size-14 rounded-2xl bg-slate-50 flex items-center justify-center text-[#0081ff]">
                    <User className="size-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900">{selectedInquiry.name}</h3>
                    <p className="text-sm font-bold text-[#0081ff]">{selectedInquiry.email}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button 
                    onClick={() => handleUpdateStatus(selectedInquiry.id, selectedInquiry.status === 'replied' ? 'unread' : 'replied')}
                    variant="outline" 
                    className={`rounded-xl border-none font-black text-[10px] uppercase tracking-widest px-5 ${
                      selectedInquiry.status === 'replied' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-400'
                    }`}
                  >
                    {selectedInquiry.status === 'replied' ? <CheckCircle2 className="size-3 mr-2" /> : null}
                    {selectedInquiry.status === 'replied' ? 'Replied' : 'Mark as Replied'}
                  </Button>
                  <button onClick={() => handleDelete(selectedInquiry.id)} className="p-3 text-slate-200 hover:text-red-500 transition-colors">
                    <Trash2 className="size-5" />
                  </button>
                </div>
              </div>

              <div className="p-8 bg-slate-50/50 rounded-3xl border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <MessageSquare className="size-3" /> Message Subject: {selectedInquiry.subject}
                </p>
                <p className="text-slate-700 font-medium leading-relaxed whitespace-pre-wrap">
                  {selectedInquiry.message}
                </p>
              </div>

              <div className="pt-4 flex items-center justify-between">
                <p className="text-[10px] font-bold text-slate-300 flex items-center gap-2 uppercase">
                  <Clock className="size-3" /> Received on {new Date(selectedInquiry.created_at).toLocaleString()}
                </p>
                <a 
                  href={`mailto:${selectedInquiry.email}?subject=Re: ${selectedInquiry.subject}`}
                  className="px-6 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-[#0081ff] transition-all shadow-lg"
                >
                  Draft Reply Email
                </a>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[400px] border-2 border-dashed border-slate-100 rounded-[2.5rem] flex flex-col items-center justify-center text-slate-300">
              <MessageSquare className="size-12 mb-4 opacity-20" />
              <p className="text-xs font-black uppercase tracking-widest">Select a message to read</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}