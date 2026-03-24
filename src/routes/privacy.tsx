import { createFileRoute, Link } from '@tanstack/react-router'
import { Shield, Lock, Eye, FileText, ArrowLeft, Mail } from 'lucide-react'

export const Route = createFileRoute('/privacy')({
  component: PrivacyPage,
})

function PrivacyPage() {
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
          <div className="size-16 bg-blue-50 rounded-2xl flex items-center justify-center text-[#0081ff] mb-8">
            <Shield className="size-8" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 mb-4">
            Privacy Policy
          </h1>
          <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em]">
            Last Updated: {lastUpdated}
          </p>
          
          <div className="mt-12 space-y-12">
            
            {/* Introduction */}
            <section className="space-y-4">
              <h2 className="text-xl font-black flex items-center gap-3">
                <FileText className="size-5 text-[#0081ff]" />
                1. Overview
              </h2>
              <p className="text-slate-600 leading-relaxed font-medium">
                Chorale La Voix Des Anges ("we," "our," or "the Choir") is committed to protecting your personal data. This policy explains how we collect, use, and safeguard the information you provide through our internal portal and public website.
              </p>
            </section>

            {/* Data Collection */}
            <section className="space-y-4">
              <h2 className="text-xl font-black flex items-center gap-3">
                <Eye className="size-5 text-[#0081ff]" />
                2. Data We Collect
              </h2>
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                  <h3 className="font-bold text-sm mb-2">Member Information</h3>
                  <ul className="text-xs text-slate-500 space-y-2 list-disc ml-4">
                    <li>Full Name & Profile Portrait</li>
                    <li>Email Address & Voice Part</li>
                    <li>Attendance & Registry Status</li>
                  </ul>
                </div>
                <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                  <h3 className="font-bold text-sm mb-2">Public Inquiries</h3>
                  <ul className="text-xs text-slate-500 space-y-2 list-disc ml-4">
                    <li>Name & Contact Email</li>
                    <li>Message Subject & Content</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Data Usage */}
            <section className="space-y-4">
              <h2 className="text-xl font-black flex items-center gap-3">
                <Lock className="size-5 text-[#0081ff]" />
                3. How We Use Your Data
              </h2>
              <p className="text-slate-600 leading-relaxed font-medium">
                Your data is used strictly for choir administration purposes:
              </p>
              <ul className="grid gap-3 text-sm text-slate-500 font-bold uppercase tracking-tight">
                <li className="flex items-center gap-2"><div className="size-1.5 rounded-full bg-[#0081ff]" /> Managing member registries and roles</li>
                <li className="flex items-center gap-2"><div className="size-1.5 rounded-full bg-[#0081ff]" /> Tracking rehearsal attendance</li>
                <li className="flex items-center gap-2"><div className="size-1.5 rounded-full bg-[#0081ff]" /> Sending official choir notifications via EmailJS</li>
                <li className="flex items-center gap-2"><div className="size-1.5 rounded-full bg-[#0081ff]" /> Responding to public event inquiries</li>
              </ul>
            </section>

            {/* Data Security */}
            <section className="space-y-4">
              <h2 className="text-xl font-black flex items-center gap-3">
                <Shield className="size-5 text-[#0081ff]" />
                4. Data Security
              </h2>
              <p className="text-slate-600 leading-relaxed font-medium">
                All data is stored securely using <strong>Supabase (PostgreSQL)</strong> infrastructure with Row Level Security (RLS). We do not sell or share your personal information with third-party advertisers. Access to the member registry is restricted to authorized choir leadership.
              </p>
            </section>

            {/* Contact */}
            <section className="p-8 bg-slate-900 rounded-[2.5rem] text-white">
              <h2 className="text-lg font-black mb-4 flex items-center gap-3">
                <Mail className="size-5 text-[#0081ff]" />
                Questions?
              </h2>
              <p className="text-slate-400 text-sm font-medium mb-6">
                If you have any questions regarding your data or wish to have your profile removed, please contact the Technical Commission.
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