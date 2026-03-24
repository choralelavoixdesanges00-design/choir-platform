import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState, useEffect, useRef } from 'react'
import { z } from 'zod'
import { supabase } from '@/lib/supabase'
import { requirePermission } from '@/lib/routeGuards'
import { 
  ArrowLeft, Check, Loader2, ImageIcon, 
  Pin, Upload, Calendar // Added Calendar icon
} from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { toast } from "sonner" 

const newsSchema = z.object({
  type: z.string().optional(),
  id: z.string().optional(),
})

export const Route = createFileRoute('/admin/news/new')({
  beforeLoad: () => requirePermission('canPublishNews'),
  validateSearch: (search) => newsSchema.parse(search),
  component: CreateNewsPage,
})

function CreateNewsPage() {
  const navigate = useNavigate()
  const { type, id } = Route.useSearch()

  // Form State
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState('News')
  const [isPinned, setIsPinned] = useState(false)
  const [imageUrl, setImageUrl] = useState('')
  // [NEW] Event Date state (defaults to today)
  const [eventDate, setEventDate] = useState(new Date().toISOString().split('T')[0])
  
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(!!id)
  const fileInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!id) {
      if (type) setCategory(type)
      return
    }

    async function loadPost() {
      setFetching(true)
      try {
        const { data, error } = await supabase
          .from('announcements')
          .select('*')
          .eq('id', id)
          .single()

        if (error) throw error
        if (data) {
          setTitle(data.title || '')
          setContent(data.content || '')
          setCategory(data.type || 'News')
          setIsPinned(!!data.is_pinned)
          setImageUrl(data.image_url || '')
          // [NEW] Load existing event date
          if (data.event_date) setEventDate(data.event_date)
        }
      } catch (err) {
        toast.error("Error loading archive")
      } finally {
        setFetching(false)
      }
    }
    loadPost()
  }, [id, type])

  const handleImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setLoading(true)
    try {
      const path = `${Date.now()}-${file.name}`
      const { error: uploadError } = await supabase.storage.from('news-images').upload(path, file)
      if (uploadError) throw uploadError
      const { data: { publicUrl } } = supabase.storage.from('news-images').getPublicUrl(path)
      setImageUrl(publicUrl)
      toast.success("Image uploaded")
    } catch (err: any) {
      toast.error("Upload failed", { description: err.message })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return toast.error("Headline required")

    setLoading(true)
    const payload = {
      title,
      content,
      type: category,
      is_pinned: isPinned,
      image_url: imageUrl,
      event_date: eventDate, // [NEW] Include the custom date
      status: 'Published',
    }

    try {
      const query = id
        ? supabase.from('announcements').update(payload).eq('id', id)
        : supabase.from('announcements').insert([payload])

      const { error } = await query
      if (error) throw error

      toast.success(id ? "Announcement updated" : "Post published")
      navigate({ to: '/admin/news' })
    } catch (err: any) {
      console.error("Save failed:", err)
      toast.error("Save failed: " + (err.message || "Unknown error"))
    } finally {
      setLoading(false)
    }
  }

  if (fetching) return (
    <div className="flex flex-col items-center justify-center py-40">
      <Loader2 className="h-10 w-10 animate-spin text-primary/20" />
    </div>
  )

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => navigate({ to: '/admin/news' })} className="rounded-xl text-slate-400 font-bold text-xs uppercase tracking-widest">
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to feed
        </Button>
        <Button onClick={handleSubmit} disabled={loading} className="min-w-45 rounded-xl font-bold h-12 shadow-lg shadow-primary/20">
          {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Check className="h-4 w-4 mr-2" />}
          {id ? 'Save Changes' : 'Publish Post'}
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-slate-200 rounded-[2.5rem] shadow-sm">
            <CardContent className="p-10 space-y-10">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Article Headline</label>
                <input
                  value={title} onChange={e => setTitle(e.target.value)}
                  className="w-full text-4xl font-bold border-none bg-transparent focus:ring-0 placeholder:text-slate-100 text-slate-900"
                  placeholder="Enter headline..."
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {['News', 'Announcement', 'Visit', 'Liturgy'].map(c => (
                  <Button
                    key={c} variant={category === c ? "default" : "outline"} size="sm"
                    className="rounded-xl font-bold text-[11px]"
                    onClick={() => setCategory(c)}
                  >
                    {c}
                  </Button>
                ))}
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Content Body</label>
                <textarea
                  value={content} onChange={e => setContent(e.target.value)} rows={12}
                  className="w-full p-8 bg-slate-50/50 border border-slate-100 rounded-4xl focus:ring-4 focus:ring-primary/5 outline-none text-lg text-slate-700 leading-relaxed"
                  placeholder="Write the full details here..."
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-slate-200 rounded-[2.5rem] shadow-sm overflow-hidden">
            <CardContent className="p-8 space-y-8">
              {/* [NEW] Date Picker Section */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" /> Event Date
                </h3>
                <input 
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                />
                <p className="text-[10px] text-slate-400 mt-2 ml-1 font-medium italic">When did this visit or action occur?</p>
              </div>

              <div className="pt-8 border-t border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 mb-6 flex items-center gap-2">
                  <ImageIcon className="h-4 w-4 text-primary" /> Feature Image
                </h3>
                <div
                  onClick={() => fileInput.current?.click()}
                  className="aspect-square rounded-4xl border-2 border-dashed border-slate-200 bg-slate-50 flex items-center justify-center cursor-pointer hover:border-primary/40 transition-all group overflow-hidden"
                >
                  {loading ? <Loader2 className="h-8 w-8 animate-spin text-primary" /> : 
                   imageUrl ? <img src={imageUrl} className="w-full h-full object-cover" /> : 
                   <div className="text-center"><Upload className="h-6 w-6 text-slate-400 mx-auto mb-2" /><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Upload</p></div>}
                </div>
                <input ref={fileInput} type="file" accept="image/*" onChange={handleImage} className="hidden" />
              </div>

              <div className="pt-8 border-t border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Pin className="h-4 w-4 text-amber-500" /> Visibility
                </h3>
                <Button
                  variant="outline"
                  className={`w-full justify-start gap-3 h-12 rounded-2xl ${isPinned ? 'border-amber-400 bg-amber-50 text-amber-700' : 'border-slate-100 text-slate-500'}`}
                  onClick={() => setIsPinned(!isPinned)}
                >
                  <Pin className="h-3.5 w-3.5" />
                  <span className="text-xs font-bold">{isPinned ? 'Pinned to top' : 'Standard Feed'}</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}