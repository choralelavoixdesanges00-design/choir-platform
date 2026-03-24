import { createFileRoute, Link } from '@tanstack/react-router'
import { 
  Music, Users, GraduationCap, ShieldCheck, 
  ChevronRight, Wand2, UserCheck, PenTool, Settings, Mic2, History, Target 
} from 'lucide-react'

export const Route = createFileRoute('/about/')({
  component: AboutIndexPage,
})

const choirCategories = [
  { name: 'Our History', icon: History, to: '/about/history', desc: 'Journey since foundation' },
  { name: 'Mission & Vision', icon: Target, to: '/about/mission', desc: 'Spiritual & musical goals' },
  { name: 'Executive Committee', icon: ShieldCheck, to: '/about/committee', desc: 'Leadership structure' },
  { name: 'Choir Members', icon: Users, to: '/about/people', search: { role: 'member' }, desc: 'The heart of our harmony' },
  { name: 'Main Organists', icon: Music, to: '/about/people', search: { role: 'organist' }, desc: 'Masters of the keys' },
  { name: 'Featured Soloists', icon: Mic2, to: '/about/people', search: { role: 'soloist' }, desc: 'Vocal excellence' },
  { name: 'Voice Leaders', icon: UserCheck, to: '/about/people', search: { role: 'head' }, desc: 'SATB section guides' },
  { name: 'Our Composers', icon: PenTool, to: '/about/people', search: { role: 'composer' }, desc: 'Original works' },
  { name: 'Musical Directors', icon: Wand2, to: '/about/people', search: { role: 'conductor' }, desc: 'Guiding the ensemble' },
  { name: 'Technical Commission', icon: Settings, to: '/about/people', search: { role: 'technical' }, desc: 'Sound & Logistics' },
]

function AboutIndexPage() {
  return (
    <div className="animate-in fade-in duration-1000">
      {/* Editorial Intro Section */}
      <section className="py-24 px-6 border-b border-slate-50">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-20 lg:grid-cols-2 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <span className="text-[#0081ff] font-black text-[10px] uppercase tracking-[0.4em]">Establishment</span>
                <h2 className="text-6xl font-black text-slate-900 tracking-tighter leading-none">
                  Rooted in Huye.
                </h2>
              </div>
              <div className="space-y-6 text-xl text-slate-500 font-medium leading-relaxed">
                <p>
                  Founded as a small ensemble of dedicated students, <strong className="text-slate-900">Chorale La Voix Des Anges</strong> has grown into a cornerstone of the <span className="text-slate-900">RP Huye College</span> community. 
                </p>
                <p>
                  Our primary mission is to enhance liturgical celebrations through the beauty of sacred music, focusing on the precision of 4-part harmony (SATB).
                </p>
              </div>
            </div>
            
            {/* Category Navigation Grid */}
            <div className="space-y-8">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Structure & People</p>
              <div className="grid gap-4 sm:grid-cols-2">
                {choirCategories.map((cat) => (
                  <Link 
                    key={cat.name}
                    to={cat.to as any}
                    search={cat.search as any} 
                    className="group p-8 rounded-4xl border border-slate-100 bg-white hover:border-[#0081ff] hover:shadow-2xl hover:shadow-blue-50 transition-all duration-500 flex flex-col justify-between h-48"
                  >
                    <div className="flex items-start justify-between">
                      <div className="size-12 rounded-2xl bg-slate-50 flex items-center justify-center group-hover:bg-blue-50 transition-colors">
                        <cat.icon className="size-5 text-slate-400 group-hover:text-[#0081ff] transition-colors" />
                      </div>
                      <ChevronRight className="size-4 text-slate-200 group-hover:text-[#0081ff] group-hover:translate-x-1 transition-all" />
                    </div>
                    <div>
                      <h3 className="font-black text-slate-900 text-sm uppercase tracking-tight mb-1">{cat.name}</h3>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none">{cat.desc}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pillars Section - Dark Mode Accent */}
      <section className="bg-slate-900 py-32 text-white overflow-hidden relative">
        {/* Subtle Background Accent */}
        <div className="absolute top-0 right-0 size-96 bg-[#0081ff]/10 blur-[120px] rounded-full" />
        
        <div className="mx-auto max-w-7xl px-6 relative z-10">
          <div className="mb-20 text-center space-y-4">
             <span className="text-[#0081ff] font-black text-[10px] uppercase tracking-[0.4em]">Core Values</span>
             <h2 className="text-5xl font-black tracking-tighter">The Pillars of Harmony</h2>
          </div>
          
          <div className="grid gap-8 md:grid-cols-3">
             <PillarCard 
                icon={ShieldCheck} 
                title="Liturgical Excellence" 
                description="Upholding the sanctity of the Catholic Liturgy through rigorous musical preparation and spiritual discipline." 
             />
             <PillarCard 
                icon={GraduationCap} 
                title="Musical Education" 
                description="Empowering members with Solfège, audiation skills, and vocal techniques to master the art of choral performance." 
             />
             <PillarCard 
                icon={Users} 
                title="Social Fraternity" 
                description="Creating a family bond among RP Huye students that extends far beyond the rehearsal hall." 
             />
          </div>
        </div>
      </section>
    </div>
  )
}

import { LucideIcon } from 'lucide-react'

// eslint-disable-next-line react-refresh/only-export-components
function PillarCard({ icon: Icon, title, description }: { icon: LucideIcon, title: string, description: string }) {
  return (
    <div className="p-12 rounded-[3rem] border border-white/5 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-all duration-500 group">
      <div className="size-16 rounded-3xl bg-[#0081ff]/20 flex items-center justify-center mb-10 group-hover:scale-110 transition-transform">
        <Icon className="h-7 w-7 text-[#0081ff]" />
      </div>
      <h3 className="text-2xl font-black mb-4 tracking-tight">{title}</h3>
      <p className="text-slate-400 font-medium leading-relaxed">{description}</p>
    </div>
  )
}
