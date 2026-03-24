import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { 
  Calendar, MapPin, Clock, Music, 
  Info, Users, Sparkles, Loader2
} from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardTitle } from "@/components/ui/card"

export const Route = createFileRoute('/events')({
  component: EventsPage,
})

// Configuration for event visuals
import { EVENT_CONFIG } from './events/-eventConfig';

function EventsPage() {
  const [events, setEvents] = useState<any[]>([])
  const [rehearsals, setRehearsals] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchSchedule() {
      setLoading(true)
      const { data: evs } = await supabase.from('events').select('*').order('date', { ascending: true })
      const { data: rehs } = await supabase.from('rehearsals').select('*').order('day')
      setEvents(evs || [])
      setRehearsals(rehs || [])
      setLoading(false)
    }
    fetchSchedule()
  }, [])

  // Function to generate Google Calendar Link
  const handleAddToCalendar = (event: any) => {
    const title = encodeURIComponent(event.title)
    const location = encodeURIComponent(event.location)
    const details = encodeURIComponent(event.description || '')
    
    // Format: YYYYMMDDTHHmmSSZ
    const dateStr = event.date.replace(/-/g, '')
    const timeStr = event.time.replace(/:/g, '') || '000000'
    const googleUrl = `https://www.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dateStr}T${timeStr}00/${dateStr}T${timeStr}00&details=${details}&location=${location}`
    
    window.open(googleUrl, '_blank')
  }

  if (loading) return <div className="py-40 text-center"><Loader2 className="animate-spin mx-auto text-primary opacity-20" size={40} /></div>

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 animate-in fade-in duration-700">
      <div className="max-w-3xl mb-16">
        <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-4">Engagements & Schedule</h1>
        <p className="text-lg text-slate-500 font-medium">
          Follow the journey of Chorale La Voix Des Anges through our liturgical services and community performances.
        </p>
      </div>

      <div className="grid gap-16 lg:grid-cols-3">
        {/* Main Events List */}
        <div className="lg:col-span-2 space-y-10">
          <h2 className="text-xs font-black uppercase tracking-[0.3em] text-slate-400 flex items-center gap-3">
            Upcoming Performances
          </h2>
          
          <div className="grid gap-8">
            {events.length > 0 ? events.map((event) => {
              const config = EVENT_CONFIG[event.type] || EVENT_CONFIG.Meeting

              return (
                <Card key={event.id} className="group border-none shadow-none bg-white overflow-hidden">
                  <div className="flex flex-col md:flex-row gap-6">
                    {/* Date Block */}
                    <div className="md:w-32 h-32 bg-slate-50 rounded-3xl flex flex-col items-center justify-center border border-slate-100 group-hover:bg-primary group-hover:text-white transition-all duration-500">
                      <span className="text-[10px] font-black uppercase tracking-widest opacity-60">
                        {new Date(event.date).toLocaleDateString('en-GB', { month: 'short' })}
                      </span>
                      <span className="text-3xl font-black">
                        {new Date(event.date).toLocaleDateString('en-GB', { day: '2-digit' })}
                      </span>
                    </div>

                    <div className="flex-1 space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <Badge className={`border px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-tighter shadow-none ${config.color}`}>
                            {event.type}
                          </Badge>
                          <CardTitle className="text-2xl font-black text-slate-900 group-hover:text-primary transition-colors">
                            {event.title}
                          </CardTitle>
                        </div>
                        {event.status === 'New' && (
                          <div className="p-2 bg-amber-50 rounded-full">
                            <Sparkles className="size-4 text-amber-500 animate-pulse" />
                          </div>
                        )}
                      </div>

                      <div className="grid gap-3 text-sm font-bold text-slate-500 sm:grid-cols-2">
                        <div className="flex items-center gap-2">
                          <Clock className="size-4 text-slate-300" />
                          {event.time}
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="size-4 text-slate-300" />
                          {event.location}
                        </div>
                      </div>

                      <p className="text-sm text-slate-400 leading-relaxed font-medium">
                        {event.description}
                      </p>

                      <div className="pt-2">
                        <Button 
                          onClick={() => handleAddToCalendar(event)}
                          variant="secondary" 
                          className="rounded-xl text-[10px] font-black uppercase tracking-widest gap-2 bg-slate-50 hover:bg-slate-100 text-slate-600 border-none px-5"
                        >
                          <Calendar className="size-3.5" /> Add to Calendar
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              )
            }) : (
              <div className="py-20 text-center border-4 border-dashed border-slate-50 rounded-[3rem]">
                <Music className="size-12 text-slate-100 mx-auto mb-4" />
                <p className="text-slate-300 font-bold uppercase tracking-widest text-xs">The stage is currently quiet</p>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar: Rehearsal Schedule */}
        <div className="space-y-8">
          <section className="rounded-[2.5rem] bg-slate-900 p-10 text-white shadow-2xl relative overflow-hidden">
            {/* Background Music Note Decor */}
            <Music className="absolute -bottom-10 -right-10 size-40 text-white/5 rotate-12" />
            
            <h2 className="text-lg font-black text-white flex items-center gap-3 mb-10">
              <div className="size-8 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
                 <Users className="size-4" />
              </div>
              Rehearsal
            </h2>
            
            <div className="space-y-8 relative z-10">
              {rehearsals.map((item) => (
                <div key={item.id} className="group border-l-2 border-slate-800 pl-6 hover:border-primary transition-colors">
                  <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">{item.day}s</span>
                  <div className="mt-2 space-y-1">
                    <p className="text-sm font-bold flex items-center gap-2">
                      <Clock className="size-3 text-slate-500" /> {item.time}
                    </p>
                    <p className="text-xs text-slate-400 flex items-center gap-2 font-medium">
                      <MapPin className="size-3 text-slate-600" /> {item.location}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-12 p-5 bg-white/5 rounded-2xl border border-white/10 flex items-start gap-3">
              <Info className="size-4 text-primary shrink-0 mt-0.5" />
              <p className="text-[10px] text-slate-400 font-bold uppercase leading-relaxed tracking-tight">
                Mandatory for all active members. Arrival 15 mins before for tuning.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}