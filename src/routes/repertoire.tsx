import { useState, useEffect } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { supabase } from '@/lib/supabase'
import { Search, Music, Download, Eye, FileText, Loader2, Music2, Filter } from 'lucide-react'
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

export const Route = createFileRoute('/repertoire')({
  component: RepertoirePage,
})

// Define our standard choir categories
const CATEGORIES = ['All', 'Classical', 'Hymn', 'Mass', 'Traditional']

function RepertoirePage() {
  const [songs, setSongs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [activeCategory, setActiveCategory] = useState("All")

  useEffect(() => {
    async function fetchPublicRepertoire() {
      setLoading(true)
      const { data, error } = await supabase
        .from('repertoire')
        .select('*')
        .order('title', { ascending: true })

      if (!error) setSongs(data || [])
      setLoading(false)
    }
    fetchPublicRepertoire()
  }, [])

  // Filter logic for both Search and Category Tabs
  const filteredSongs = songs.filter(song => {
    const matchesSearch = 
      song.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      song.composer.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesCategory = 
      activeCategory === "All" || song.category === activeCategory

    return matchesSearch && matchesCategory
  })

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 animate-in fade-in duration-700">
      
      {/* Header & Description */}
      <div className="mb-12">
        <div className="flex items-center gap-3 mb-4">
          <div className="size-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
            <Music className="h-6 w-6" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 font-sans">Music Repertoire</h1>
        </div>
        <p className="max-w-2xl text-slate-600 font-medium leading-relaxed">
          The digital archive for Chorale La Voix Des Anges. Access and download scores for rehearsals and liturgical celebrations at RP Huye.
        </p>
      </div>

      {/* Controls: Search + Category Tabs */}
      <div className="mb-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 p-1.5 bg-slate-100 rounded-2xl overflow-x-auto no-scrollbar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  activeCategory === cat 
                    ? 'bg-white text-primary shadow-sm' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input 
              placeholder="Search title or composer..." 
              className="pl-11 h-12 border-slate-200 focus:ring-primary rounded-2xl bg-white shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Repertoire Table */}
      <div className="rounded-[2.5rem] border border-slate-200 bg-white shadow-xl shadow-slate-200/40 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow className="hover:bg-transparent border-b border-slate-100">
              <TableHead className="w-[450px] font-bold text-slate-400 uppercase text-[10px] tracking-widest pl-10 py-6">Composition Details</TableHead>
              <TableHead className="font-bold text-slate-400 uppercase text-[10px] tracking-widest">Category</TableHead>
              <TableHead className="text-right font-bold text-slate-400 uppercase text-[10px] tracking-widest pr-10">Access Score</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={3} className="h-80 text-center">
                  <div className="flex flex-col items-center justify-center">
                    <Loader2 className="h-10 w-10 animate-spin text-primary/30 mb-4" />
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Opening Score Archive...</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredSongs.length > 0 ? (
              filteredSongs.map((song) => (
                <TableRow key={song.id} className="hover:bg-slate-50/50 transition-colors group border-b border-slate-50 last:border-0">
                  <TableCell className="font-medium pl-10 py-7">
                    <div className="flex items-center gap-5">
                      <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-slate-50 text-slate-400 group-hover:bg-primary group-hover:text-white transition-all duration-500 shadow-inner">
                        <Music2 className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="block text-slate-900 font-bold text-lg leading-tight mb-1">{song.title}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-tighter">By {song.composer}</span>
                          {song.pdf_url && <div className="size-1 rounded-full bg-slate-200" />}
                          {song.pdf_url && <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-tighter">PDF Available</span>}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="font-bold text-[9px] uppercase bg-slate-100 text-slate-500 border-none px-3 py-1 rounded-lg">
                      {song.category}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right pr-10">
                    <div className="flex justify-end gap-3">
                      
                      {/* VIEW BUTTON */}
                      {song.pdf_url && (
                        <Button 
                          variant="outline" 
                          size="icon" 
                          className="h-11 w-11 text-slate-400 hover:text-primary hover:border-primary/30 rounded-2xl border-slate-200 transition-all active:scale-95" 
                          asChild 
                        >
                          <a href={song.pdf_url} target="_blank" rel="noopener noreferrer">
                            <Eye className="h-5 w-5" />
                          </a>
                        </Button>
                      )}
                      
                      {/* DOWNLOAD BUTTON */}
                      {song.pdf_url && (
                        <Button 
                          className="h-11 gap-2 font-bold px-7 rounded-2xl shadow-lg shadow-primary/10 hover:shadow-primary/20 transition-all active:scale-95" 
                          asChild
                        >
                          {/* Force download using the ?download= query param for Supabase */}
                          <a href={`${song.pdf_url}?download=`} download={`${song.title}.pdf`}>
                            <Download className="h-4 w-4" />
                            Download
                          </a>
                        </Button>
                      )}
                      
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={3} className="h-80 text-center text-slate-500">
                  <div className="flex flex-col items-center gap-3 opacity-40">
                    <FileText className="h-12 w-12" />
                    <p className="text-sm font-bold uppercase tracking-widest">No scores match your search</p>
                    <Button variant="link" onClick={() => {setSearchTerm(""); setActiveCategory("All")}} className="text-primary font-bold uppercase text-[10px]">Clear all filters</Button>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Footer Support Info */}
      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex items-start gap-4 rounded-[2.5rem] bg-slate-900 p-8 text-white border border-slate-800 shadow-2xl shadow-slate-900/20">
          <div className="size-12 shrink-0 flex items-center justify-center rounded-2xl bg-white/10 text-white">
            <FileText className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg mb-1">Downloading Scores</h3>
            <p className="leading-relaxed font-medium text-slate-400 text-sm">
              Use the <strong>Download</strong> button to save files directly to your phone or computer. This is recommended for slow connections at campus.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-4 rounded-[2.5rem] bg-white p-8 text-slate-900 border border-slate-200 shadow-lg">
          <div className="size-12 shrink-0 flex items-center justify-center rounded-2xl bg-primary/5 text-primary">
            <Filter className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg mb-1">Help us grow</h3>
            <p className="leading-relaxed font-medium text-slate-500 text-sm">
              Missing a piece of music? Contact the <strong>Technical Commission</strong> or the Secretary to have new scores digitized and uploaded.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}