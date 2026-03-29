import { useState, useEffect } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { supabase } from '@/lib/supabase'
import { 
  CalendarDays, Library, Users, Music, 
  Camera, Megaphone, Loader2, Pin, ArrowRight, MapPin, Clock, ChevronLeft, ChevronRight, Youtube, PlayCircle, Instagram
} from 'lucide-react'
import { Button } from "@/components/ui/button"
import { 
  Card, CardContent, CardDescription, 
  CardHeader, CardTitle 
} from "@/components/ui/card"

export const Route = createFileRoute('/')({
  component: HomePage,
})

const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@choralelavoixdesangeshuye'

function HomePage() {
  const [announcements, setAnnouncements] = useState<any[]>([])
  const [events, setEvents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [currentEventIndex, setCurrentEventIndex] = useState(0)

  useEffect(() => {
    async function fetchLatestNews() {
      setLoading(true)
      // [UPDATE] Prioritizing event_date for the chronological sorting
      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .eq('status', 'Published')
        .order('is_pinned', { ascending: false })
        .order('event_date', { ascending: false })
        .limit(3) 

      if (!error) setAnnouncements(data || [])
      setLoading(false)
    }
    fetchLatestNews()
  }, [])

  // Fetch all events (synced with events page)
  useEffect(() => {
    async function fetchEvents() {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .order('date', { ascending: true })

      if (!error && data) setEvents(data || [])
    }
    fetchEvents()
  }, [])

  // Auto-rotate through events every 5 seconds
  useEffect(() => {
    if (events.length === 0) return

    const interval = setInterval(() => {
      setCurrentEventIndex((prev) => (prev + 1) % events.length)
    }, 5000)

    return () => clearInterval(interval)
  }, [events.length])

  const goToPrevEvent = () => {
    setCurrentEventIndex((prev) => (prev === 0 ? events.length - 1 : prev - 1))
  }

  const goToNextEvent = () => {
    setCurrentEventIndex((prev) => (prev + 1) % events.length)
  }

  return (
    <div className="min-h-screen bg-white">
      {/* 1. Hero Section */}
      <section className="border-b border-slate-200 bg-slate-50 py-16 md:py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 md:text-5xl lg:text-6xl">
              Chorale La Voix Des Anges
            </h1>
            <p className="mt-5 text-lg text-slate-600 md:text-xl leading-relaxed">
              A community of young singers at RP Huye College dedicated to musical excellence, liturgical devotion, and social harmony through choral music.
            </p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
              <Button asChild size="lg" className="min-w-45 rounded-xl shadow-lg shadow-primary/10">
                <Link to="/join">Join the Choir</Link>
              </Button>
              <Button variant="outline" size="lg" asChild className="min-w-45 rounded-xl">
                <Link to="/events">Upcoming Performances</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Feature Cards Section */}
      <section className="py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            <FeatureCard icon={Library} title="Repertoire" description="Explore our current choral works" to="/repertoire" />
            <FeatureCard icon={CalendarDays} title="Events" description="Concerts, rehearsals and mass" to="/events" />
            <FeatureCard icon={Users} title="Join Us" description="Audition information and process" to="/join" />
            <FeatureCard icon={Music} title="About Us" description="Our story, director and choir members" to="/about" />
            <FeatureCard icon={Camera} title="Gallery" description="Latest performances and media" to="/gallery-public" />
          </div>
        </div>
      </section>

      {/* 3. YouTube & Social Media Attraction Section */}
      <section className="py-16 md:py-20 border-t border-slate-100 bg-blue-50/40">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="rounded-[2.5rem] border border-blue-100 bg-white overflow-hidden shadow-xl shadow-blue-100/40">
            <div className="grid lg:grid-cols-2">
              <div className="p-8 md:p-12 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 text-[#0081ff] text-[10px] font-black uppercase tracking-widest">
                  Watch On YouTube & Instagram
                </div>

                <h2 className="text-3xl md:text-4xl font-black text-slate-900 leading-tight tracking-tight">
                  Follow Our Choir Performances
                </h2>

                <p className="text-slate-600 text-base leading-relaxed font-medium max-w-xl">
                  Discover live performances, rehearsal highlights, and community moments from Chorale La Voix Des Anges. Subscribe to never miss upcoming releases.
                </p>

                <div className="flex flex-col sm:flex-row gap-3">
                  <Button asChild className="h-12 rounded-xl bg-[#0081ff] hover:bg-blue-600 text-white font-bold shadow-lg shadow-blue-200">
                    <a href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener noreferrer">
                      <PlayCircle className="h-4 w-4 mr-2" /> Visit Channel
                    </a>
                  </Button>
                  <Button asChild variant="outline" className="h-12 rounded-xl border-blue-200 text-[#0081ff] hover:bg-blue-50 font-bold">
                    <a href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener noreferrer">
                      <Youtube className="h-4 w-4 mr-2" /> Subscribe
                    </a>
                  </Button>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">Social Media</p>
                  <div className="flex gap-3">
                    <a 
                      href="https://www.instagram.com/choralelavoixdesangesrphuye"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 rounded-lg bg-pink-50 border border-pink-200 text-pink-600 hover:bg-pink-100 hover:border-pink-300 transition-all font-bold text-xs uppercase tracking-wider flex items-center gap-2"
                    >
                      <Instagram className="h-4 w-4" /> Instagram
                    </a>
                  </div>
                </div>
              </div>

              <div className="relative min-h-65 lg:min-h-full bg-linear-to-br from-[#0081ff] to-blue-800 flex items-center justify-center p-10">
                <div className="absolute inset-0 opacity-15 bg-[radial-gradient(circle_at_top_right,white_0%,transparent_45%)]" />
                <div className="relative text-center text-white space-y-3">
                  <div className="mx-auto size-20 rounded-3xl bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center">
                    <Youtube className="h-10 w-10" />
                  </div>
                  <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-100">Chorale La Voix Des Anges</p>
                  <p className="text-sm font-semibold text-white/90">Music . Discipline . Love . Excellence</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Public News & Announcements Section */}
      <section className="py-16 md:py-20 bg-white border-t border-slate-100">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 md:text-3xl tracking-tight">Latest Updates</h2>
              <p className="text-slate-500 font-medium">What's happening in our community</p>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-slate-200" />
            </div>
          ) : announcements.length > 0 ? (
            <div className="grid gap-8 md:grid-cols-3">
              {announcements.map((item) => (
                <Link 
                  key={item.id} 
                  to="/news/$id" 
                  params={{ id: item.id }} 
                  className="group flex flex-col hover:-translate-y-1 transition-transform duration-300"
                >
                  <div className="relative aspect-video w-full rounded-2xl overflow-hidden mb-5 bg-slate-100 border border-slate-100">
                    {item.image_url ? (
                      <img src={item.image_url} alt={`Featured image for ${item.title}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-200">
                        <Music className="h-12 w-12" />
                      </div>
                    )}
                    {item.is_pinned && (
                      <div className="absolute top-3 left-3 bg-white/90 backdrop-blur px-2 py-1 rounded-lg shadow-sm flex items-center gap-1.5">
                        <Pin className="h-3 w-3 text-amber-500 fill-amber-500" />
                        <span className="text-[9px] font-bold uppercase text-slate-700 tracking-tighter">Featured</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2 mb-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <span className="text-primary">{item.type}</span>
                    <span className="text-slate-200">•</span>
                    {/* [UPDATE] Displaying the provided event_date or fallback to created_at */}
                    <span>
                      {new Date(item.event_date || item.created_at).toLocaleDateString('en-GB', { 
                        day: 'numeric', 
                        month: 'short' 
                      })}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-primary transition-colors leading-snug mb-3">
                    {item.title}
                  </h3>
                  
                  {/* Applied text-justify here */}
                  <p className="text-sm text-slate-500 line-clamp-3 leading-relaxed mb-4 text-justify">
                    {item.content}
                  </p>

                  <div className="mt-auto flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest">
                    Read Full Story <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-100">
              <Megaphone className="h-8 w-8 text-slate-200 mx-auto mb-3" />
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No active announcements</p>
            </div>
          )}
        </div>
      </section>

      {/* 5. Upcoming Events - Card Based Design (Synced with Events Page) */}
      <section className="border-t border-slate-200 bg-slate-50 py-16 md:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="text-2xl font-semibold text-slate-900 md:text-3xl">
              Upcoming Performances
            </h2>
            <p className="mt-2 text-slate-500">Discover our concert schedule</p>
          </div>

          {events.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border-2 border-dashed border-slate-100">
              <CalendarDays className="h-12 w-12 text-slate-200 mx-auto mb-4" />
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No upcoming events</p>
            </div>
          ) : (
            <div className="relative">
              {/* Centered Event Card Carousel */}
              <div className="flex justify-center">
                {events.map((event, index) => (
                  <div
                    key={event.id}
                    className={`transition-all duration-1000 ease-[cubic-bezier(0.34,1.56,0.64,1)] w-full max-w-2xl ${
                      index === currentEventIndex 
                        ? 'opacity-100 scale-100 translate-x-0' 
                        : 'opacity-0 scale-90 translate-x-8 absolute pointer-events-none'
                    }`}
                  >
                    <Card className="group border-none shadow-2xl bg-white overflow-hidden hover:shadow-2xl hover:shadow-primary/10 transition-shadow duration-500">
                      <div className="flex flex-col md:flex-row">
                        {/* Date Block */}
                        <div className="md:w-40 bg-linear-to-br from-slate-50 to-slate-100 p-6 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-slate-100 group-hover:bg-linear-to-br group-hover:from-primary group-hover:to-primary/80 group-hover:text-white transition-all duration-500">
                          <span className="text-[10px] font-black uppercase tracking-widest opacity-60 group-hover:opacity-90 transition-opacity">
                            {new Date(event.date).toLocaleDateString('en-GB', { month: 'short' })}
                          </span>
                          <span className="text-4xl font-black drop-shadow-sm">
                            {new Date(event.date).toLocaleDateString('en-GB', { day: '2-digit' })}
                          </span>
                          <span className="text-xs font-bold opacity-60 group-hover:opacity-90 transition-opacity">
                            {new Date(event.date).getFullYear()}
                          </span>
                        </div>

                        <div className="flex-1 p-8 space-y-4">
                          <div className="animate-fadeIn">
                            <span className="inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-linear-to-r from-primary to-primary/80 text-white shadow-lg shadow-primary/25">
                              {event.type || 'Event'}
                            </span>
                          </div>
                          
                          <h3 className="text-2xl md:text-3xl font-black text-slate-900 group-hover:text-primary group-hover:scale-[1.02] transition-all duration-300 leading-tight">
                            {event.title}
                          </h3>

                          <div className="grid gap-2 text-sm font-bold text-slate-500">
                            {event.time && (
                              <div className="flex items-center gap-2">
                                <Clock className="size-4 text-slate-300" />
                                {event.time}
                              </div>
                            )}
                            {event.location && (
                              <div className="flex items-center gap-2">
                                <MapPin className="size-4 text-slate-300" />
                                {event.location}
                              </div>
                            )}
                          </div>

                          <p className="text-sm text-slate-400 leading-relaxed line-clamp-2">
                            {event.description || 'A special performance by our choir'}
                          </p>
                        </div>
                      </div>
                    </Card>
                  </div>
                ))}
              </div>

              {/* Navigation Controls */}
              {events.length > 1 && (
                <div className="mt-12 flex items-center justify-center gap-4">
                  <button
                    onClick={goToPrevEvent}
                    className="p-3 rounded-full bg-white border-2 border-slate-200 hover:border-primary hover:text-primary transition-all duration-300 shadow-sm hover:shadow-md"
                    aria-label="Previous event"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>

                  {/* Dot Indicators */}
                  <div className="flex gap-2">
                    {events.slice(0, 6).map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentEventIndex(index)}
                        className={`h-2.5 rounded-full transition-all duration-300 ${
                          index === currentEventIndex
                            ? 'bg-primary w-8'
                            : 'bg-slate-300 w-2.5 hover:bg-slate-400'
                        }`}
                        aria-label={`Go to event ${index + 1}`}
                      />
                    ))}
                  </div>

                  <button
                    onClick={goToNextEvent}
                    className="p-3 rounded-full bg-white border-2 border-slate-200 hover:border-primary hover:text-primary transition-all duration-300 shadow-sm hover:shadow-md"
                    aria-label="Next event"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* View All Events Button */}
          {events.length > 0 && (
            <div className="mt-10 text-center">
              <Button asChild size="lg" className="rounded-xl">
                <Link to="/events">View All Events</Link>
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* 6. Choir Identity Section */}
      <section className="border-t border-slate-100 bg-white py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="rounded-[2.5rem] border border-slate-100 bg-linear-to-br from-white to-blue-50/40 p-8 md:p-12 shadow-xl shadow-slate-200/30">
            <div className="grid gap-10 lg:grid-cols-3 items-start">
              <div className="lg:col-span-2 space-y-5">
                <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#0081ff]">Who We Are</p>
                <h2 className="text-2xl md:text-4xl font-black text-slate-900 leading-tight tracking-tight">
                  We are a faith-rooted student choir committed to musical discipline, spiritual integrity, and service through sacred and choral music.
                </h2>
                <p className="text-slate-600 text-base md:text-lg leading-relaxed max-w-3xl font-medium">
                  We unite voices, cultivate character, and build excellence through worship and rigorous musical growth.
                </p>
                <blockquote className="text-lg md:text-2xl font-black text-slate-800 leading-snug tracking-tight pt-2">
                  "One voice in faith. One standard of excellence."
                </blockquote>
              </div>

              <div className="space-y-3">
                <div className="rounded-2xl border border-blue-100 bg-white p-4">
                  <p className="text-[10px] font-black uppercase tracking-widest text-[#0081ff]">Musical Discipline</p>
                  <p className="text-sm text-slate-600 font-medium mt-1">Building excellence through music theory, vocal training, and consistent rehearsal.</p>
                </div>
                <div className="rounded-2xl border border-blue-100 bg-white p-4">
                  <p className="text-[10px] font-black uppercase tracking-widest text-[#0081ff]">Spiritual Integrity</p>
                  <p className="text-sm text-slate-600 font-medium mt-1">Singing with purpose, humility, and devotion.</p>
                </div>
                <div className="rounded-2xl border border-blue-100 bg-white p-4">
                  <p className="text-[10px] font-black uppercase tracking-widest text-[#0081ff]">Student Talent</p>
                  <p className="text-sm text-slate-600 font-medium mt-1">Nurturing young talent into confident and responsible leaders.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

function FeatureCard({ icon: Icon, title, description, to }: any) {
  return (
    <Link to={to} className="block group h-full">
      <Card className="h-full border-slate-200 group-hover:border-primary/20 group-hover:shadow-lg group-hover:shadow-primary/5 transition-all duration-300 rounded-2xl">
        <CardHeader className="pb-3">
          <div className="flex size-10 items-center justify-center rounded-xl border border-slate-100 bg-white text-slate-700 group-hover:bg-primary group-hover:text-white transition-colors">
            <Icon className="h-5 w-5" />
          </div>
          <CardTitle className="mt-4 text-lg font-bold tracking-tight">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <CardDescription className="text-sm leading-relaxed text-slate-500 font-medium">
            {description}
          </CardDescription>
        </CardContent>
      </Card>
    </Link>
  )
}