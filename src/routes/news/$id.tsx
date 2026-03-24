import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { ArrowLeft, Calendar, Loader2, Pin, Clock } from 'lucide-react'
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export const Route = createFileRoute('/news/$id')({
  component: SingleAnnouncementPage,
})

function SingleAnnouncementPage() {
  const { id } = Route.useParams()
  const [post, setPost] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchPost() {
      setLoading(true)
      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .eq('id', id)
        .single()

      if (!error) setPost(data)
      setLoading(false)
    }
    fetchPost()
  }, [id])

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-40">
      <Loader2 className="h-10 w-10 animate-spin text-primary/20" />
      <p className="text-[10px] font-bold text-slate-300 mt-4 uppercase tracking-[0.2em]">Loading Broadcast...</p>
    </div>
  )

  if (!post) return (
    <div className="text-center py-40">
      <p className="text-slate-500 font-bold">Announcement not found.</p>
      <Link to="/" className="text-primary hover:underline mt-4 inline-block font-bold">Return Home</Link>
    </div>
  )

  return (
    <div className="min-h-screen bg-white pb-20 animate-in fade-in duration-700">
      {/* Main Container - Matches Navbar max-w-7xl */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10">
        
        {/* 1. Navigation */}
        <div className="mb-8">
          <Button 
            variant="ghost" 
            asChild 
            className="rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-50 font-bold text-xs uppercase tracking-widest transition-all"
          >
            <Link to="/">
              <ArrowLeft className="h-4 w-4 mr-2" /> Back to Home
            </Link>
          </Button>
        </div>

        {/* 2. Taller Image (Contained within 7xl like the Navbar) */}
        {post.image_url && (
          <div className="w-full h-[400px] md:h-[600px] rounded-[3rem] overflow-hidden shadow-2xl shadow-slate-200 border border-slate-50 mb-12">
            <img 
              src={post.image_url} 
              className="w-full h-full object-cover" 
              alt={post.title} 
            />
          </div>
        )}

        {/* 3. Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Main Article Body */}
          <article className="lg:col-span-8 space-y-8">
            <div className="flex flex-wrap items-center gap-4">
              <Badge className="bg-primary/10 text-primary border-none font-bold uppercase tracking-widest text-[10px] px-4 py-1.5 rounded-lg">
                {post.type}
              </Badge>
              {post.is_pinned && (
                <Badge className="bg-amber-500 text-white border-none font-bold uppercase tracking-widest text-[10px] px-4 py-1.5 rounded-lg flex gap-2">
                  <Pin className="h-3.5 w-3.5 fill-current" /> Featured
                </Badge>
              )}
            </div>

            <h1 className="text-4xl md:text-6xl font-bold text-slate-900 tracking-tight leading-[1.05]">
              {post.title}
            </h1>

            {/* Justified Paragraph */}
            <div className="max-w-none pt-4">
              <p className="text-lg md:text-xl text-slate-600 leading-relaxed text-justify whitespace-pre-wrap font-medium">
                {post.content}
              </p>
            </div>
          </article>

          {/* Sidebar - Metadata */}
          <aside className="lg:col-span-4">
            <div className="sticky top-32 space-y-6">
              <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-6">Archive Details</h3>
                
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="size-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-primary">
                      <Calendar className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Event Date</p>
                      <p className="text-sm font-bold text-slate-900">
                        {new Date(post.event_date || post.created_at).toLocaleDateString('en-GB', { 
                          day: 'numeric', month: 'long', year: 'numeric' 
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="size-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-primary">
                      <Clock className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Broadcasted</p>
                      <p className="text-sm font-bold text-slate-900">
                        {new Date(post.created_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-slate-200/60 mt-6">
                    <div className="flex items-center gap-3">
                      <div className="size-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xs shadow-lg shadow-primary/20">
                        LV
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Published By</p>
                        <p className="text-xs font-bold text-slate-900">La Voix Des Anges</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <Button asChild variant="outline" className="w-full h-14 rounded-2xl border-slate-200 font-bold hover:bg-slate-50 transition-all">
                <Link to="/news">View All News</Link>
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}