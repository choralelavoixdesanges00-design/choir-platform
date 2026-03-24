import { useState, useEffect } from 'react'
import { createFileRoute, Link, useParams } from '@tanstack/react-router'
import { supabase } from '@/lib/supabase'
import { ArrowLeft, Calendar, Loader2 } from 'lucide-react'

export const Route = createFileRoute('/gallery-public/$albumId')({
  component: PublicAlbumDetail,
})

function PublicAlbumDetail() {
  const { albumId } = useParams({ from: '/gallery-public/$albumId' })
  const [album, setAlbum] = useState<any>(null)
  const [photos, setPhotos] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchAlbumData() {
      setLoading(true)
      try {
        const { data: albumData } = await supabase.from('albums').select('*').eq('id', albumId).single()
        const { data: photosData } = await supabase.from('gallery').select('*').eq('album_id', albumId).order('created_at', { ascending: true })
        
        setAlbum(albumData)
        setPhotos(photosData || [])
      } catch (err) {
        console.error("Detail Fetch Error:", err)
      } finally {
        setLoading(false)
      }
    }
    fetchAlbumData()
  }, [albumId])

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center space-y-4">
      <Loader2 className="animate-spin text-[#0081ff] size-12" />
      <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">Loading Memories...</p>
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto py-24 px-6 space-y-20 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      {/* Back Button */}
      <Link to="/gallery-public" className="inline-flex items-center text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 hover:text-[#0081ff] transition-all group">
        <div className="size-8 rounded-xl border border-slate-100 flex items-center justify-center mr-4 group-hover:border-blue-100 transition-colors">
          <ArrowLeft className="size-4" />
        </div>
        Return to Journeys
      </Link>

      {/* Editorial Header */}
      <div className="space-y-6">
        <span className="text-[#0081ff] font-black text-[11px] uppercase tracking-[0.5em]">{album?.category}</span>
        <h1 className="text-7xl md:text-8xl font-black text-slate-900 tracking-tighter leading-[0.85]">{album?.title}</h1>
        
        <div className="flex flex-wrap items-center gap-6 text-slate-400 font-bold text-[11px] uppercase tracking-[0.2em] pt-8 border-t border-slate-100">
          <span className="flex items-center gap-2"><Calendar className="size-4" /> {album?.event_date}</span>
          <span className="hidden md:block size-1.5 bg-slate-200 rounded-full" />
          <span>{photos.length} Captured Memories</span>
        </div>
      </div>

      {/* Masonry-Style Gallery Grid */}
      {photos.length > 0 ? (
        <div className="columns-1 md:columns-2 lg:columns-3 gap-10 space-y-10">
          {photos.map((photo) => (
            <div key={photo.id} className="break-inside-avoid rounded-[3rem] overflow-hidden shadow-sm hover:shadow-3xl transition-all duration-700 border border-slate-50 group">
              <img 
                src={photo.url} 
                alt={photo.caption || album?.title} 
                className="w-full h-auto group-hover:scale-105 transition-transform duration-1000" 
              />
              {photo.caption && (
                <div className="p-10 bg-white border-t border-slate-50">
                  <p className="text-sm font-medium text-slate-500 leading-relaxed italic">"{photo.caption}"</p>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="py-32 text-center border-2 border-dashed border-slate-100 rounded-[3rem]">
           <p className="font-bold text-slate-300 uppercase tracking-widest">No photos uploaded to this album yet.</p>
        </div>
      )}
    </div>
  )
}