// src/components/layout/Navbar.tsx
"use client"

import { useState } from 'react'
import { Link, useLocation } from '@tanstack/react-router'
import { Home, CalendarDays, Library, Users, Info, Mail, Menu, X, Camera } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { useAuth } from '@/features/auth/AuthContext'

const publicItems = [
  { name: 'Home',       path: '/',         icon: Home },
  { name: 'Repertoire', path: '/repertoire', icon: Library },
  { name: 'Events',     path: '/events',   icon: CalendarDays },
  { name: 'News',       path: '/news',     icon: CalendarDays },
  { name: 'Gallery',    path: '/gallery-public',  icon: Camera },
  { name: 'Join Us',    path: '/join',     icon: Users },
  { name: 'About',      path: '/about',    icon: Info },
  { name: 'Contact',    path: '/contact',  icon: Mail },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const { user, isLoading } = useAuth()

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full overflow-hidden border border-slate-200 shrink-0">
              <img
                src="/logo.png"
                alt="Chorale La Voix Des Anges"
                className="h-full w-full object-cover"
              />
            </div>
            <span className="font-bold text-lg tracking-tight text-slate-900">
              Chorale La Voix Des Anges
            </span>
          </Link>

          {/* Desktop Navigation - always public */}
          <div className="hidden md:flex items-center gap-8">
            {isLoading ? (
              <div className="flex gap-8">
                {Array.from({ length: 7 }).map((_, i) => (
                  <div key={i} className="h-4 w-16 bg-slate-100 rounded animate-pulse" />
                ))}
              </div>
            ) : (
              publicItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`text-sm font-medium transition-colors ${
                    location.pathname === item.path
                      ? 'text-primary font-semibold'
                      : 'text-slate-600 hover:text-primary'
                  }`}
                >
                  {item.name}
                </Link>
              ))
            )}
          </div>

          {/* Desktop Auth Area */}
          <div className="hidden md:flex items-center gap-4">
            {isLoading ? (
              <div className="h-9 w-24 bg-slate-100 rounded animate-pulse" />
            ) : user ? (
              <Button variant="outline" size="sm" asChild>
                <Link to="/admin">Dashboard</Link>
              </Button>
            ) : (
              <Button size="sm" asChild>
                <Link to="/join">Join the Choir</Link>
              </Button>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden p-2 text-slate-600 hover:text-primary rounded-md"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className="md:hidden border-t border-slate-200 bg-white">
          <div className="px-4 py-6 space-y-2">
            {publicItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`block px-4 py-3 rounded-md text-base font-medium ${
                  location.pathname === item.path
                    ? 'bg-primary/10 text-primary'
                    : 'text-slate-700 hover:bg-slate-50 hover:text-primary'
                }`}
                onClick={() => setOpen(false)}
              >
                {item.name}
              </Link>
            ))}

            <div className="pt-6 mt-4 border-t border-slate-200 flex flex-col gap-3">
              {user ? (
                <Button variant="outline" className="w-full" asChild onClick={() => setOpen(false)}>
                  <Link to="/admin">Dashboard</Link>
                </Button>
              ) : (
                <Button className="w-full" asChild onClick={() => setOpen(false)}>
                  <Link to="/join">Join the Choir</Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}