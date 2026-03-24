import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Calendar, Pin, ArrowRight, Search, Loader2 } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"

export const Route = createFileRoute('/news/')({
  component: AllNewsPage,
})

function AllNewsPage() {
  const [announcements, setAnnouncements] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    async function fetchAllNews() {
      setLoading(true)
      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .order('is_pinned', { ascending: false })
        .order('event_date', { ascending: false })

      if (!error) setAnnouncements(data || [])
      setLoading(false)
    }
    fetchAllNews()
  }, [])

  const filtered = announcements.filter(item =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40">
        <Loader2 className="h-10 w-10 animate-spin text-primary/20" />
        <p className="text-[10px] font-bold text-slate-300 mt-4 uppercase tracking-[0.2em]">Loading All Broadcasts...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 tracking-tight">All Broadcasts</h1>
            <p className="mt-2 text-lg text-slate-600">News, Announcements &amp; Updates from Chorale La Voix Des Anges</p>
          </div>

          {/* Search */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search announcements..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-11 h-12 border-slate-200 focus:border-primary rounded-2xl"
            />
          </div>
        </div>

        {/* News Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-20 text-slate-500">
            No announcements found.
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <Link
                key={item.id}
                to="/news/$id"
                params={{ id: item.id.toString() }}
                className="group"
              >
                <Card className="border-slate-200 h-full flex flex-col overflow-hidden hover:border-slate-300 transition-all duration-300">
                  {item.image_url && (
                    <div className="relative h-64 overflow-hidden">
                      <img
                        src={item.image_url}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {item.is_pinned && (
                        <Badge className="absolute top-4 right-4 bg-amber-500 text-white text-[10px] font-bold px-4 py-1 rounded-lg flex items-center gap-1">
                          <Pin className="h-3 w-3" /> Featured
                        </Badge>
                      )}
                    </div>
                  )}

                  <CardContent className="flex-1 p-8 flex flex-col">
                    <div className="flex items-center gap-3 text-xs text-slate-500 mb-4">
                      <Calendar className="h-4 w-4" />
                      {/* Use event_date if available, fallback to created_at */}
                      {new Date(item.event_date || item.created_at).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}
                    </div>

                    <h3 className="text-xl font-bold text-slate-900 leading-tight mb-4 line-clamp-3 group-hover:text-primary transition-colors">
                      {item.title}
                    </h3>

                    <p className="text-slate-600 line-clamp-4 text-[15px] leading-relaxed mb-auto">
                      {item.content.substring(0, 180)}...
                    </p>

                    <div className="mt-8 flex items-center text-primary font-bold text-xs uppercase tracking-widest group-hover:gap-2 transition-all">
                      Read Full Story
                      <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}

        {/* Back to Home */}
        <div className="mt-16 text-center">
          <Button variant="outline" asChild className="rounded-2xl px-8 h-12 border-slate-200">
            <Link to="/">← Return to Homepage</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}