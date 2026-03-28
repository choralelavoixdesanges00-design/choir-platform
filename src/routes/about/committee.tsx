import { useState, useEffect } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router' // Added Link
import { supabase } from '@/lib/supabase' 
import { Mail, ShieldCheck, Award, Loader2, Music2, User, ArrowLeft } from 'lucide-react' // Added ArrowLeft

export const Route = createFileRoute('/about/committee')({
  component: CommitteePage,
})

function CommitteePage() {
  const [leaders, setLeaders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchCommittee() {
      setLoading(true)
      try {
        const { data, error } = await supabase
          .from('members')
          .select('*')
          .eq('is_committee', true)
          .order('rank', { ascending: true })

        if (error) throw error
        setLeaders(data || [])
      } catch (err) {
        console.error("Database sync error:", err)
      } finally {
        setLoading(false)
      }
    }
    fetchCommittee()
  }, [])

  const topLeaders = leaders.filter(l => (l.rank || 99) <= 2)
  const otherLeaders = leaders.filter(l => (l.rank || 99) > 2)

  return (
    <div className="mx-auto max-w-7xl px-6 py-24 animate-in fade-in duration-1000">
      
      {/* --- BACK BUTTON --- */}
      <Link 
        to="/about" 
        className="inline-flex items-center gap-2 text-[10px] font-black text-slate-400 hover:text-[#0081ff] transition-all uppercase tracking-[0.3em] mb-12 group"
      >
        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
        Back to Overview
      </Link>

      {/* Header Section */}
      <div className="text-center mb-24 space-y-6">
        <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-blue-50 border border-blue-100 shadow-sm">
          <ShieldCheck className="h-4 w-4 text-[#0081ff]" />
          <span className="text-[10px] font-black text-[#0081ff] uppercase tracking-[0.3em]">Governance & Leadership</span>
        </div>
        <h1 className="text-6xl md:text-7xl font-black tracking-tighter text-slate-900 leading-none">Executive Committee</h1>
        <p className="mt-6 text-lg text-slate-500 max-w-2xl mx-auto font-medium leading-relaxed">
          The elected leaders dedicated to the spiritual and musical excellence of <span className="text-slate-900">Chorale La Voix Des Anges</span>.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32">
          <Loader2 className="h-12 w-12 animate-spin text-[#0081ff]/20" />
          <p className="mt-4 text-[10px] font-black text-slate-300 uppercase tracking-widest">Syncing Archives...</p>
        </div>
      ) : (
        <div className="space-y-12">
          <div className="grid gap-10 md:grid-cols-2">
            {topLeaders.map((leader) => (
              <LeaderCard key={leader.id} leader={leader} featured />
            ))}
          </div>
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {otherLeaders.map((leader) => (
              <LeaderCard key={leader.id} leader={leader} />
            ))}
          </div>
        </div>
      )}

      {/* Mandate Footer Card */}
      <div className="mt-32 p-12 rounded-[3.5rem] bg-slate-900 text-white relative overflow-hidden group">
        <div className="absolute top-0 right-0 size-96 bg-[#0081ff]/20 blur-[120px] rounded-full -mr-20 -mt-20" />
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="flex items-center gap-8">
            <div className="size-20 rounded-[2rem] bg-white/10 flex items-center justify-center border border-white/10 backdrop-blur-md">
              <Award className="h-10 w-10 text-[#0081ff]" />
            </div>
            <div>
              <h3 className="text-3xl font-black tracking-tight mb-2">Serving the Liturgy</h3>
              <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.3em]">Technical & Spiritual Mandate 2025 – 2027</p>
            </div>
          </div>
          <div className="px-8 py-3 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md font-black text-[11px] uppercase tracking-[0.2em] text-blue-400">
            "Unity through Sacred Song"
          </div>
        </div>
      </div>
    </div>
  )
}

function LeaderCard({ leader, featured = false }: { leader: any, featured?: boolean }) {
  const fullName = `${leader.first_name || ''} ${leader.last_name || ''}`
  const email = (leader.email || '').trim()
  const gmailComposeUrl = email
    ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`
    : ''

  return (
    <div className={`group overflow-hidden border border-slate-100 hover:border-blue-200 hover:shadow-3xl transition-all duration-700 rounded-[3rem] ${featured ? 'bg-white' : 'bg-slate-50/50'}`}>
      <div className={`flex flex-col ${featured ? 'md:flex-row' : ''}`}>
        <div className={`${featured ? 'md:w-[45%]' : 'w-full'} aspect-[4/5] bg-slate-100 relative overflow-hidden`}>
          {leader.image_url ? (
            <img src={leader.image_url} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" alt={fullName} />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 bg-slate-50">
              <User className="h-16 w-16 mb-2 opacity-10" />
              <span className="text-[9px] font-black uppercase tracking-widest opacity-20">No Image</span>
            </div>
          )}
          <div className="absolute bottom-6 left-6">
            <div className="bg-white/95 backdrop-blur-md px-5 py-2 rounded-2xl shadow-xl flex items-center gap-3 border border-white">
              <Music2 className="h-3.5 w-3.5 text-[#0081ff]" />
              <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">{leader.voice_part || 'SATB'}</span>
            </div>
          </div>
        </div>

        <div className="p-12 flex flex-col justify-center flex-1 space-y-6">
          <div className="inline-block px-4 py-1.5 rounded-xl bg-blue-50 text-[#0081ff] font-black text-[10px] uppercase tracking-widest self-start">
            {leader.role || 'Committee Member'}
          </div>
          <h3 className={`${featured ? 'text-4xl' : 'text-2xl'} font-black text-slate-900 tracking-tighter leading-none`}>{fullName}</h3>
          <p className="text-sm text-slate-400 leading-relaxed font-medium">
            Dedicated voice, currently steering the mission of the choir as the {leader.role || 'Officer'}.
          </p>
          {email ? (
            <a
              href={gmailComposeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pt-8 border-t border-slate-100 flex items-center gap-5 text-slate-500 hover:text-[#0081ff] transition-all"
              title={`Compose email to ${fullName}`}
            >
              <div className="size-10 rounded-2xl bg-slate-50 flex items-center justify-center hover:bg-blue-50 transition-colors">
                <Mail className="h-5 w-5" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">Contact Office</span>
            </a>
          ) : (
            <div className="pt-8 border-t border-slate-100 flex items-center gap-5 text-slate-300">
              <div className="size-10 rounded-2xl bg-slate-50 flex items-center justify-center transition-colors">
                <Mail className="h-5 w-5" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">No Contact Email</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}