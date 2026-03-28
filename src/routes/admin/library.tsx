import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { 
  Music, FileText, 
  Pencil, Trash2, Loader2, X, Plus, 
  CheckCircle2, AlertCircle, UploadCloud
} from 'lucide-react'
import { Button } from "@/components/ui/button"
import { useConfirmDialog } from '@/components/ui/confirm-dialog'

export const Route = createFileRoute('/admin/library')({
  component: MusicLibrary,
})

export interface RepertoirePiece {
  id: string;
  title: string;
  composer: string;
  category: string;
  pdf_url: string;
  formats: string[];
}

const LIBRARY_CATEGORIES = ['Classical', 'Hymn', 'Mass', 'Traditional']

function MusicLibrary() {
  const [songs, setSongs] = useState<RepertoirePiece[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm] = useState('')
  
  // Feedback & Modal State
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  
  const [formData, setFormData] = useState({
    title: '',
    composer: '',
    category: 'Classical',
    pdf_url: '',
    formats: ['PDF'] as string[]
  })
  const { confirm, Dialog } = useConfirmDialog()

  useEffect(() => {
    fetchRepertoire()
  }, [])

  // Auto-hide messages after 3 seconds
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 3000)
      return () => clearTimeout(timer)
    }
  }, [message])

  async function fetchRepertoire() {
    setLoading(true)
    const { data, error } = await supabase
      .from('repertoire')
      .select('*')
      .order('title', { ascending: true })
    if (!error) setSongs(data || [])
    setLoading(false)
  }

  const handleOpenModal = (song?: RepertoirePiece) => {
    if (song) {
      setEditingId(song.id)
      setFormData({ 
        title: song.title, 
        composer: song.composer, 
        category: song.category, 
        pdf_url: song.pdf_url || '', 
        formats: song.formats || ['PDF'] 
      })
    } else {
      setEditingId(null)
      setFormData({ title: '', composer: '', category: 'Classical', pdf_url: '', formats: ['PDF'] })
    }
    setSelectedFile(null)
    setIsModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      let finalPdfUrl = formData.pdf_url

      // 1. Handle File Upload if a new file is selected
      if (selectedFile) {
        const fileExt = selectedFile.name.split('.').pop()
        const fileName = `${Math.random()}.${fileExt}`
        const filePath = `${fileName}`

        const { error: uploadError } = await supabase.storage
          .from('scores')
          .upload(filePath, selectedFile)

        if (uploadError) throw uploadError

        const { data: urlData } = supabase.storage.from('scores').getPublicUrl(filePath)
        finalPdfUrl = urlData.publicUrl
      }

      // 2. Save to Database
      const payload = { ...formData, pdf_url: finalPdfUrl }
      
      const { error } = editingId 
        ? await supabase.from('repertoire').update(payload).eq('id', editingId)
        : await supabase.from('repertoire').insert([payload])

      if (error) throw error

      setMessage({ type: 'success', text: editingId ? 'Score updated!' : 'Score added successfully!' })
      setIsModalOpen(false)
      fetchRepertoire()
    } catch (err) {
      if (err instanceof Error) {
        setMessage({ type: 'error', text: err.message })
      } else {
        setMessage({ type: 'error', text: 'An unexpected error occurred.' })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: string, title: string) => {
    confirm({
      title: 'Delete Score',
      description: `Are you sure you want to delete "${title}"? This action cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'danger',
      onConfirm: async () => {
        const { error } = await supabase.from('repertoire').delete().eq('id', id)
        if (error) {
          setMessage({ type: 'error', text: 'Delete failed.' })
        } else {
          setMessage({ type: 'success', text: 'Score deleted.' })
          fetchRepertoire()
        }
      }
    })
  }

  const filteredSongs = songs.filter(s => 
    s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.composer.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-8 animate-in fade-in duration-500 relative">
      
      {/* 3. Floating Feedback Banners */}
      {message && (
        <div className={`fixed top-8 right-8 z-100 px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-right duration-300 ${
          message.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
        }`}>
          {message.type === 'success' ? <CheckCircle2 className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
          <p className="text-sm font-bold tracking-tight">{message.text}</p>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Music Library</h1>
          <p className="text-sm text-slate-500 font-medium">Manage scores for Chorale La Voix Des Anges.</p>
        </div>
        <Button onClick={() => handleOpenModal()} className="rounded-xl gap-2 shadow-lg shadow-primary/20">
          <Plus className="h-4 w-4" /> Add New Score
        </Button>
      </div>

      {/* Table Section */}
      <div className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-100">
              <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-widest text-slate-400">Piece Details</th>
              <th className="px-6 py-5 text-[10px] font-bold uppercase tracking-widest text-slate-400">File</th>
              <th className="px-8 py-5 text-right text-[10px] font-bold uppercase tracking-widest text-slate-400">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={3} className="py-20 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary/30" /></td></tr>
            ) : filteredSongs.map((piece) => (
              <tr key={piece.id} className="hover:bg-slate-50/30 transition-colors group">
                <td className="px-8 py-5">
                   <div className="flex items-center gap-4">
                      <div className="p-2.5 bg-slate-50 text-slate-400 rounded-2xl group-hover:bg-primary group-hover:text-white transition-all">
                        <Music className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{piece.title}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase">{piece.composer}</p>
                      </div>
                   </div>
                </td>
                <td className="px-6 py-5">
                   {piece.pdf_url ? (
                     <div className="flex items-center gap-1.5 text-emerald-600">
                        <FileText className="h-3.5 w-3.5" />
                        <span className="text-[9px] font-bold uppercase">Ready</span>
                     </div>
                   ) : (
                     <span className="text-[9px] font-bold uppercase text-slate-300">Missing PDF</span>
                   )}
                </td>
                <td className="px-8 py-5 text-right">
                   <div className="flex justify-end gap-1">
                      <button onClick={() => handleOpenModal(piece)} className="p-2.5 text-slate-300 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all"><Pencil className="h-4 w-4" /></button>
                      <button onClick={() => handleDelete(piece.id, piece.title)} className="p-2.5 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"><Trash2 className="h-4 w-4" /></button>
                   </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* --- ADD/EDIT MODAL --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] p-10 shadow-2xl relative">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-8 right-8 p-2 text-slate-400 hover:text-slate-900 transition-colors"><X className="h-5 w-5" /></button>
            
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{editingId ? 'Edit Score' : 'Upload New Score'}</h2>
              <p className="text-sm text-slate-400 font-medium">Digitalizing the choir's repertoire.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <input 
                required placeholder="Piece Title"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-semibold"
              />

              <input 
                required placeholder="Composer"
                value={formData.composer}
                onChange={(e) => setFormData({...formData, composer: e.target.value})}
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-semibold"
              />

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase text-slate-400 ml-1">Category</label>
                <select
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-semibold"
                >
                  {LIBRARY_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              {/* 4. Real File Upload Logic */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase text-slate-400 ml-1">Select PDF File</label>
                <div className="relative group">
                  <input 
                    type="file" 
                    accept=".pdf"
                    onChange={(e) => setSelectedFile(e.target.files ? e.target.files[0] : null)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <div className="w-full px-5 py-4 bg-primary/5 border-2 border-dashed border-primary/20 rounded-2xl flex items-center justify-between group-hover:bg-primary/10 transition-colors">
                    <span className="text-sm font-bold text-primary truncate max-w-55">
                      {selectedFile ? selectedFile.name : (formData.pdf_url ? 'PDF Already Linked' : 'Choose File...')}
                    </span>
                    <UploadCloud className="h-5 w-5 text-primary" />
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} className="flex-1 rounded-2xl py-6 border-slate-200">Cancel</Button>
                <Button type="submit" disabled={isSubmitting} className="flex-1 rounded-2xl py-6 shadow-xl shadow-primary/20 font-bold">
                  {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Save Score'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Dialog />
    </div>
  )
}