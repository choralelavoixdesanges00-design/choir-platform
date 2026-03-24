import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { requirePermission } from '@/lib/routeGuards'
import { 
  Plus, Search, Newspaper, ImageIcon, Pin, Pencil, Trash2, 
  Loader2, Megaphone, RefreshCw 
} from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useConfirmDialog } from "@/components/ui/confirm-dialog"
import { toast } from "sonner" 

export const Route = createFileRoute('/admin/news/')({
  beforeLoad: () => requirePermission('canPublishNews'),
  component: NewsAdminPage,
})

function NewsAdminPage() {
  const [announcements, setAnnouncements] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const { confirm, Dialog } = useConfirmDialog()

  useEffect(() => {
    fetchAnnouncements()
  }, [])

  async function fetchAnnouncements() {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .order('is_pinned', { ascending: false })
        .order('created_at', { ascending: false })
      
      if (error) throw error
      setAnnouncements(data || [])
    } catch (err) {
      console.error("Failed to load announcements:", err)
      toast.error("Sync Error", { description: "Could not load the latest news feed." })
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string, title: string) => {
    confirm({
      title: 'Delete Announcement',
      description: `Are you sure you want to delete "${title}"? This action cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'danger',
      onConfirm: async () => {
        try {
          const { error } = await supabase.from('announcements').delete().eq('id', id)
          if (error) throw error
          
          toast.success("Post Removed", { description: `"${title}" has been deleted.` })
          fetchAnnouncements()
        } catch (err) {
          console.error("Delete failed:", err)
          toast.error("Delete failed", { description: "Please try again later." })
        }
      }
    })
  }

  const filtered = announcements.filter(a => 
    a.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.type?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const Content = () => (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* 1. Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">News & Announcements</h1>
          <p className="mt-1.5 text-slate-500 font-medium text-sm">Broadcast updates to the RP Huye choir community.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={fetchAnnouncements} 
            disabled={loading}
            className="rounded-xl border-slate-200"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
          <Button asChild className="rounded-xl px-6 font-bold shadow-lg shadow-primary/20">
            <Link to="/admin/news/new">
              <Plus className="h-5 w-5 mr-2" /> New Post
            </Link>
          </Button>
        </div>
      </div>

      {/* 2. Search & Controls */}
      <div className="relative max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          placeholder="Search by title or category..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="pl-11 h-12 rounded-2xl bg-white border-slate-200 focus:ring-primary/20"
        />
      </div>

      {/* 3. Main Content List */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm">
          <Loader2 className="h-10 w-10 animate-spin text-primary/30" />
          <p className="mt-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Synchronizing Feed...</p>
        </div>
      ) : filtered.length === 0 ? (
        <Card className="border-slate-200 border-dashed bg-slate-50/50 text-center py-20 rounded-[2.5rem]">
          <CardContent className="space-y-5">
            <div className="size-20 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm">
              <Megaphone className="h-10 w-10 text-slate-200" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">No announcements found</h3>
              <p className="text-slate-500 max-w-xs mx-auto mt-2">Create your first post to keep the choir informed about rehearsals and events.</p>
            </div>
            <Button asChild className="rounded-xl">
              <Link to="/admin/news/new">Create First Post</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map(item => (
            <Card 
              key={item.id}
              className={`group border transition-all duration-300 rounded-4xl overflow-hidden ${
                item.is_pinned 
                  ? 'border-amber-200 bg-amber-50/20 shadow-lg shadow-amber-500/5' 
                  : 'border-slate-100 hover:border-primary/20 hover:shadow-xl hover:shadow-slate-200/50 bg-white'
              }`}
            >
              <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="flex items-start gap-5">
                  <div className={`p-4 rounded-[1.25rem] transition-colors duration-500 ${
                    item.is_pinned 
                      ? 'bg-amber-500 text-white' 
                      : 'bg-slate-50 text-slate-400 group-hover:bg-primary group-hover:text-white'
                  }`}>
                    {item.is_pinned ? <Pin className="h-6 w-6" /> : 
                     item.type === 'Gallery Update' ? <ImageIcon className="h-6 w-6" /> : <Newspaper className="h-6 w-6" />}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-3 mb-1.5">
                      <span className={`text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-lg ${
                        item.type === 'Gallery Update' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {item.type || 'News'}
                      </span>
                      {item.is_pinned && (
                        <span className="text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-lg bg-amber-500 text-white">
                          Featured
                        </span>
                      )}
                      <span className="text-[10px] font-bold text-slate-300">
                        • {new Date(item.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-primary transition-colors leading-tight">{item.title}</h3>
                  </div>
                </div>

                <div className="flex items-center gap-2 md:pl-6 border-t sm:border-t-0 pt-4 sm:pt-0 border-slate-50">
                  <Button variant="ghost" size="icon" className="rounded-xl h-11 w-11 text-slate-300 hover:text-slate-900 hover:bg-slate-50" asChild>
                    <Link to="/admin/news/new" search={{ id: item.id }}>
                      <Pencil className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => handleDelete(item.id, item.title)}
                    className="rounded-xl h-11 w-11 text-slate-300 hover:text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )

  return (
    <>
      <Content />
      <Dialog />
    </>
  )
}