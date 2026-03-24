import { useState, useEffect } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { supabase } from '@/lib/supabase'
import { 
  Camera, Calendar, 
  Play, Loader2
} from 'lucide-react'
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"

export const Route = createFileRoute('/gallery')({
  component: GalleryPage,
})

const categories = ["All", "News", "Performances", "Liturgy", "Community"]

function GalleryPage() {
  const [activeCategory, setActiveCategory] = useState("All")
  const [images, setImages] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchAllMedia() {
      setLoading(true)
      
      // 1. Fetch standalone gallery images
      const { data: galData } = await supabase
        .from('gallery')
        .select('*')
        .order('event_date', { ascending: false })

      // 2. Fetch images from News/Announcements
      const { data: newsData } = await supabase
        .from('announcements')
        .select('image_url, title, event_date, type')
        .not('image_url', 'is', null)

      // 3. Merge them into a single format
      const combined = [
        ...(galData || []).map(img => ({ 
          id: img.id, 
          url: img.url, 
          title: img.caption || 'Choir Moment', 
          category: img.category || 'General', 
          date: img.event_date 
        })),
        ...(newsData || []).map((news, idx) => ({
          id: `news-${idx}`,
          url: news.image_url,
          title: news.title,
          category: 'News', // Label news images specifically
          date: news.event_date
        }))
      ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

      setImages(combined)
      setLoading(false)
    }

    fetchAllMedia()
  }, [])

  const filteredItems = images.filter(item => 
    activeCategory === "All" || item.category === activeCategory
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 animate-in fade-in duration-700">
      {/* Header */}
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-slate-900 mb-4">Visual Journey</h1>
        <p className="text-lg text-slate-500 max-w-2xl mx-auto font-medium">
          A living archive of Chorale La Voix Des Anges at RP Huye.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap justify-center gap-3 mb-16">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-8 py-2.5 rounded-full text-sm font-bold transition-all ${
              activeCategory === cat
                ? 'bg-primary text-white shadow-lg shadow-primary/20'
                : 'bg-slate-50 text-slate-500 hover:bg-slate-100 border border-slate-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Gallery Grid */}
      {loading ? (
        <div className="flex flex-col items-center py-20">
          <Loader2 className="h-10 w-10 animate-spin text-primary/20" />
          <p className="mt-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Developing Photos...</p>
        </div>
      ) : (
        <div className="columns-1 gap-6 sm:columns-2 lg:columns-3 space-y-6">
          {filteredItems.map((item) => (
            <Card 
              key={item.id} 
              className="group relative overflow-hidden border-none rounded-[2.5rem] break-inside-avoid shadow-sm hover:shadow-2xl transition-all duration-500 bg-slate-50"
            >
              <img 
                src={item.url} 
                alt={item.title}
                className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-700" 
              />

              {/* Overlay Info */}
              <div className="absolute inset-0 bg-linear-to-t from-slate-900/90 via-slate-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 flex flex-col justify-end p-8">
                <div className="flex items-center gap-2 mb-3">
                  <Badge className="bg-primary/20 backdrop-blur-md text-primary border-none hover:bg-primary/30 font-bold text-[9px] uppercase tracking-widest px-3">
                    {item.category}
                  </Badge>
                  <span className="text-[10px] font-bold text-white/50 uppercase tracking-widest flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(item.date).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}
                  </span>
                </div>
                <h3 className="text-white font-bold text-xl leading-tight">{item.title}</h3>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Social Media Teaser */}
      <div className="mt-32 rounded-[3.5rem] bg-slate-900 p-12 md:p-20 text-center text-white relative overflow-hidden">
        <div className="relative z-10 max-w-2xl mx-auto">
          <div className="size-20 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-white/10">
            <Camera className="h-10 w-10 text-primary animate-pulse" />
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">Follow our Harmony</h2>
          <p className="text-slate-400 mb-10 text-lg font-medium">
            Catch behind-the-scenes moments and full performances on our official channel.
          </p>
          <div className="flex justify-center">
             <a 
              href="https://www.youtube.com/@choralelavoixdesangeshuye" 
              target="_blank" 
              rel="noopener noreferrer"
              className="group flex items-center gap-4 px-10 py-5 bg-white text-slate-900 rounded-full font-bold shadow-xl transition-all duration-300 hover:scale-105 active:scale-95"
            >
              <Play className="h-5 w-5 fill-current text-red-600" />
              <span>Watch Performances</span>
            </a>
          </div>
        </div>
        
        {/* Decorative background blur */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-primary/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-[120px]" />
      </div>
    </div>
  )
}