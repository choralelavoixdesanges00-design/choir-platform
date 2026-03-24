import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { requirePermission } from '@/lib/routeGuards'
import { 
  Plus, ImageIcon, Loader2, 
  Calendar, Camera, Eye 
} from 'lucide-react'
import { Button } from "@/components/ui/button"
import { useConfirmDialog } from "@/components/ui/confirm-dialog"
import { toast } from "sonner"

export const Route = createFileRoute('/admin/gallery/')({
  beforeLoad: () => requirePermission('canAddPhotos'),
  component: AdminGalleryPage,
})

function AdminGalleryPage() {
  const [albums, setAlbums] = useState<any[]>([])
  const [counts, setCounts] = useState<any>({})
  const [covers, setCovers] = useState<any>({})
  const [loading, setLoading] = useState(true)
  const { confirm, Dialog } = useConfirmDialog()

  useEffect(() => { fetchGalleryData() }, [])

  async function fetchGalleryData() {
    setLoading(true)
    try {
      const { data: albumsData } = await supabase.from('albums').select('*').order('event_date', { ascending: false })
      const { data: photosData } = await supabase.from('gallery').select('album_id, url, created_at').order('created_at', { ascending: false })

      const photoCounts: any = {}
      const coverMap: any = {}

      if (photosData) {
        photosData.forEach(p => {
          if (p.album_id) {
            photoCounts[p.album_id] = (photoCounts[p.album_id] || 0) + 1
            if (!coverMap[p.album_id]) coverMap[p.album_id] = p.url
          }
        })
      }
      setAlbums(albumsData || [])
      setCounts(photoCounts)
      setCovers(coverMap)
    } catch (err) {
      toast.error("Database sync failed")
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteAlbum = async (id: string, title: string) => {
    confirm({
      title: 'Delete Album',
      description: `Are you sure you want to delete "${title}" and all its photos? This action cannot be undone.`,
      confirmText: 'Delete Album',
      cancelText: 'Cancel',
      variant: 'danger',
      onConfirm: async () => {
        try {
          const { error } = await supabase.from('albums').delete().eq('id', id)
          if (error) throw error
          toast.success("Album removed")
          fetchGalleryData()
        } catch (err) {
          toast.error("Delete failed")
        }
      }
    })
  }

  return (
    <>
      <div className="p-8 space-y-12 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight text-justify">Gallery Terminal</h1>
          <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.3em] mt-1">LVDA Visual Journey Archive</p>
        </div>
        <Button asChild className="rounded-2xl h-14 px-8 bg-[#0081ff] text-white font-bold shadow-xl shadow-blue-100 hover:scale-105 transition-all">
          <Link to="/admin/gallery/create-album">
            <Plus className="mr-2 h-5 w-5" /> Create New Album
          </Link>
        </Button>
      </div>

      {/* Grid */}
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="col-span-full py-32 flex justify-center"><Loader2 className="animate-spin text-[#0081ff] size-12" /></div>
        ) : (
          <>
            {albums.map((album) => (
              <div key={album.id} className="group bg-white border border-slate-100 rounded-[2.5rem] overflow-hidden hover:shadow-2xl transition-all duration-500 flex flex-col">
                {/* Visual Area with "View Album" Overlay */}
                <Link to="/admin/gallery/$albumId" params={{ albumId: album.id }} className="aspect-video bg-slate-50 relative flex items-center justify-center overflow-hidden">
                   {covers[album.id] ? (
                     <img src={covers[album.id]} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" alt={`Album cover for ${album.title}`} />
                   ) : (
                     <ImageIcon className="h-12 w-12 opacity-10 text-slate-400" />
                   )}
                   
                   {/* [UPDATE] Hover Overlay now says "View Album" */}
                   <div className="absolute inset-0 bg-blue-600/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <div className="bg-white px-5 py-2.5 rounded-2xl shadow-2xl flex items-center gap-2 scale-90 group-hover:scale-100 transition-transform duration-500">
                        <Eye className="size-4 text-[#0081ff]" />
                        <span className="text-[10px] font-black text-[#0081ff] uppercase tracking-widest">View Album</span>
                      </div>
                   </div>

                   <div className="absolute top-6 right-6 bg-white/95 backdrop-blur px-4 py-1.5 rounded-full text-[10px] font-black text-slate-900 shadow-sm border border-slate-50">
                     {counts[album.id] || 0} PHOTOS
                   </div>
                </Link>

                <div className="p-8 flex-1 flex flex-col">
                  <div className="inline-block px-3 py-1 rounded-lg border border-blue-50 text-blue-500 font-bold text-[9px] uppercase tracking-widest bg-blue-50/20 mb-4 self-start">
                    {album.category}
                  </div>
                  
                  <Link to="/admin/gallery/$albumId" params={{ albumId: album.id }}>
                    <h3 className="text-2xl font-black text-slate-900 mb-1 group-hover:text-[#0081ff] transition-colors">{album.title}</h3>
                  </Link>
                  
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-tighter flex items-center gap-2">
                    <Calendar className="size-3" /> {album.event_date ? new Date(album.event_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Date not set'}
                  </p>

                  {/* [UPDATE] Single Action Button: Add Photos */}
                  <div className="pt-8 mt-auto border-t border-slate-50">
                    <Button asChild className="w-full rounded-2xl h-14 font-black text-[10px] tracking-widest bg-slate-900 text-white hover:bg-blue-600 shadow-lg shadow-slate-100 transition-all">
                      <Link to="/admin/gallery/new" search={{ albumId: album.id }}>
                        <Camera className="mr-2 h-4 w-4" /> ADD PHOTOS
                      </Link>
                    </Button>
                  </div>
                  
                  <button 
                    onClick={() => handleDeleteAlbum(album.id, album.title)}
                    className="mt-4 text-[9px] font-bold text-slate-300 uppercase tracking-[0.2em] hover:text-red-500 transition-colors self-center"
                  >
                    Delete Album
                  </button>
                </div>
              </div>
            ))}
            
            {/* Start New Card */}
            <Link to="/admin/gallery/create-album" className="border-2 border-dashed border-slate-200 rounded-[2.5rem] flex flex-col items-center justify-center p-16 hover:bg-blue-50/50 transition-all group min-h-112.5">
              <div className="size-20 bg-slate-50 rounded-3xl flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                <Plus className="size-10 text-slate-300 group-hover:text-blue-500" />
              </div>
              <p className="text-lg font-black mt-6 text-slate-500 group-hover:text-blue-600">Start New Album</p>
              <p className="text-[10px] uppercase font-bold text-slate-300 tracking-[0.3em] mt-1">Add to Journey</p>
            </Link>
          </>
        )}
      </div>
    </div>
    <Dialog />
    </>
  )
}