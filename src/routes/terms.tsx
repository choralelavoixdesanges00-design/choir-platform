import { createFileRoute, Link } from '@tanstack/react-router'
import { FileText, Gavel, Users, Music2, AlertCircle, ArrowLeft, Book } from 'lucide-react'

export const Route = createFileRoute('/terms')({
  component: TermsPage,
})

function TermsPage() {
  const lastUpdated = "March 23, 2026"

  return (
    <div className="min-h-screen bg-slate-50 py-20 px-4 sm:px-6 lg:px-8 font-sans text-slate-900">
      <div className="max-w-4xl mx-auto">
        
        {/* Navigation */}
        <Link 
          to="/" 
          className="inline-flex items-center gap-2 text-[10px] font-black text-slate-400 hover:text-[#0081ff] transition-all uppercase tracking-[0.3em] mb-12"
        >
          <ArrowLeft className="h-4 w-4" />
          Return to Home
        </Link>

        {/* Header */}
        <div className="bg-white rounded-[3rem] p-10 md:p-16 shadow-2xl shadow-slate-200/50 border border-slate-100 mb-10">
          <div className="size-16 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-500 mb-8">
            <Gavel className="size-8" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 mb-4">
            Terms of Service
          </h1>
          <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em]">
            Agreement for Members & Users • {lastUpdated}
          </p>
          
          <div className="mt-12 space-y-12">
            
            {/* 1. Acceptance */}
            <section className="space-y-4">
              <h2 className="text-xl font-black flex items-center gap-3">
                <FileText className="size-5 text-[#0081ff]" />
                1. Acceptance of Terms
              </h2>
              <p className="text-slate-600 leading-relaxed font-medium">
                By registering an account on the Chorale La Voix Des Anges portal, you agree to abide by these terms. These rules apply to all active members, technical staff, and leadership.
              </p>
            </section>

            {/* 2. Membership Conduct */}
            <section className="space-y-4">
              <h2 className="text-xl font-black flex items-center gap-3">
                <Users className="size-5 text-[#0081ff]" />
                2. Membership Conduct
              </h2>
              <p className="text-slate-600 leading-relaxed font-medium">
                Being a member of the choir is a privilege that comes with responsibilities:
              </p>
              <ul className="grid gap-4 text-sm text-slate-500 font-bold uppercase tracking-tight">
                <li className="flex items-start gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="size-1.5 rounded-full bg-[#0081ff] mt-1.5" />
                  <span>Regular attendance at rehearsals (Mon, Wed, Sat) is mandatory.</span>
                </li>
                <li className="flex items-start gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="size-1.5 rounded-full bg-[#0081ff] mt-1.5" />
                  <span>Members must maintain a spirit of discipline and liturgical reverence.</span>
                </li>
              </ul>
            </section>

            {/* 3. Intellectual Property */}
            <section className="space-y-4">
              <h2 className="text-xl font-black flex items-center gap-3">
                <Music2 className="size-5 text-[#0081ff]" />
                3. Intellectual Property & Sheet Music
              </h2>
              <p className="text-slate-600 leading-relaxed font-medium">
                The sheet music library provided in the portal is for <strong>internal use only</strong>. Members are strictly prohibited from:
              </p>
              <div className="p-6 border-l-4 border-amber-200 bg-amber-50/30 text-sm text-slate-600 font-medium">
                Distributing PDF scores, arrangements, or original compositions to external parties without express permission from the Conductor or Technical Commission.
              </div>
            </section>

            {/* 4. Termination */}
            <section className="space-y-4">
              <h2 className="text-xl font-black flex items-center gap-3">
                <AlertCircle className="size-5 text-[#0081ff]" />
                4. Account Termination
              </h2>
              <p className="text-slate-600 leading-relaxed font-medium">
                The Choir leadership reserves the right to deactivate portal access for any member who:
              </p>
              <ul className="list-disc ml-6 text-sm text-slate-500 space-y-2 font-bold">
                <li>Exhibits consistent unauthorized absences.</li>
                <li>Misuses the portal or attempts to compromise its security.</li>
                <li>Fails to uphold the choir's mission at RP Huye College.</li>
              </ul>
            </section>

            {/* 5. Limitation of Liability */}
            <section className="space-y-4">
              <h2 className="text-xl font-black flex items-center gap-3">
                <Book className="size-5 text-[#0081ff]" />
                5. Liability
              </h2>
              <p className="text-slate-600 leading-relaxed font-medium">
                We strive for 100% uptime, but we are not liable for any technical failures, data loss, or connectivity issues that may occur on the platform due to external factors (server hosting or network availability).
              </p>
            </section>

            {/* Footer CTA */}
            <section className="p-8 bg-slate-900 rounded-[2.5rem] text-white">
              <h2 className="text-lg font-black mb-4 flex items-center gap-3 text-amber-400">
                Official Contact
              </h2>
              <p className="text-slate-400 text-sm font-medium mb-6">
                All legal or disciplinary inquiries regarding these terms should be directed to the choir's official email.
              </p>
              <a 
                href="mailto:choralelavoixdesanges00@gmail.com" 
                className="text-xs font-black uppercase tracking-widest text-[#0081ff] hover:text-white transition-colors"
              >
                choralelavoixdesanges00@gmail.com
              </a>
            </section>

          </div>
        </div>

        {/* Footer Note */}
        <p className="text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
          &copy; 2026 Chorale La Voix Des Anges • RP Huye College
        </p>
      </div>
    </div>
  )
}