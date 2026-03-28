import { Link, createLazyFileRoute } from '@tanstack/react-router'
import { useState, useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { useHasPermission } from '@/components/ProtectedFeature'
import { useNavigate } from '@tanstack/react-router'
import emailjs from '@emailjs/browser'
import { 
  Search, UserPlus, 
  Trash2, Loader2, X, 
  Camera, Upload, ShieldCheck,
  CheckCircle2, ArrowLeft, UserCheck
} from 'lucide-react'
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { useConfirmDialog } from '@/components/ui/confirm-dialog'

// We use createLazyFileRoute for code splitting
export const Route = createLazyFileRoute('/admin/members')({
  component: MemberRegistry,
})

interface Member {
  id: string
  first_name: string
  last_name: string
  email: string
  role: string
  member_group: string | string[]
  voice_part: string
  rank: number
  is_committee: boolean
  image_url: string
  status: string
  created_at?: string
  updated_at?: string
}

interface MemberFormData {
  first_name: string
  last_name: string
  email: string
  role: string
  member_group: string[]
  voice_part: string
  rank: number
  is_committee: boolean
  image_url: string
  status: string
}

const GROUP_OPTIONS = [
  { id: 'member', label: 'General Member' },
  { id: 'conductor', label: 'Conductor' },
  { id: 'organist', label: 'Organist' },
  { id: 'technical', label: 'Technical Commission' },
  { id: 'head', label: 'Voice Leader' },
]

function MemberRegistry() {
  const navigate = useNavigate()
  const { confirm, Dialog } = useConfirmDialog()
  
  // ALL hooks must be called unconditionally at the top level (React Rules of Hooks)
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filter, setFilter] = useState('All')
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [formData, setFormData] = useState<MemberFormData>({
    first_name: '', last_name: '', email: '', role: '',
    member_group: ['member'],
    voice_part: 'Soprano', rank: 10,
    is_committee: false, image_url: '', status: 'active'
  })

  // Permission check AFTER all hooks are called
  const hasPermission = useHasPermission('canAddMembers')
  
  // Redirect if no permission - use useEffect to avoid calling navigate during render
  useEffect(() => {
    if (!hasPermission) {
      navigate({ to: '/admin' })
    }
  }, [hasPermission, navigate])
  
  // Don't render anything if no permission
  if (!hasPermission) {
    return null
  }

  useEffect(() => { fetchMembers() }, [])

  async function fetchMembers() {
    setLoading(true)
    const { data, error } = await supabase.from('members').select('*').order('first_name')
    if (error) toast.error('Connection error')
    setMembers(data || [])
    setLoading(false)
  }

  const sendSuccessEmail = async (email: string, name: string, voice: string) => {
    if (!email) {
      console.error("EmailJS aborted: Recipient address is empty.");
      return false;
    }
    try {
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        {
          to_name: name,
          to_email: email,
          voice_part: voice,
          choir_name: 'Chorale La Voix Des Anges'
        },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      );
      return true;
    } catch (err) {
      console.error("Email failed:", err);
      return false;
    }
  };

  const handleApprove = async (id: string, name: string, email: string, voice: string) => {
    if (!email || email.trim() === "") {
      toast.error(`Cannot confirm ${name}: Email address is missing!`);
      return;
    }

    const action = async () => {
      const { error } = await supabase.from('members').update({ status: 'active' }).eq('id', id);
      if (error) throw new Error(error.message);
      
      const emailSent = await sendSuccessEmail(email, name, voice);
      if (!emailSent) throw new Error("Database updated, but email failed.");
      return name;
    };

    toast.promise(action(), {
      loading: `Confirming ${name}...`,
      success: (data) => { fetchMembers(); return `${data} is now active!`; },
      error: (err) => { fetchMembers(); return `Error: ${err.message}`; },
    });
  };

  const handleDelete = async (id: string, name: string) => {
    confirm({
      title: 'Delete Member',
      description: `Permanent action: Are you sure you want to remove ${name}?`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'danger',
      onConfirm: async () => {
        const { error } = await supabase.from('members').delete().eq('id', id)
        if (error) toast.error(error.message)
        else {
          toast.success(`${name} removed`)
          fetchMembers()
        }
      },
    })
  }

  const toggleGroup = (groupId: string) => {
    setFormData((prev: MemberFormData) => {
      const currentGroups = prev.member_group || []
      const newGroups = currentGroups.includes(groupId)
        ? currentGroups.filter((g: string) => g !== groupId)
        : [...currentGroups, groupId]
      return { ...prev, member_group: newGroups }
    })
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingImage(true)
    try {
      const filePath = `avatars/${Date.now()}-${file.name}`
      await supabase.storage.from('MEMBER-PHOTOS').upload(filePath, file)
      const { data: { publicUrl } } = supabase.storage.from('MEMBER-PHOTOS').getPublicUrl(filePath)
      setFormData({ ...formData, image_url: publicUrl })
      toast.success("Portrait updated")
    } catch { toast.error("Upload failed") } 
    finally { setUploadingImage(false) }
  }

  const handleOpenModal = (member?: Member) => {
    if (member) {
      setEditingId(member.id)
      const writableMemberData: MemberFormData = {
        first_name: member.first_name,
        last_name: member.last_name,
        email: member.email,
        role: member.role || '',
        member_group: Array.isArray(member.member_group) ? member.member_group : [member.member_group || 'member'],
        voice_part: member.voice_part || 'Soprano',
        rank: member.rank ?? 10,
        is_committee: !!member.is_committee,
        image_url: member.image_url || '',
        status: member.status || 'active',
      }
      setFormData({ 
        ...writableMemberData,
      })
    } else {
      setEditingId(null)
      setFormData({ first_name: '', last_name: '', email: '', role: '', member_group: ['member'], voice_part: 'Soprano', rank: 10, is_committee: false, image_url: '', status: 'active' })
    }
    setIsModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    const payload: MemberFormData = {
      first_name: formData.first_name,
      last_name: formData.last_name,
      email: formData.email,
      role: formData.role,
      member_group: formData.member_group,
      voice_part: formData.voice_part,
      rank: formData.rank,
      is_committee: formData.is_committee,
      image_url: formData.image_url,
      status: formData.status,
    }
    const { error } = editingId 
      ? await supabase.from('members').update(payload).eq('id', editingId)
      : await supabase.from('members').insert([payload])

    if (error) toast.error(error.message)
    else {
      toast.success("Profile Saved")
      setIsModalOpen(false)
      fetchMembers()
    }
    setIsSubmitting(false)
  }

  const filteredMembers = members.filter(m => {
    const fName = (m.first_name || '').toLowerCase()
    const lName = (m.last_name || '').toLowerCase()
    const fullName = `${fName} ${lName}`
    const match = fullName.includes(searchTerm.toLowerCase())
    
    if (filter === 'Pending') return match && m.status === 'pending'
    if (m.status === 'pending' && filter !== 'All') return false
    if (filter === 'All') return match
    if (filter === 'Committee') return match && m.is_committee
    
    const groups = Array.isArray(m.member_group) ? m.member_group : [m.member_group]
    return match && groups.some((g: string) => g.toLowerCase() === filter.toLowerCase())
  })

  return (
    <div className="max-w-350 mx-auto p-4 md:p-8 space-y-8 animate-in fade-in duration-700">
      
      <Link to="/about" className="inline-flex items-center gap-2 text-[10px] font-black text-slate-400 hover:text-[#0081ff] transition-all uppercase tracking-[0.3em] group">
        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
        Back to public site
      </Link>

      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-none">Registry</h1>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{members.length} Personnel Listed</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input type="text" placeholder="Search registry..." onChange={(e) => setSearchTerm(e.target.value)} className="w-full sm:w-64 pl-12 pr-6 h-12 bg-white border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-blue-50 transition-all font-medium shadow-sm" />
          </div>
          <Button onClick={() => handleOpenModal()} className="h-12 px-6 rounded-2xl bg-[#0081ff] hover:bg-blue-600 text-white font-bold shadow-xl shadow-blue-100 transition-all active:scale-95"><UserPlus className="mr-2 size-4" /> Add New Member</Button>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {['All', 'Pending', 'Committee', 'Conductor', 'Organist', 'Technical', 'Head'].map((cat) => (
          <button 
            key={cat} 
            onClick={() => setFilter(cat)} 
            className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all whitespace-nowrap ${
              filter === cat 
                ? cat === 'Pending' ? 'bg-amber-500 text-white border-amber-500 shadow-lg' : 'bg-slate-900 text-white border-slate-900 shadow-lg' 
                : 'bg-white text-slate-400 border-slate-100'
            }`}
          >
            {cat} {cat === 'Pending' && members.filter(m => m.status === 'pending').length > 0 && `(${members.filter(m => m.status === 'pending').length})`}
          </button>
        ))}
      </div>

      <div className="bg-white border border-slate-50 rounded-[2.5rem] overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-slate-50/50 border-b border-slate-50 text-[10px] font-black uppercase text-slate-400 tracking-widest">
            <tr>
              <th className="px-8 py-5">Identity</th>
              <th className="hidden md:table-cell px-8 py-5">Groups / Roles</th>
              <th className="px-8 py-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {loading ? (
              <tr><td colSpan={4} className="py-20 text-center"><Loader2 className="animate-spin mx-auto text-blue-500/20" /></td></tr>
            ) : filteredMembers.map((m) => (
              <tr key={m.id} className="hover:bg-slate-50/30 transition-colors group">
                <td className="px-8 py-6">
                   <div className="flex items-center gap-4">
                      <Avatar m={m} size="size-12" />
                      <div>
                        <p className="font-bold text-slate-900 leading-tight">{m.first_name} {m.last_name}</p>
                        {m.status === 'pending' ? (
                          <span className="text-[8px] font-black text-amber-500 uppercase flex items-center gap-1 mt-1 animate-pulse">Awaiting Approval</span>
                        ) : (
                          m.is_committee && <span className="text-[8px] font-black text-blue-500 uppercase flex items-center gap-1 mt-1"><ShieldCheck className="size-2.5" /> Leadership</span>
                        )}
                      </div>
                   </div>
                </td>
                <td className="hidden md:table-cell px-8 py-6">
                   <div className="flex flex-wrap gap-1">
                      {(Array.isArray(m.member_group) ? m.member_group : [m.member_group]).map((g: string) => (
                        <span key={g} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[9px] font-black uppercase tracking-tighter">
                          {g}
                        </span>
                      ))}
                   </div>
                </td>
                <td className="px-8 py-6 text-right">
                   <div className="flex justify-end gap-2">
                      {m.status === 'pending' ? (
                        <Button 
                          onClick={() => handleApprove(m.id, `${m.first_name} ${m.last_name}`, m.email, m.voice_part)}
                          className="bg-emerald-500 hover:bg-emerald-600 text-white text-[10px] font-black uppercase rounded-xl h-10 px-4 shadow-lg shadow-emerald-100 gap-2"
                        >
                          <UserCheck className="size-3" /> Confirm
                        </Button>
                      ) : (
                        <button onClick={() => handleOpenModal(m)} className="p-3 text-slate-300 hover:text-[#0081ff] transition-all font-bold text-[10px] uppercase tracking-widest">Update</button>
                      )}
                      
                      <button onClick={() => handleDelete(m.id, `${m.first_name} ${m.last_name}`)} className="p-3 text-slate-300 hover:text-red-600 transition-all">
                        <Trash2 className="size-4" />
                      </button>
                   </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md">
          <div className="bg-white w-full max-w-2xl rounded-[3rem] p-12 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-10 right-10 p-2 text-slate-400 hover:text-slate-900 transition-colors"><X className="size-6" /></button>
            <div className="mb-10 text-center">
              <div className="relative inline-block mb-6 group">
                <div className="size-32 bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden shadow-inner">
                  {uploadingImage ? <Loader2 className="animate-spin text-blue-500" /> : formData.image_url ? <img src={formData.image_url} className="w-full h-full object-cover group-hover:scale-110 transition-transform" /> : <Camera className="size-10 text-slate-200" />}
                </div>
                <button type="button" onClick={() => fileInputRef.current?.click()} className="absolute -bottom-2 -right-2 p-3 bg-[#0081ff] text-white rounded-2xl shadow-xl border-4 border-white hover:scale-110 transition-transform"><Upload className="size-4" /></button>
                <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
              </div>
              <h2 className="text-3xl font-black text-slate-900 tracking-tighter">Profile Management</h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <input required value={formData.first_name} onChange={(e) => setFormData({...formData, first_name: e.target.value})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl border-none font-bold shadow-sm" placeholder="First Name" />
                <input required value={formData.last_name} onChange={(e) => setFormData({...formData, last_name: e.target.value})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl border-none font-bold shadow-sm" placeholder="Last Name" />
                <input required type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="sm:col-span-2 w-full px-6 py-4 bg-slate-50 rounded-2xl border-none font-bold shadow-sm" placeholder="Email" />
                
                <div className="space-y-3 col-span-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Assigned Groups (Multi-select)</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {GROUP_OPTIONS.map((group) => (
                      <button
                        key={group.id}
                        type="button"
                        onClick={() => toggleGroup(group.id)}
                        className={`px-4 py-3 rounded-xl border text-[10px] font-black uppercase transition-all ${
                          (formData.member_group || []).includes(group.id)
                            ? 'bg-[#0081ff] text-white border-[#0081ff] shadow-md'
                            : 'bg-slate-50 text-slate-400 border-slate-100 hover:border-slate-300'
                        }`}
                      >
                        {group.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Main Voice</label>
                   <select value={formData.voice_part} onChange={(e) => setFormData({...formData, voice_part: e.target.value})} className="w-full px-6 py-4 bg-slate-50 rounded-2xl border-none font-bold appearance-none shadow-sm cursor-pointer">
                     <option>Soprano</option><option>Alto</option><option>Tenor</option><option>Bass</option>
                   </select>
                </div>
              </div>

              <div className="sm:col-span-2 p-6 bg-blue-50/50 rounded-4xl border border-blue-100 space-y-5">
                 <div className="flex items-center justify-between">
                    <p className="text-[11px] font-black text-blue-900 uppercase tracking-widest">Leadership Status</p>
                    <input type="checkbox" checked={formData.is_committee} onChange={(e) => setFormData({...formData, is_committee: e.target.checked})} className="size-6 rounded-lg border-blue-200 text-[#0081ff] cursor-pointer" />
                 </div>
                 {formData.is_committee && (
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in slide-in-from-top-2 duration-300">
                      <input value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})} className="px-5 py-3.5 bg-white border border-blue-100 rounded-xl text-sm font-bold shadow-sm" placeholder="Office Role" />
                      <input type="number" value={formData.rank} onChange={(e) => setFormData({...formData, rank: parseInt(e.target.value) || 10})} className="px-5 py-3.5 bg-white border border-blue-100 rounded-xl text-sm font-bold shadow-sm" placeholder="Rank" />
                   </div>
                 )}
              </div>

              <Button type="submit" disabled={isSubmitting || uploadingImage} className="sm:col-span-2 w-full rounded-2xl h-16 shadow-2xl bg-[#0081ff] text-lg font-black uppercase tracking-widest hover:-translate-y-1 active:scale-95 transition-all">
                {isSubmitting ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <CheckCircle2 className="size-5 mr-2" />} 
                Commit Registry
              </Button>
            </form>
          </div>
        </div>
      )}

      <Dialog />
    </div>
  )
}

function Avatar({ m, size }: { m: Member, size: string }) {
  const [error, setError] = useState(false)
  if (m.image_url && !error) {
    return <img src={m.image_url} className={`${size} rounded-2xl object-cover shadow-sm border border-slate-100`} onError={() => setError(true)} alt={`${m.first_name} ${m.last_name}`} />
  }
  return <div className={`${size} bg-slate-50 rounded-2xl flex items-center justify-center text-[10px] font-black text-slate-300 border border-slate-100 uppercase`}>{m.first_name?.[0]}{m.last_name?.[0]}</div>
}