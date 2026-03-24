"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { supabase } from '@/lib/supabase' // Import your real client
import { User as SupabaseUser } from '@supabase/supabase-js'
import type { UserRole } from '@/lib/rbac'

// 1. Updated Type: Added isAuthenticated, role, and used Supabase's User type
export type AuthContextType = {
  user: SupabaseUser | null
  isAuthenticated: boolean // 🚀 This fixes the Router error!
  role: UserRole
  isLoading: boolean
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [role, setRole] = useState<UserRole>('admin')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // 2. Check for an existing session when the app starts
    const initializeAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setUser(session?.user ?? null)
      if (session?.user) {
        setRole('admin') // All authenticated users are admin
      }
      setIsLoading(false)
    }

    initializeAuth()

    // 3. Listen for Login/Logout events across the whole app
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        setRole('admin') // All authenticated users are admin
      } else {
        setRole('admin')
      }
      setIsLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  // 4. Real Logout Logic
  const logout = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setRole('admin')
  }

  const value = {
    user,
    isAuthenticated: !!user, // ⚡ Returns true if user exists, false if null
    role,
    isLoading,
    logout
  }

  return (
    <AuthContext.Provider value={value}>
      {!isLoading && children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}