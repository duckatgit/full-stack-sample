import supabase, { getSupabaseClient } from "./singleton-client"

// Client-side Supabase client (only uses public variables)
export const createClient = () => {
  return getSupabaseClient() || supabase
}
