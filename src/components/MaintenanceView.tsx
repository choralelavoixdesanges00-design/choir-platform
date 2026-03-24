import { Music, Hammer, Mail } from 'lucide-react'

interface MaintenanceSettings {
  choir_name?: string
  contact_email?: string
}

export function MaintenanceView({ settings }: { settings?: MaintenanceSettings }) {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-center">
      <div className="max-w-md w-full space-y-8 animate-in fade-in zoom-in duration-700">
        <div className="relative inline-block">
          <div className="size-24 bg-white rounded-[2.5rem] shadow-xl flex items-center justify-center text-[#0081ff] border border-slate-100">
            <Music className="size-10" />
          </div>
          <div className="absolute -bottom-2 -right-2 size-10 bg-amber-500 rounded-2xl flex items-center justify-center text-white border-4 border-slate-50 shadow-lg">
            <Hammer className="size-5" />
          </div>
        </div>

        <div className="space-y-3">
          <h1 className="text-3xl font-black text-slate-900 tracking-tighter">
            Tuning Our Harmony
          </h1>
          <p className="text-slate-500 font-medium leading-relaxed">
            {settings?.choir_name || 'Chorale La Voix Des Anges'} is currently updating our digital portal. We'll be back shortly!
          </p>
        </div>

        <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm inline-flex items-center gap-3">
          <Mail className="size-4 text-slate-400" />
          <span className="text-xs font-bold text-slate-600 uppercase tracking-widest">
            {settings?.contact_email || 'info@huye.rp'}
          </span>
        </div>

        <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">
          Powered by Aristide BIGWIBYERA
        </p>
      </div>
    </div>
  )
}