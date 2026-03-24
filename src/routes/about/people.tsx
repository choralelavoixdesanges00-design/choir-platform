import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { User, Loader2, ArrowLeft, ChevronDown, ChevronUp } from 'lucide-react'
import { z } from 'zod'

const peopleSearchSchema = z.object({
  role: z.string().optional().catch(''),
})

export const Route = createFileRoute('/about/people')({
  validateSearch: (search) => peopleSearchSchema.parse(search),
  component: PeopleGallery,
})

const roleTitles: Record<string, string> = {
  conductor: "Conductors",
  organist: "Organists & Pianists", // Added for consistency
  head: "Heads of Voice Groups",
  soloist: "Featured Soloists",
  composer: "Choir Composers",
  technical: "Technical Commission",
  member: "Choir Members",
}

function PeopleGallery() {
  const { role } = Route.useSearch()
  const [people, setPeople] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({})

  const pageTitle = roleTitles[(role as string) || ''] || 'People'

  useEffect(() => {
    async function fetchPublicMembers() {
      setLoading(true)
      const { data } = await supabase
        .from('members')
        .select('*')
        .eq('status', 'active')
        .order('first_name', { ascending: true })
      
      setPeople(data || [])
      setLoading(false)
    }
    fetchPublicMembers()
  }, [])

  // --- NECESSARY CHANGE: ARRAY-SAFE FILTER ---
  const filteredPeople = role 
    ? people.filter(person => {
        const groups = Array.isArray(person.member_group) 
          ? person.member_group 
          : [person.member_group || 'member'];
        return groups.some((g: string) => g.toLowerCase() === role.toLowerCase()) ||
               (role === 'member' && person.voice_part && person.voice_part !== '');
      })
    : people

  // Group members by voice part when showing choir members
  const groupedByVoice = role === 'member' ? {
    Soprano: filteredPeople.filter(person => person.voice_part === 'Soprano'),
    Alto: filteredPeople.filter(person => person.voice_part === 'Alto'),
    Tenor: filteredPeople.filter(person => person.voice_part === 'Tenor'),
    Bass: filteredPeople.filter(person => person.voice_part === 'Bass'),
  } : null

  const toggleSection = (voiceType: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [voiceType]: !prev[voiceType]
    }))
  }

  const INITIAL_DISPLAY_COUNT = 8 // Show 8 members initially per section

  return (
    <div className="mx-auto max-w-7xl px-6 py-24 animate-in fade-in duration-1000">
      
      <Link 
        to="/about" 
        className="inline-flex items-center gap-2 text-[10px] font-black text-slate-400 hover:text-[#0081ff] transition-all uppercase tracking-[0.3em] mb-12 group"
      >
        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
        Back to Overview
      </Link>

      <div className="mb-16 space-y-4">
        <h1 className="text-6xl font-black text-slate-900 tracking-tighter leading-none">
          {pageTitle}
        </h1>
        <p className="text-slate-400 font-medium uppercase text-[10px] tracking-[0.3em]">
          Chorale La Voix Des Anges • {role === 'member' && groupedByVoice ? Object.values(groupedByVoice).flat().length : filteredPeople.length} Members Listed
        </p>
      </div>

      {loading ? (
        <div className="py-24 flex justify-center">
          <Loader2 className="animate-spin text-[#0081ff] size-12" />
        </div>
      ) : role === 'member' && groupedByVoice ? (
        <div className="space-y-16">
          {Object.entries(groupedByVoice).map(([voiceType, members]) => {
            const isExpanded = expandedSections[voiceType] || false
            const displayMembers = isExpanded ? members : members.slice(0, INITIAL_DISPLAY_COUNT)
            const hasMore = members.length > INITIAL_DISPLAY_COUNT
            
            return members.length > 0 && (
              <div key={voiceType} className="space-y-8">
                <div className="border-b border-slate-200 pb-4">
                  <h2 className="text-3xl font-black text-slate-900 tracking-tight">
                    {voiceType}s
                  </h2>
                  <p className="text-slate-500 font-medium mt-1">
                    {members.length} {voiceType.toLowerCase()}{members.length === 1 ? '' : 's'}
                  </p>
                </div>
                <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
                  {displayMembers.map((person) => (
                    <div key={person.id} className="group flex flex-col items-center text-center">
                      <div className="aspect-[3/4] w-full rounded-[2.5rem] bg-slate-100 border border-slate-100 overflow-hidden relative shadow-sm group-hover:shadow-3xl transition-all duration-700">
                        {person.image_url ? (
                          <img 
                            src={person.image_url} 
                            alt={`${person.first_name} portrait`}
                            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                            onError={(e) => { e.currentTarget.style.display = 'none' }}
                          />
                        ) : null}

                        <div className="absolute inset-0 flex items-center justify-center text-slate-200">
                          <User className="h-24 w-24 opacity-10" />
                        </div>
                      </div>

                      <div className="mt-6 space-y-2">
                        <span className="text-[9px] font-black text-[#0081ff] bg-blue-50 px-3 py-1 rounded-lg uppercase tracking-widest">
                          {voiceType}
                        </span>
                        <h3 className="text-xl font-black text-slate-900 tracking-tight leading-none">
                          {person.first_name} {person.last_name}
                        </h3>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter italic">
                          {person.is_committee ? `${person.voice_part} • ${person.role || 'Committee'}` : 'Member'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                
                {hasMore && (
                  <div className="flex justify-center pt-8">
                    <button
                      onClick={() => toggleSection(voiceType)}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm uppercase tracking-widest rounded-xl transition-colors duration-200"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="h-4 w-4" />
                          Show Less
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-4 w-4" />
                          Show {members.length - INITIAL_DISPLAY_COUNT} More
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {filteredPeople.map((person) => (
            <div key={person.id} className="group flex flex-col items-center text-center">
              
              <div className="aspect-[3/4] w-full rounded-[2.5rem] bg-slate-100 border border-slate-100 overflow-hidden relative shadow-sm group-hover:shadow-3xl transition-all duration-700">
                {person.image_url ? (
                  <img 
                    src={person.image_url} 
                    alt={`${person.first_name} portrait`}
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                    onError={(e) => { e.currentTarget.style.display = 'none' }}
                  />
                ) : null}

                <div className="absolute inset-0 flex items-center justify-center text-slate-200">
                  <User className="h-24 w-24 opacity-10" />
                </div>
              </div>

              <div className="mt-6 space-y-2">
                {/* --- NECESSARY CHANGE: JOIN ARRAY GROUPS WITH DOTS --- */}
                <span className="text-[9px] font-black text-[#0081ff] bg-blue-50 px-3 py-1 rounded-lg uppercase tracking-widest">
                  {Array.isArray(person.member_group) 
                    ? person.member_group.join(' • ') 
                    : (person.member_group || 'Member')}
                </span>
                <h3 className="text-xl font-black text-slate-900 tracking-tight leading-none">
                  {person.first_name} {person.last_name}
                </h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter italic">
                  {person.voice_part && person.is_committee ? `${person.voice_part} • ${person.role || 'Committee'}` : (person.role || person.voice_part || 'Member')}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}