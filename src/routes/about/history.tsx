import { createFileRoute, Link } from '@tanstack/react-router'
import { 
  Calendar, Music, MapPin, Sparkles, 
  GraduationCap, History as HistoryIcon, ArrowLeft 
} from 'lucide-react'

export const Route = createFileRoute('/about/history')({
  component: HistoryPage,
})

const timelineEvents = [
  {
    year: "2015",
    title: "The First Notes",
    description: "A small group of Catholic students at the then-IPRC Huye began gathering for evening prayers and hymns, forming the foundation of what would become La Voix Des Anges.",
    icon: Sparkles,
    color: "text-amber-500",
    bg: "bg-amber-50"
  },
  {
    year: "2018",
    title: "Official Commission",
    description: "The choir was officially recognized as the primary liturgical choir for the campus chapel, beginning our tradition of leading Sunday Mass with 4-part harmony.",
    icon: MapPin,
    color: "text-blue-500",
    bg: "bg-blue-50"
  },
  {
    year: "2022",
    title: "Musical Excellence",
    description: "We introduced formal music theory and solfège training for all members, raising the standard of our SATB performances and expanding our classical repertoire.",
    icon: Music,
    color: "text-[#0081ff]",
    bg: "bg-blue-50/50"
  },
  {
    year: "2025",
    title: "RP Huye Transition",
    description: "As the institution transitioned to RP Huye College, the choir embraced a new era of growth, modernizing our digital presence and strengthening our parish community ties.",
    icon: GraduationCap,
    color: "text-indigo-500",
    bg: "bg-indigo-50"
  },
  {
    year: "2027",
    title: "Angelic Symphony",
    description: "Looking forward to our grandest performance yet at the UR Huye Auditorium, uniting voices from across the entire Huye community.",
    icon: Calendar,
    color: "text-emerald-500",
    bg: "bg-emerald-50"
  }
]

function HistoryPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-24 animate-in fade-in duration-1000">
      
      {/* Back Navigation */}
      <Link 
        to="/about" 
        className="inline-flex items-center gap-2 text-[10px] font-black text-slate-400 hover:text-[#0081ff] transition-all uppercase tracking-[0.3em] mb-16 group"
      >
        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
        Back to Overview
      </Link>

      {/* Editorial Header */}
      <div className="mb-32 space-y-6">
        <div className="flex items-center gap-3 text-[#0081ff]">
          <HistoryIcon className="h-5 w-5" />
          <span className="text-[10px] font-black uppercase tracking-[0.4em]">Our Legacy</span>
        </div>
        <h1 className="text-6xl md:text-7xl font-black tracking-tighter text-slate-900 leading-[0.9]">
          From Humble Beginnings <br /> 
          to <span className="text-[#0081ff] italic">Divine Harmony</span>
        </h1>
        <p className="mt-8 text-xl text-slate-500 max-w-2xl font-medium leading-relaxed">
          Over a decade of praise. Explore the milestones that defined the voice of <span className="text-slate-900">Chorale La Voix Des Anges</span>.
        </p>
      </div>

      {/* Vertical Timeline System */}
      <div className="relative space-y-24 before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-[2px] before:bg-gradient-to-b before:from-transparent before:via-slate-100 before:to-transparent">
        
        {timelineEvents.map((event, _index) => (
          <div key={event.year} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
            
            {/* Timeline Central Dot */}
            <div className={`flex items-center justify-center size-12 rounded-2xl border-4 border-white shadow-xl shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 ${event.bg} ${event.color} transition-all duration-500 group-hover:scale-125 group-hover:rotate-12 z-10`}>
              <event.icon className="h-5 w-5" />
            </div>

            {/* Event Content Card */}
            <div className="w-[calc(100%-4rem)] md:w-[42%] p-10 rounded-[2.5rem] border border-slate-50 bg-white shadow-sm hover:shadow-2xl hover:border-blue-50 transition-all duration-700">
              <div className="flex items-center justify-between mb-4">
                <span className="font-black text-xs text-[#0081ff] uppercase tracking-widest">{event.year}</span>
                <div className="size-2 rounded-full bg-slate-100 group-hover:bg-[#0081ff] transition-colors" />
              </div>
              <h3 className="text-2xl font-black text-slate-900 mb-3 tracking-tight">{event.title}</h3>
              <p className="text-slate-400 text-sm font-medium leading-relaxed">
                {event.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Footer Quote */}
      <div className="mt-32 text-center py-16 border-t border-slate-50">
        <p className="text-slate-300 font-bold uppercase text-[10px] tracking-[0.5em]">
          "Each year is a new verse in our song of praise"
        </p>
      </div>
    </div>
  )
}