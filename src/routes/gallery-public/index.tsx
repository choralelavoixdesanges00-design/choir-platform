import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { ImageIcon, Calendar, ArrowRight, Loader2 } from 'lucide-react'

export const Route = createFileRoute('/gallery-public/')({
  component: PublicGalleryPage,
})

const categories = ["All", "Performances", "Rehearsals", "Liturgy", "Community"]

function PublicGalleryPage() {
  const [albums, setAlbums] = useState<any[]>([])
  const [covers, setCovers] = useState<any>({})
  const [photoCounts, setPhotoCounts] = useState<any>({})
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState("All")

  useEffect(() => { fetchPublicGallery() }, [])

  async function fetchPublicGallery() {
    setLoading(true)
    try {
      const { data: albumsData } = await supabase.from('albums').select('*').order('event_date', { ascending: false })
      const { data: photosData } = await supabase.from('gallery').select('album_id, url, created_at').order('created_at', { ascending: false })

      const coverMap: any = {}
      const countMap: any = {}
      if (photosData) {
        photosData.forEach(p => {
          if (p.album_id) {
            countMap[p.album_id] = (countMap[p.album_id] || 0) + 1
            if (!coverMap[p.album_id]) coverMap[p.album_id] = p.url
          }
        })
      }
      setAlbums(albumsData || [])
      setCovers(coverMap)
      setPhotoCounts(countMap)
    } catch (err) {
      console.error("Gallery Fetch Error:", err)
    } finally {
      setLoading(false)
    }
  }

  const filteredAlbums = filter === "All" ? albums : albums.filter(a => a.category === filter)

  return (
    <div className="max-w-7xl mx-auto py-24 px-6 space-y-20 animate-in fade-in duration-1000">
      <div className="text-center space-y-6">
        <h1 className="text-7xl font-black text-slate-900 tracking-tighter leading-none">Visual Journey</h1>
        <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.4em] max-w-lg mx-auto leading-relaxed">
          Archived Memories of Chorale La Voix des Anges
        </p>
      </div>

      {/* Modern Filter Tabs */}
      <div className="flex flex-wrap justify-center gap-4">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-10 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300 ${
              filter === cat 
              ? 'bg-[#0081ff] text-white shadow-2xl shadow-blue-200 -translate-y-1' 
              : 'bg-white border border-slate-100 text-slate-400 hover:border-blue-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Album Grid */}
      <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="col-span-full py-32 flex flex-col items-center">
            <Loader2 className="animate-spin text-[#0081ff] size-12" />
            <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest mt-4">Opening the Archives...</p>
          </div>
        ) : filteredAlbums.length > 0 ? (
          filteredAlbums.map((album) => (
            <Link 
              key={album.id} 
              to="/gallery-public/$albumId" 
              params={{ albumId: album.id }}
              className="group flex flex-col space-y-8"
            >
              {/* Cover Card */}
              <div className="aspect-4/5 bg-slate-50 rounded-[3.5rem] overflow-hidden relative shadow-sm group-hover:shadow-3xl group-hover:-translate-y-2 transition-all duration-700">
                {covers[album.id] ? (
                  <img src={covers[album.id]} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" alt={album.title} />
                ) : (
                  <ImageIcon className="size-16 text-slate-200 opacity-20 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                )}
                
                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-blue-600/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                   <div className="bg-white px-6 py-4 rounded-[1.5rem] flex items-center justify-between text-[#0081ff] min-w-45 shadow-2xl scale-90 group-hover:scale-100 transition-all duration-500">
                      <span className="font-black text-[10px] uppercase tracking-widest">View Archive</span>
                      <ArrowRight className="size-4" />
                   </div>
                </div>

                {/* Photo Count Badge */}
                <div className="absolute top-8 right-8 bg-white/95 backdrop-blur px-4 py-1.5 rounded-full text-[10px] font-black text-slate-900 shadow-sm border border-slate-50">
                   {photoCounts[album.id] || 0} Photos
                </div>
              </div>

              {/* Text Info */}
              <div className="px-6 space-y-3">
                <span className="text-[10px] font-black text-[#0081ff] uppercase tracking-[0.3em]">{album.category}</span>
                <h3 className="text-3xl font-black text-slate-900 tracking-tight leading-none group-hover:text-[#0081ff] transition-colors">{album.title}</h3>
                <div className="flex items-center gap-2 text-slate-300 font-bold text-[10px] uppercase tracking-tighter">
                  <Calendar className="size-3" /> {album.event_date ? new Date(album.event_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Date not set'}
                </div>
              </div>
            </Link>
          ))
        ) : (
          <div className="col-span-full py-20 text-center border-2 border-dashed border-slate-100 rounded-[3rem]">
            <p className="font-bold text-slate-300 uppercase tracking-widest">No albums in this category yet</p>
          </div>
        )}
      </div>
    </div>
  )
}