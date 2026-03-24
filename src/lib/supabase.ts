import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// This will help us catch errors early during development
if (!supabaseUrl || !supabaseAnonKey) {
  console.error("⚠️ Supabase keys are missing! Check your .env file naming.")
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)