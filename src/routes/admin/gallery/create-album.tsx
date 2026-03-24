import { useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { supabase } from '@/lib/supabase'
import { 
  ArrowLeft, Check, Loader2, FolderPlus, 
  Calendar, Tag, Music 
} from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { toast } from "sonner"

export const Route = createFileRoute('/admin/gallery/create-album')({
  component: CreateAlbumPage,
})

const categories = ['Performances', 'Rehearsals', 'Liturgy', 'Community']

function CreateAlbumPage() {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Performances')
  const [eventDate, setEventDate] = useState(new Date().toISOString().split('T')[0])
  const [loading, setLoading] = useState(false)

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!title.trim()) {
      return toast.error("Please provide an album title")
    }

    setLoading(true)
    try {
      const { data: _data, error } = await supabase
        .from('albums')
        .insert([{
          title: title.trim(),
          category,
          event_date: eventDate,
        }])
        .select()
        .single()

      if (error) throw error

      toast.success(`Album "${title}" created!`)
      
      // Navigate back to the gallery manager so they can see their new album card
      navigate({ to: '/admin/gallery' })
    } catch (err: any) {
      console.error("Album creation failed:", err)
      toast.error("Failed to create album: " + (err.message || "Unknown error"))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto py-12 px-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Navigation */}
      <Button 
        variant="ghost" 
        onClick={() => navigate({ to: '/admin/gallery' })} 
        className="mb-8 text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em] hover:bg-slate-50 rounded-xl"
      >
        <ArrowLeft className="size-4 mr-2" /> Cancel & Return
      </Button>

      <div className="flex items-center gap-4 mb-10">
        <div className="size-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-100">
          <FolderPlus className="size-7" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Create New Album</h1>
          <p className="text-slate-500 font-medium">Group your choir memories by event.</p>
        </div>
      </div>

      <form onSubmit={handleCreate} className="space-y-8">
        <Card className="border-slate-100 shadow-sm rounded-[2.5rem] overflow-hidden">
          <CardContent className="p-10 space-y-8">
            {/* Title Input */}
            <div className="space-y-3">
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 ml-1 flex items-center gap-2">
                <Music className="size-3 text-blue-500" /> Album Name
              </label>
              <input
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Christmas Concert 2026"
                className="w-full text-2xl font-bold bg-transparent border-none focus:ring-0 placeholder:text-slate-200 text-slate-900"
              />
              <div className="h-px bg-slate-100 w-full" />
            </div>

            {/* Category Grid */}
            <div className="space-y-4">
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 ml-1 flex items-center gap-2">
                <Tag className="size-3 text-blue-500" /> Select Category
              </label>
              <div className="grid grid-cols-2 gap-3">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-5 py-4 rounded-2xl text-sm font-bold transition-all border ${
                      category === cat
                        ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-100'
                        : 'bg-white border-slate-100 text-slate-500 hover:border-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Date Picker */}
            <div className="space-y-3">
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 ml-1 flex items-center gap-2">
                <Calendar className="size-3 text-blue-500" /> Event Date
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-100 transition-all appearance-none"
                />
              </div>
              <p className="text-[10px] text-slate-400 italic ml-1 font-medium">
                This determines where the album sits in the chronological gallery.
              </p>
            </div>
          </CardContent>
        </Card>

        <Button 
          type="submit" 
          disabled={loading || !title} 
          className="w-full h-16 rounded-4xl font-bold text-lg shadow-2xl shadow-blue-100 bg-blue-600 hover:bg-blue-700 transition-all hover:-translate-y-1"
        >
          {loading ? (
            <Loader2 className="animate-spin mr-2 size-5" />
          ) : (
            <Check className="mr-2 size-5" />
          )}
          Finalize Album
        </Button>
      </form>
    </div>
  )
}