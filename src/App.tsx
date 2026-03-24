// src/App.tsx
import { Link } from '@tanstack/react-router' // if you already installed router
import { Music } from 'lucide-react'
import { Button } from '@/components/ui/button' // shadcn/ui – make sure you ran init + add button

export default function App() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Simple header / navbar placeholder */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-md border border-slate-200 bg-slate-50">
                <Music className="h-5 w-5 text-slate-700" />
              </div>
              <h1 className="text-xl font-semibold text-slate-900">Kigali Youth Choir</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="max-w-2xl text-center">
          <h2 className="text-3xl font-semibold text-slate-900 mb-4">
            Welcome to the Choir Platform
          </h2>
          <p className="text-lg text-slate-600 mb-8">
            A clean, professional space for singers, directors and administrators.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild>
              <Link to="/join">Join the Choir</Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link to="/about">Learn More</Link>
            </Button>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} Kigali Youth Choir • All rights reserved
      </footer>
    </div>
  )
}