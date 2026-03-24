import { useState, useRef } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { z } from 'zod'
import { supabase } from '@/lib/supabase'
import { 
  Upload, Check, Loader2, ArrowLeft, 
  X, ShieldCheck 
} from 'lucide-react'
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

const gallerySchema = z.object({
  albumId: z.string().optional(),
})

export const Route = createFileRoute('/admin/gallery/new')({
  validateSearch: (search) => gallerySchema.parse(search),
  component: AddPhotosPage,
})

function AddPhotosPage() {
  const navigate = useNavigate()
  const { albumId } = Route.useSearch()

  const [pendingImages, setPendingImages] = useState<{ url: string; file: File; caption: string }[]>([])
  const [category, setCategory] = useState('Community')
  const [eventDate, setEventDate] = useState(new Date().toISOString().split('T')[0])
  
  // Progress States
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [currentFileIndex, setCurrentFileIndex] = useState(0)
  const [totalToUpload, setTotalToUpload] = useState(0)

  const fileInput = useRef<HTMLInputElement>(null)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return

    setUploading(true)
    setProgress(0)
    setTotalToUpload(files.length)
    setCurrentFileIndex(0)

    const newUploads: { url: string; file: File; caption: string }[] = []
    let completedCount = 0

    try {
      for (const file of files) {
        const path = `gallery/${Date.now()}-${file.name}`
        const { error } = await supabase.storage.from('news-images').upload(path, file)
        
        if (error) throw error

        const { data: { publicUrl } } = supabase.storage.from('news-images').getPublicUrl(path)
        newUploads.push({ url: publicUrl, file, caption: "" })
        
        completedCount++
        setCurrentFileIndex(completedCount)
        setProgress(Math.round((completedCount / files.length) * 100))
      }

      setPendingImages((prev) => [...prev, ...newUploads])
      toast.success(`${files.length} photos ready for archiving`)
    } catch (err) {
      toast.error("Upload process interrupted. Please check connection.")
    } finally {
      setUploading(false)
      setProgress(0)
      if (fileInput.current) fileInput.current.value = ""
    }
  }

  const handleBulkSave = async () => {
    if (pendingImages.length === 0) return
    setUploading(true)

    try {
      const insertData = pendingImages.map(img => ({
        url: img.url,
        category,
        event_date: eventDate,
        album_id: albumId,
        caption: img.caption 
      }))

      const { error } = await supabase.from('gallery').insert(insertData)
      if (error) throw error

      toast.success(`Archive updated with ${pendingImages.length} memories`)
      navigate({ to: '/admin/gallery' })
    } catch (err) {
      toast.error("Database sync failed.")
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto py-12 px-6 animate-in slide-in-from-bottom-6 duration-1000">
      {/* Navigation */}
      <Button 
        variant="ghost" 
        onClick={() => navigate({ to: '/admin/gallery' })} 
        className="mb-10 text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em] hover:bg-slate-50 rounded-2xl px-6"
      >
        <ArrowLeft className="size-4 mr-2" /> Return to Terminal
      </Button>

      <div className="grid lg:grid-cols-3 gap-12">
        {/* Main Upload Column */}
        <div className="lg:col-span-2 space-y-10">
          <div className="flex justify-between items-end">
            <div>
              <h1 className="text-4xl font-black text-slate-900 tracking-tight">Bulk Upload</h1>
              <p className="text-slate-500 font-medium mt-1 uppercase text-[10px] tracking-[0.2em]">Visual Journey Assets</p>
            </div>
            <div className="text-right">
              <p className="text-4xl font-black text-[#0081ff]">{pendingImages.length}</p>
              <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Selected</p>
            </div>
          </div>

          {/* Progress Bar Container */}
          {uploading && progress > 0 && (
            <div className="p-8 bg-[#0081ff] rounded-[2.5rem] text-white shadow-2xl shadow-blue-200 animate-in fade-in zoom-in-95 duration-500">
              <div className="flex justify-between items-center mb-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-80">
                  Transferring {currentFileIndex} of {totalToUpload}...
                </p>
                <p className="text-lg font-black">{progress}%</p>
              </div>
              <div className="h-1.5 w-full bg-white/20 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-white transition-all duration-500 ease-out shadow-[0_0_10px_rgba(255,255,255,0.5)]" 
                  style={{ width: `${progress}%` }} 
                />
              </div>
            </div>
          )}

          {/* Upload Dropzone */}
          <div 
            className={`group p-20 border-2 border-dashed rounded-[3rem] bg-slate-50 flex flex-col items-center justify-center transition-all duration-500 ${
              uploading ? 'opacity-40 cursor-not-allowed border-slate-200' : 'border-slate-200 hover:border-[#0081ff] hover:bg-blue-50/30 cursor-pointer'
            }`}
            onClick={() => !uploading && fileInput.current?.click()}
          >
             <div className="size-24 bg-white rounded-[2.5rem] shadow-sm flex items-center justify-center mb-8 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
                {uploading ? (
                  <Loader2 className="animate-spin text-[#0081ff] size-10" />
                ) : (
                  <Upload className="size-10 text-[#0081ff]" />
                )}
             </div>
             <p className="font-bold text-slate-700 text-xl tracking-tight">Select Memories to Archive</p>
             <p className="text-[10px] text-slate-400 uppercase font-bold mt-2 tracking-[0.2em]">Multi-selection active</p>
             <input type="file" ref={fileInput} onChange={handleFileChange} className="hidden" multiple accept="image/*" />
          </div>

          {/* Grid Preview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {pendingImages.map((img, index) => (
              <div key={index} className="space-y-3">
                <div className="aspect-square relative rounded-2xl overflow-hidden border-2 border-white shadow-md group animate-in zoom-in duration-300">
                  <img src={img.url} className="w-full h-full object-cover" alt={`Uploaded photo ${index + 1}`} />
                  <button 
                    onClick={() => setPendingImages(prev => prev.filter((_, i) => i !== index))}
                    className="absolute top-2 right-2 size-8 bg-red-500 text-white rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-lg hover:scale-110 active:scale-95"
                  >
                    <X className="size-4" />
                  </button>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase text-slate-400 tracking-[0.2em] ml-1">Caption</label>
                  <textarea
                    value={img.caption}
                    onChange={(e) => {
                      const newCaption = e.target.value
                      setPendingImages(prev => prev.map((item, i) => 
                        i === index ? { ...item, caption: newCaption } : item
                      ))
                    }}
                    placeholder="Add a caption for this photo..."
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 transition-all resize-none"
                    rows={2}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Control Sidebar */}
        <div className="space-y-8">
           <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm space-y-10 sticky top-12">
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase text-slate-400 tracking-[0.2em] ml-1">Event Date</label>
                  <input 
                    type="date" 
                    value={eventDate} 
                    onChange={e => setEventDate(e.target.value)} 
                    className="w-full p-5 bg-slate-50 border-none rounded-2xl font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-100 transition-all" 
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase text-slate-400 tracking-[0.2em] ml-1">Category</label>
                  <select 
                    value={category} 
                    onChange={e => setCategory(e.target.value)} 
                    className="w-full p-5 bg-slate-50 border-none rounded-2xl font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-100 transition-all appearance-none"
                  >
                     {['Performances', 'Rehearsals', 'Liturgy', 'Community'].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div className="pt-4 space-y-4">
                <Button 
                  onClick={handleBulkSave} 
                  disabled={uploading || pendingImages.length === 0} 
                  className="w-full h-20 rounded-4xl bg-[#0081ff] text-white font-black text-lg shadow-2xl shadow-blue-100 transition-all hover:-translate-y-2 active:scale-95 disabled:opacity-30 disabled:translate-y-0"
                >
                  {uploading ? (
                    <Loader2 className="animate-spin mr-3 size-6" />
                  ) : (
                    <Check className="mr-3 size-6" />
                  )} 
                  COMMIT TO GALLERY
                </Button>
                
                <div className="flex items-center justify-center gap-2 text-slate-300">
                  <ShieldCheck className="size-3" />
                  <p className="text-[9px] font-bold uppercase tracking-[0.2em]">System Operational</p>
                </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  )
}