import supabaseClient from "@/lib/supabase"

// Export the singleton for backwards compatibility
export const createClient = () => supabaseClient
export default supabaseClient
