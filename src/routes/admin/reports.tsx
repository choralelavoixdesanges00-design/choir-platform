import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { requirePermission } from '@/lib/routeGuards'
import { 
  BarChart3, Users, TrendingUp, 
  ArrowLeft, FileText, Loader2
} from 'lucide-react'
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

// --- PDF IMPORTS ---
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

export const Route = createFileRoute('/admin/reports')({
  beforeLoad: () => requirePermission('canMakeReports'),
  component: AttendanceReport,
})

function AttendanceReport() {
  const [report, setReport] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [totalSessions, setTotalSessions] = useState(0)

  useEffect(() => {
    fetchReportData()
  }, [])

  async function fetchReportData() {
    setLoading(true)
    const { data: members } = await supabase.from('members').select('id, first_name, last_name, voice_part').eq('status', 'active')
    const { data: logs } = await supabase.from('attendance').select('member_id, status, date')

    const uniqueDates = new Set(logs?.map(l => l.date))
    setTotalSessions(uniqueDates.size)

    const processed = (members || []).map(m => {
      const memberLogs = (logs || []).filter(l => l.member_id === m.id)
      const present = memberLogs.filter(l => l.status.toLowerCase() === 'present').length
      const late = memberLogs.filter(l => l.status.toLowerCase() === 'late').length
      const excused = memberLogs.filter(l => l.status.toLowerCase() === 'excused').length
      
      const score = uniqueDates.size > 0 
        ? Math.round(((present + (late * 0.5)) / uniqueDates.size) * 100) 
        : 0

      return {
        id: m.id,
        name: `${m.first_name} ${m.last_name}`,
        voice: m.voice_part,
        present, late, excused, score
      }
    }).sort((a, b) => b.score - a.score)

    setReport(processed)
    setLoading(false)
  }

  // --- NEW: PDF EXPORT FUNCTION ---
  const exportToPDF = () => {
    try {
      const doc = new jsPDF()
      const dateString = new Date().toLocaleDateString()

      // Header Text
      doc.setFontSize(20)
      doc.text("Attendance & Commitment Report", 14, 22)
      doc.setFontSize(10)
      doc.setTextColor(100)
      doc.text(`Chorale La Voix Des Anges  |  Generated: ${dateString}`, 14, 30)
      doc.text(`Total Rehearsal Sessions: ${totalSessions}`, 14, 35)

      // Table Generation
      autoTable(doc, {
        startY: 45,
        head: [['Member Name', 'Voice', 'Present', 'Late', 'Excused', 'Score (%)']],
        body: report.map(m => [
          m.name,
          m.voice,
          m.present,
          m.late,
          m.excused,
          `${m.score}%`
        ]),
        headStyles: { fillColor: [0, 129, 255], textColor: [255, 255, 255], fontStyle: 'bold' },
        alternateRowStyles: { fillColor: [245, 247, 250] },
        styles: { fontSize: 9, cellPadding: 4 },
      })

      doc.save(`Attendance_Report_${dateString.replace(/\//g, '-')}.pdf`)
      toast.success("PDF Report generated")
    } catch (err) {
      toast.error("Failed to generate PDF")
      console.error(err)
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-6 md:p-10 space-y-10 animate-in fade-in duration-700">
      
      {/* Header Area */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-4">
          <Link to="/admin/attendance" className="inline-flex items-center gap-2 text-[10px] font-black text-slate-400 hover:text-[#0081ff] transition-all uppercase tracking-[0.3em] group">
            <ArrowLeft className="h-3 w-3 group-hover:-translate-x-1 transition-transform" />
            Back to Roll Call
          </Link>
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-none">Personnel Analytics</h1>
            <p className="text-sm text-slate-500 mt-2 font-medium">Commitment tracking over {totalSessions} total sessions.</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
            <Button 
                onClick={exportToPDF}
                className="rounded-2xl bg-slate-900 text-white font-bold gap-2 hover:bg-slate-800 shadow-xl shadow-slate-200 px-8 py-6"
            >
                <FileText className="size-4" /> Export PDF Report
            </Button>
        </div>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <QuickStat label="Choir Health" value={`${calculateAverage(report)}%`} icon={TrendingUp} color="text-[#0081ff]" bg="bg-blue-50" />
        <QuickStat label="Active Singers" value={report.length} icon={Users} color="text-emerald-600" bg="bg-emerald-50" />
        <QuickStat label="Total Sessions" value={totalSessions} icon={BarChart3} color="text-amber-600" bg="bg-amber-50" />
      </div>

      {/* Report Table */}
      <div className="bg-white border border-slate-50 rounded-[2.5rem] overflow-hidden shadow-sm">
        {loading ? (
          <div className="py-32 text-center"><Loader2 className="animate-spin size-10 mx-auto text-blue-100" /></div>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-slate-50/50 border-b border-slate-50 text-[10px] font-black uppercase text-slate-400">
              <tr>
                <th className="px-8 py-6">Member</th>
                <th className="px-8 py-6 text-center">Stats (P/L/E)</th>
                <th className="px-8 py-6">Commitment Level</th>
                <th className="px-8 py-6 text-right">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {report.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/30 transition-colors group">
                  <td className="px-8 py-6">
                    <p className="font-bold text-slate-900">{m.name}</p>
                    <p className="text-[10px] font-black text-[#0081ff] uppercase tracking-widest">{m.voice}</p>
                  </td>
                  <td className="px-8 py-6 text-center font-mono text-xs text-slate-400">
                    <span className="text-emerald-600 font-bold">{m.present}</span> / 
                    <span className="text-amber-600 font-bold"> {m.late}</span> / 
                    <span className="text-slate-400"> {m.excused}</span>
                  </td>
                  <td className="px-8 py-6 min-w-50">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-1000 ${getScoreColor(m.score)}`} 
                          style={{ width: `${m.score}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <span className={`font-black text-lg ${m.score >= 80 ? 'text-slate-900' : 'text-slate-400'}`}>
                      {m.score}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

/* --- HELPERS --- */
function QuickStat({ label, value, icon: Icon, color, bg }: any) {
  return (
    <div className="p-8 rounded-[2.5rem] bg-white border border-slate-50 shadow-sm flex items-center justify-between">
      <div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
        <p className={`text-3xl font-black text-slate-900`}>{value}</p>
      </div>
      <div className={`size-12 rounded-2xl ${bg} ${color} flex items-center justify-center`}>
        <Icon className="size-5" />
      </div>
    </div>
  )
}

function calculateAverage(data: any[]) {
  if (data.length === 0) return 0
  const sum = data.reduce((acc, curr) => acc + curr.score, 0)
  return Math.round(sum / data.length)
}

function getScoreColor(score: number) {
  if (score >= 85) return 'bg-emerald-500'
  if (score >= 70) return 'bg-[#0081ff]'
  if (score >= 50) return 'bg-amber-500'
  return 'bg-red-500'
}