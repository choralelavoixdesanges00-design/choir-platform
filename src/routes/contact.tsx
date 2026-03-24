import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import emailjs from '@emailjs/browser'
import { Mail, MapPin, Globe, Clock, Send, Loader2 } from 'lucide-react'

const CONTACT_PLACEHOLDERS = {
  name: 'Your Name',
  subject: 'How can we support your event?',
  email: 'example@gmail.com',
  message: 'Your message, request, or event details...',
}
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { toast } from "sonner"

export const Route = createFileRoute('/contact')({
  component: ContactPage,
})

function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // 1. Save to Supabase (Backup)
      const { error: dbError } = await supabase
        .from('contact_inquiries')
        .insert([formData])

      if (dbError) throw dbError

      // 2. Send Email via EmailJS
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_CONTACT_TEMPLATE_ID,
        {
          from_name: formData.name,
          from_email: formData.email,
          subject: formData.subject,
          message: formData.message,
          to_name: 'Chorale La Voix Des Anges'
        },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      )

      toast.success("Message sent! We will get back to you soon.")
      setFormData({ name: '', email: '', subject: '', message: '' }) // Clear form
    } catch (error: any) {
      toast.error("Failed to send: " + error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 animate-in fade-in duration-700">
      <div className="max-w-3xl mb-16">
        <h1 className="text-4xl font-black tracking-tight text-slate-900 md:text-5xl">Get in Touch</h1>
        <p className="mt-6 text-lg text-slate-500 font-medium leading-relaxed">
          Have questions about our performances, auditions, or want to invite <strong>Chorale La Voix Des Anges</strong> to your event? We'd love to hear from you.
        </p>
      </div>

      <div className="grid gap-16 lg:grid-cols-2 items-start">
        <div className="space-y-12">
          <div className="grid gap-8 sm:grid-cols-2">
            <ContactMethod 
              icon={Mail} 
              title="Email Us" 
              detail="choralelavoixdesanges00@gmail.com"
              href="mailto:choralelavoixdesanges00@gmail.com"
            />
            <ContactMethod 
              icon={MapPin} 
              title="Visit Us" 
              detail="RP Huye College, Rwanda"
            />
            <ContactMethod 
              icon={Clock} 
              title="Rehearsal Times" 
              detail="Mon, Wed (17:20), Sat (16:00)"
            />
            <ContactMethod 
              icon={Globe} 
              title="Social Media" 
              detail="@cholarelavoixdesangesrphuye"
            />
          </div>

          {/* Real Huye College Map */}
          <div className="overflow-hidden rounded-[2.5rem] border border-slate-100 shadow-2xl shadow-slate-200/50 aspect-video relative group">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3984.747120612453!2d29.7366!3d-2.4969!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x19cf2773295f7d3d%3A0x867b7f805a8d7990!2sRP%20Huye%20College!5e0!3m2!1sen!2srw!4v1700000000000!5m2!1sen!2srw"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                className="grayscale-[0.3] contrast-[1.1] hover:grayscale-0 transition-all duration-700"
              ></iframe>
          </div>
        </div>

        {/* Contact Form */}
        <Card className="border-none bg-white rounded-[3rem] shadow-2xl shadow-slate-200/60 overflow-hidden">
          <CardContent className="p-10 md:p-14">
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Your Name</Label>
                  <Input 
                    required 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="h-14 rounded-2xl bg-slate-50 border-none font-bold focus:ring-4 focus:ring-primary/10 transition-all" 
                    placeholder={CONTACT_PLACEHOLDERS.name} 
                  />
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Subject</Label>
                  <Input 
                    required 
                    value={formData.subject}
                    onChange={(e) => setFormData({...formData, subject: e.target.value})}
                    className="h-14 rounded-2xl bg-slate-50 border-none font-bold focus:ring-4 focus:ring-primary/10 transition-all" 
                    placeholder={CONTACT_PLACEHOLDERS.subject} 
                  />
                </div>
              </div>
              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Email Address</Label>
                <Input 
                  required 
                  type="email" 
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="h-14 rounded-2xl bg-slate-50 border-none font-bold focus:ring-4 focus:ring-primary/10 transition-all" 
                  placeholder={CONTACT_PLACEHOLDERS.email} 
                />
              </div>
              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Message</Label>
                <Textarea 
                  required 
                  value={formData.message}
                  onChange={(e) => setFormData({...formData, message: e.target.value})}
                  className="rounded-4xl bg-slate-50 border-none font-bold focus:ring-4 focus:ring-primary/10 transition-all p-6" 
                  placeholder={CONTACT_PLACEHOLDERS.message} 
                  rows={5} 
                />
              </div>
              <Button 
                disabled={isSubmitting}
                className="w-full h-16 rounded-2xl bg-[#0081ff] text-lg font-black uppercase tracking-widest shadow-xl shadow-blue-100 hover:-translate-y-1 active:scale-95 transition-all"
              >
                {isSubmitting ? <Loader2 className="animate-spin size-6 mr-2" /> : <Send className="size-5 mr-2" />}
                {isSubmitting ? "Sending..." : "Send Message"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function ContactMethod({ icon: Icon, title, detail, href }: { icon: any, title: string, detail: string, href?: string }) {
  return (
    <div className="group flex flex-col gap-4 p-6 rounded-3xl border border-slate-50 bg-white hover:border-primary/20 transition-all duration-500 hover:shadow-xl hover:shadow-slate-100">
      <div className="flex size-12 items-center justify-center rounded-2xl bg-slate-50 group-hover:bg-primary group-hover:text-white transition-all duration-500">
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <h3 className="font-black text-slate-900 text-xs uppercase tracking-widest">{title}</h3>
        {href ? (
          <a href={href} className="text-sm font-bold text-slate-400 mt-1 block hover:text-primary transition-colors">{detail}</a>
        ) : (
          <p className="text-sm font-bold text-slate-400 mt-1">{detail}</p>
        )}
      </div>
    </div>
  )
}