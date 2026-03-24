import { useState, useEffect } from 'react'
import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { supabase } from '@/lib/supabase'
import { 
  ArrowLeft, Edit3, Save, Trash2, 
  ImageIcon, Loader2, Camera, Calendar
} from 'lucide-react'
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

export const Route = createFileRoute('/admin/gallery/$albumId')({
  component: AlbumDetailPage,
})

function AlbumDetailPage() {
  const { albumId } = Route.useParams()
  const navigate = useNavigate()
  
  const [album, setAlbum] = useState<any>(null)
  const [photos, setPhotos] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  // Edit State
  const [isEditing, setIsEditing] = useState(false)
  const [editData, setEditData] = useState({ title: '', category: '', event_date: '' })

  useEffect(() => { fetchAlbumData() }, [albumId])

  async function fetchAlbumData() {
    setLoading(true)
    try {
      const { data: albumData } = await supabase.from('albums').select('*').eq('id', albumId).single()
      const { data: photosData } = await supabase.from('gallery').select('*').eq('album_id', albumId).order('created_at', { ascending: false })
      
      setAlbum(albumData)
      setPhotos(photosData || [])
      setEditData({ title: albumData.title, category: albumData.category, event_date: albumData.event_date })
    } catch (err) {
      toast.error("Could not load album")
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateAlbum = async () => {
    try {
      const { error } = await supabase.from('albums').update(editData).eq('id', albumId)
      if (error) throw error
      setAlbum({ ...album, ...editData })
      setIsEditing(false)
      toast.success("Album updated")
    } catch (err) {
      toast.error("Update failed")
    }
  }

  const handleDeletePhoto = async (photoId: string) => {
    if (!confirm("Delete this photo?")) return
    try {
      const { error } = await supabase.from('gallery').delete().eq('id', photoId)
      if (error) throw error
      setPhotos(photos.filter(p => p.id !== photoId))
      toast.success("Photo removed")
    } catch (err) {
      toast.error("Delete failed")
    }
  }

  if (loading) return <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-blue-500 size-10" /></div>
  if (!album) return <div>Album not found</div>

  return (
    <div className="p-8 space-y-10 animate-in fade-in duration-500">
      {/* 1. Navigation & Actions */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => navigate({ to: '/admin/gallery' })} className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Gallery
        </Button>
        <div className="flex gap-2">
          <Button asChild className="rounded-xl h-11 bg-blue-600 shadow-lg shadow-blue-100">
             <Link to="/admin/gallery/new" search={{ albumId: album.id }}>
               <Camera className="mr-2 h-4 w-4" /> Add Photos
             </Link>
          </Button>
        </div>
      </div>

      {/* 2. Album Header (View/Edit Mode) */}
      <div className="bg-white border border-slate-100 p-10 rounded-[2.5rem] shadow-sm">
        {isEditing ? (
          <div className="space-y-6">
            <input 
              className="text-3xl font-bold text-slate-900 w-full outline-none border-b-2 border-blue-500 pb-2"
              value={editData.title}
              onChange={e => setEditData({...editData, title: e.target.value})}
            />
            <div className="grid grid-cols-2 gap-4">
               <select 
                className="p-4 bg-slate-50 rounded-2xl font-bold"
                value={editData.category}
                onChange={e => setEditData({...editData, category: e.target.value})}
               >
                 {['Performances', 'Rehearsals', 'Liturgy', 'Community'].map(c => <option key={c} value={c}>{c}</option>)}
               </select>
               <input 
                type="date" 
                className="p-4 bg-slate-50 rounded-2xl font-bold"
                value={editData.event_date}
                onChange={e => setEditData({...editData, event_date: e.target.value})}
               />
            </div>
            <div className="flex gap-3">
              <Button onClick={handleUpdateAlbum} className="rounded-xl px-6 bg-emerald-500 hover:bg-emerald-600 text-white font-bold">
                <Save className="mr-2 h-4 w-4" /> Save Changes
              </Button>
              <Button variant="ghost" onClick={() => setIsEditing(false)} className="rounded-xl font-bold text-slate-400">Cancel</Button>
            </div>
          </div>
        ) : (
          <div className="flex items-start justify-between">
            <div>
              <div className="inline-block px-2 py-0.5 rounded border border-blue-100 text-blue-500 font-bold text-[9px] uppercase tracking-widest bg-blue-50/20 mb-3">
                {album.category}
              </div>
              <h1 className="text-4xl font-bold text-slate-900 mb-2">{album.title}</h1>
              <p className="flex items-center gap-2 text-slate-400 font-bold text-xs uppercase tracking-tighter">
                <Calendar className="h-3 w-3" /> {album.event_date} — {photos.length} Memories
              </p>
            </div>
            <Button onClick={() => setIsEditing(true)} variant="outline" className="rounded-xl font-bold text-slate-400 border-slate-100">
              <Edit3 className="mr-2 h-4 w-4" /> Edit Info
            </Button>
          </div>
        )}
      </div>

      {/* 3. Photo Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {photos.length === 0 ? (
          <div className="col-span-full py-20 text-center border-2 border-dashed border-slate-100 rounded-[2.5rem] bg-slate-50/50">
            <ImageIcon className="mx-auto h-12 w-12 text-slate-200 mb-4" />
            <p className="font-bold text-slate-400">No photos in this album yet.</p>
          </div>
        ) : (
          photos.map((photo) => (
            <div key={photo.id} className="group relative aspect-square bg-slate-100 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all">
              <img src={photo.url} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={photo.caption || `Gallery photo ${photo.id}`} />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-4">
                <div className="flex justify-end">
                  <button 
                    onClick={() => handleDeletePhoto(photo.id)}
                    className="size-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center text-white hover:bg-red-500 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                {photo.caption && <p className="text-[10px] font-bold text-white uppercase tracking-wider">{photo.caption}</p>}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}