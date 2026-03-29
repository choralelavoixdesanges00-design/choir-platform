import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react' // Added
import { supabase } from '@/lib/supabase' // Added
import { toast } from "sonner" // Added
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { CheckCircle2, Loader2, Music2 } from 'lucide-react'

const FORM_PLACEHOLDERS = {
  firstName: 'First Name',
  lastName: 'Last Name',
  email: 'example@gmail.com',
  experience: 'e.g., choir at school, vocal training, instruments',
}

export const Route = createFileRoute('/join')({
  component: JoinPage,
})

function JoinPage() {
  // --- FUNCTIONALITY: STATE MANAGEMENT ---
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    voice_part: 'Soprano',
    experience: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      let photoUrl = null

      // Upload photo if provided
      if (photoFile) {
        const fileExt = photoFile.name.split('.').pop()
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`
        const filePath = `applicants/${fileName}`

        const { error: uploadError } = await supabase.storage
          .from('MEMBER-PHOTOS')
          .upload(filePath, photoFile)

        if (uploadError) throw uploadError

        const { data: { publicUrl } } = supabase.storage
          .from('MEMBER-PHOTOS')
          .getPublicUrl(filePath)

        photoUrl = publicUrl
      }

      const { error } = await supabase.from('members').insert([{
        first_name: formData.first_name,
        last_name: formData.last_name,
        email: formData.email,
        voice_part: formData.voice_part === 'not_sure' ? 'Soprano' : formData.voice_part,
        status: 'pending',
        member_group: ['member'],
        role: formData.experience ? `Note: ${formData.experience.substring(0, 50)}...` : '',
        image_url: photoUrl || ''
      }])

      if (error) throw error
      
      setSubmitted(true)
      toast.success("Application submitted successfully!")
    } catch (error: any) {
      toast.error(error.message || "Failed to submit application")
    } finally {
      setLoading(false)
    }
  }

  // --- FUNCTIONALITY: SUCCESS STATE ---
  if (submitted) return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6 animate-in zoom-in duration-500">
      <div className="size-24 bg-emerald-50 rounded-[2.5rem] flex items-center justify-center text-emerald-500 mb-8 shadow-xl shadow-emerald-100">
        <CheckCircle2 className="size-12" />
      </div>
      <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Application Received!</h1>
      <p className="text-slate-500 max-w-sm mt-4">
        Thank you, {formData.first_name}. Our committee will review your musical background and contact you for the next intake in May 2026.
      </p>
      <Button onClick={() => window.location.href = '/'} variant="outline" className="mt-10 rounded-2xl px-12 border-slate-200">
        Back to Home
      </Button>
    </div>
  )

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 md:py-24 animate-in fade-in duration-1000">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">Join Chorale La Voix Des Anges</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
          Become part of our musical family. We are always looking for dedicated voices to join us in liturgical service and musical excellence.
        </p>
      </div>

      <div className="grid gap-12 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-10">
          <section>
            <h2 className="text-xl font-semibold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              Requirements
            </h2>
            <ul className="mt-5 space-y-4 text-slate-600">
              <li className="flex gap-3">
                <span className="font-bold text-primary">•</span>
                <span>Active student or staff at RP Huye College (preferred)</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-primary">•</span>
                <span>Commitment to rehearsals (Mon, Wed, Sat)</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-primary">•</span>
                <span>Willingness to learn 4-part harmony (SATB)</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-primary">•</span>
                <span>Discipline and passion for sacred music</span>
              </li>
            </ul>
          </section>
        </div>

        <Card className="lg:col-span-3 shadow-sm border-slate-200">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl">Singer Application</CardTitle>
            <CardDescription>
              Fill out this form and our committee will contact you for an audition slot.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input 
                    id="firstName" 
                    required 
                    placeholder={FORM_PLACEHOLDERS.firstName} 
                    onChange={e => setFormData({...formData, first_name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input 
                    id="lastName" 
                    required 
                    placeholder={FORM_PLACEHOLDERS.lastName} 
                    onChange={e => setFormData({...formData, last_name: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input 
                  id="email" 
                  type="email" 
                  required 
                  placeholder={FORM_PLACEHOLDERS.email} 
                  onChange={e => setFormData({...formData, email: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="voice">Voice Part (If known)</Label>
                <select
                  id="voice"
                  required
                  value={formData.voice_part}
                  onChange={e => setFormData({...formData, voice_part: e.target.value})}
                  className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:ring-2 focus:ring-primary outline-none"
                >
                  <option value="Soprano">Soprano</option>
                  <option value="Alto">Alto</option>
                  <option value="Tenor">Tenor</option>
                  <option value="Bass">Bass</option>
                  <option value="not_sure">I'm not sure</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="experience">Musical Background</Label>
                <Textarea 
                  id="experience" 
                  placeholder={FORM_PLACEHOLDERS.experience} 
                  onChange={e => setFormData({...formData, experience: e.target.value})}
                  rows={4} 
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="photo">Upload Your Photo</Label>
                <div className="relative">
                  <Input 
                    id="photo" 
                    type="file" 
                    accept="image/*" 
                    onChange={e => setPhotoFile(e.target.files?.[0] || null)}
                    className="cursor-pointer"
                  />
                  {photoFile && (
                    <p className="text-xs text-emerald-600 font-medium mt-2 flex items-center gap-1">
                      ✓ {photoFile.name}
                    </p>
                  )}
                </div>
                <p className="text-xs text-slate-400">Accepted: JPG, PNG, WebP (Max 5MB)</p>
              </div>

              <Button disabled={loading} className="w-full h-11 text-base font-medium shadow-lg shadow-primary/10">
                {loading ? <Loader2 className="animate-spin mr-2 size-4" /> : <Music2 className="mr-2 size-4" />}
                Submit Application
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}