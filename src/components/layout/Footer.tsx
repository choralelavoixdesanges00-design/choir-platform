import { Link } from '@tanstack/react-router'
import { Music, Mail, MapPin, Phone, Instagram, Youtube } from 'lucide-react'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-slate-200 bg-white">
      {/* Container - Ensures it aligns with your Navbar width */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        
        {/* The Grid - Changed to 3 columns to match your 3 sections */}
        <div className="grid grid-cols-1 gap-y-10 gap-x-12 md:grid-cols-3">
          
          {/* 1. Brand Column */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <div className="flex size-9 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-700">
                <Music className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold text-slate-900 tracking-tight">
                Chorale La Voix Des Anges
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-500 max-w-xs">
              Lifting spirits through sacred music at RP Huye College. A community dedicated to musical excellence and liturgical service.
            </p>
            <div className="flex flex-col gap-2 mt-4">
              <p className="text-xs font-black uppercase tracking-widest text-slate-400">Social Media</p>
              <div className="flex gap-3">
                <a 
                    href="http://www.youtube.com/@choralelavoixdesangeshuye"
                    target="_blank" 
                    className="p-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-400 hover:text-red-600 hover:bg-red-50 hover:border-red-100 transition-all"
                    title="Follow us on YouTube"
                >
                <Youtube className="h-4 w-4" />
                </a>
                <a 
                    href="https://www.instagram.com/choralelavoixdesangesrphuye"
                    target="_blank" 
                    className="p-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-400 hover:text-pink-600 hover:bg-pink-50 hover:border-pink-100 transition-all"
                    title="Follow us on Instagram"
                >
                <Instagram className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>

          {/* 2. Quick Links Column - Centered on desktop */}
          <div className="flex flex-col gap-4 md:items-start lg:pl-12">
            <h3 className="font-semibold text-slate-900">Quick Links</h3>
            <nav className="flex flex-col gap-3 text-sm text-slate-600">
              <Link to="/" className="hover:text-primary transition-colors">Home</Link>
              <Link to="/repertoire" className="hover:text-primary transition-colors">Repertoire</Link>
              <Link to="/events" className="hover:text-primary transition-colors">Events & Concerts</Link>
              <Link to="/gallery" className="hover:text-primary transition-colors">Gallery</Link>
              <Link to="/about" className="hover:text-primary transition-colors">About Us</Link>
              <Link to="/contact" className="hover:text-primary transition-colors">Contact</Link>
              <Link to="/join" className="hover:text-primary transition-colors">Join the Choir</Link>
            </nav>
          </div>

          {/* 3. Contact Column - Right aligned on desktop */}
          <div className="flex flex-col gap-4 md:items-start lg:pl-12">
            <h3 className="font-semibold text-slate-900">Contact Us</h3>
            <div className="flex flex-col gap-4 text-sm text-slate-600">
              <a 
                href="mailto:choralelavoixdesanges00@gmail.com" 
                className="flex items-center gap-3 hover:text-primary transition-colors"
              >
                <div className="size-8 flex items-center justify-center rounded-full bg-slate-50 border border-slate-100">
                   <Mail className="h-4 w-4" />
                </div>
                choralelavoixdesanges00@gmail.com
              </a>
                <a 
                href="tel:+250791100954" 
                className="flex items-center gap-3 hover:text-primary transition-colors"
                >
                <div className="size-8 flex items-center justify-center rounded-full bg-slate-50 border border-slate-100">
                   <Phone className="h-4 w-4" />
                </div>
                +250 791 100 954
                </a>
                <a 
                href="tel:+250788814372" 
                className="flex items-center gap-3 hover:text-primary transition-colors"
                >
                <div className="size-8 flex items-center justify-center rounded-full bg-slate-50 border border-slate-100">
                   <Phone className="h-4 w-4" />
                </div>
                +250 788 814 372
                </a>
              <div className="flex items-start gap-3">
                <div className="size-8 flex items-center justify-center rounded-full bg-slate-50 border border-slate-100 shrink-0">
                   <MapPin className="h-4 w-4" />
                </div>
                <span>RP Huye College, Huye, Rwanda</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar - Copyright */}
        <div className="mt-16 border-t border-slate-100 pt-8 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-xs text-slate-400">
            © {currentYear} Chorale La
             Voix Des Anges • All rights reserved 
          </p>
          <p className="text-xs text-slate-400">Powered by Aristide BIGWIBYERA</p>
          <div className="flex gap-8 text-xs text-slate-400">
            <Link to="/privacy" className="text-slate-400 hover:text-[#0081ff]">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-[#0081ff]">Terms</Link>
            <Link to="/contact" className="hover:text-slate-600 transition-colors">Support</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}