import { createFileRoute, Link } from '@tanstack/react-router'
import { Target, Eye, Heart, Music, Sparkles, Quote, ArrowLeft } from 'lucide-react'

export const Route = createFileRoute('/about/mission')({
  component: MissionVisionPage,
})

function MissionVisionPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-24 animate-in fade-in duration-1000">
      
      {/* Back Navigation */}
      <Link 
        to="/about" 
        className="inline-flex items-center gap-2 text-[10px] font-black text-slate-400 hover:text-[#0081ff] transition-all uppercase tracking-[0.3em] mb-16 group"
      >
        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
        Back to Overview
      </Link>

      {/* Header Section */}
      <div className="mb-24 space-y-6">
        <div className="flex items-center gap-3 text-[#0081ff]">
          <Target className="h-5 w-5" />
          <span className="text-[10px] font-black uppercase tracking-[0.4em]">Our Purpose</span>
        </div>
        <h1 className="text-6xl md:text-7xl font-black tracking-tighter text-slate-900 leading-none">
          Mission & <span className="text-[#0081ff]">Vision</span>
        </h1>
        <p className="mt-8 text-xl text-slate-500 max-w-2xl font-medium leading-relaxed">
          Our purpose goes beyond the music; it is a sacred commitment to liturgical excellence and spiritual fellowship at <span className="text-slate-900">RP Huye College</span>.
        </p>
      </div>

      <div className="grid gap-16 lg:grid-cols-2 items-start">
        {/* Mission Section */}
        <div className="p-12 rounded-[3rem] bg-white border border-slate-50 shadow-sm hover:shadow-2xl hover:border-blue-50 transition-all duration-700 space-y-8">
          <div className="inline-flex size-16 items-center justify-center rounded-[1.5rem] bg-blue-50 text-[#0081ff]">
            <Target className="h-8 w-8" />
          </div>
          <div className="space-y-4">
            <h2 className="text-4xl font-black text-slate-900 tracking-tight">Our Mission</h2>
            <p className="text-lg text-slate-500 font-medium leading-relaxed">
              To enhance the beauty of the Catholic liturgy through high-quality sacred music, fostering a deep sense of prayer and reflection within our community and beyond.
            </p>
          </div>
          <ul className="space-y-5">
            <li className="flex items-start gap-4">
              <div className="mt-2 size-1.5 shrink-0 rounded-full bg-[#0081ff]" />
              <p className="text-sm font-bold text-slate-400 uppercase tracking-wide">Leading SATB congregational participation</p>
            </li>
            <li className="flex items-start gap-4">
              <div className="mt-2 size-1.5 shrink-0 rounded-full bg-[#0081ff]" />
              <p className="text-sm font-bold text-slate-400 uppercase tracking-wide">Preserving traditional and contemporary sacred works</p>
            </li>
          </ul>
        </div>

        {/* Vision Section */}
        <div className="p-12 rounded-[3rem] bg-slate-50/50 border border-slate-100 hover:shadow-2xl hover:bg-white hover:border-blue-50 transition-all duration-700 space-y-8">
          <div className="inline-flex size-16 items-center justify-center rounded-[1.5rem] bg-amber-50 text-amber-600">
            <Eye className="h-8 w-8" />
          </div>
          <div className="space-y-4">
            <h2 className="text-4xl font-black text-slate-900 tracking-tight">Our Vision</h2>
            <p className="text-lg text-slate-500 font-medium leading-relaxed">
              To become a premier center of choral excellence in Rwanda, recognized for musical discipline, spiritual integrity, and nurturing student talent.
            </p>
          </div>
          <ul className="space-y-5">
            <li className="flex items-start gap-4">
              <div className="mt-2 size-1.5 shrink-0 rounded-full bg-amber-500" />
              <p className="text-sm font-bold text-slate-400 uppercase tracking-wide">A reference point for music theory and vocal training</p>
            </li>
            <li className="flex items-start gap-4">
              <div className="mt-2 size-1.5 shrink-0 rounded-full bg-amber-500" />
              <p className="text-sm font-bold text-slate-400 uppercase tracking-wide">Uniting voices into a single symphony of faith</p>
            </li>
          </ul>
        </div>
      </div>

      {/* Core Values Quote Card */}
      <div className="mt-32 relative group">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
           <div className="bg-[#0081ff] p-4 rounded-2xl shadow-xl shadow-blue-100 group-hover:scale-110 transition-transform duration-500">
              <Quote className="h-8 w-8 text-white fill-white" />
           </div>
        </div>
        
        <div className="bg-slate-900 rounded-[3.5rem] p-16 text-center relative overflow-hidden">
          {/* Subtle Blue Glow */}
          <div className="absolute top-0 right-0 size-96 bg-[#0081ff]/10 blur-[120px] rounded-full -mr-20 -mt-20" />
          
          <div className="relative z-10 space-y-10">
            <h3 className="text-4xl md:text-5xl font-black text-white tracking-tighter italic leading-none max-w-3xl mx-auto">
              "He who sings, prays twice."
            </h3>
            
            <div className="flex flex-wrap justify-center gap-12 pt-8 border-t border-white/5">
                <ValueItem icon={Music} label="Discipline" />
                <ValueItem icon={Heart} label="Love" />
                <ValueItem icon={Sparkles} label="Excellence" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function ValueItem({ icon: Icon, label }: { icon: any, label: string }) {
  return (
    <div className="flex items-center gap-3 group/item">
       <div className="size-8 rounded-xl bg-white/5 flex items-center justify-center border border-white/5 group-hover/item:bg-[#0081ff]/20 transition-colors">
          <Icon className="h-4 w-4 text-[#0081ff]" />
       </div>
       <span className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-400 group-hover/item:text-white transition-colors">{label}</span>
    </div>
  )
}