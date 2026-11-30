"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "@/components/ui/use-toast"
import { supabase } from "@/lib/supabase"

type User = {
  id: string
  email: string
  fullName: string
  role: string
  profileCompleted: boolean
}

type AuthContextType = {
  user: User | null
  isLoading: boolean
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  // Function to fetch user profile with retry logic
  const fetchUserProfile = async (userId: string, role: string, retryCount = 3, delay = 1000) => {
    try {
      console.log(`Fetching profile for user ${userId} with role ${role}`)

      // Determine which table to query based on role
      let table = "profiles" // Default fallback

      if (role === "developer" || role === "developer_expert") {
        table = "devs"
      } else if (role === "vibe-coder" || role === "vibe_coder") {
        table = "vibe_coders"
      } else if (role === "agency") {
        table = "agency_profiles"
      }

      console.log(`Querying ${table} table`)

      // Try to get profile from the appropriate table
      const { data: profile, error } = await supabase
        .from(table)
        .select("*")
        .eq(table === "profiles" ? "id" : "user_id", userId)
        .single()

      if (error) {
        // If the table doesn't exist or no rows returned, try the profiles table as fallback
        if (error.code === "PGRST116" || error.message.includes("does not exist")) {
          console.log(`No profile found in ${table}, trying profiles table`)

          // Try the legacy profiles table
          const { data: legacyProfile, error: legacyError } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", userId)
            .single()

          if (legacyError) {
            // If we have retries left and it's a network error, retry
            if (
              retryCount > 0 &&
              (legacyError.message.includes("Failed to fetch") || legacyError.code === "PGRST301")
            ) {
              console.log(`Retrying profile fetch. Attempts left: ${retryCount}`)
              await new Promise((resolve) => setTimeout(resolve, delay))
              return fetchUserProfile(userId, role, retryCount - 1, delay * 1.5)
            }

            // If it's a "no rows returned" error or table doesn't exist, return null
            if (legacyError.code === "PGRST116" || legacyError.message.includes("does not exist")) {
              console.warn("No profile found for user:", userId)
              return null
            }

            throw legacyError
          }

          return legacyProfile
        }

        // If we have retries left and it's a network error, retry
        if (retryCount > 0 && (error.message.includes("Failed to fetch") || error.code === "PGRST301")) {
          console.log(`Retrying profile fetch. Attempts left: ${retryCount}`)
          await new Promise((resolve) => setTimeout(resolve, delay))
          return fetchUserProfile(userId, role, retryCount - 1, delay * 1.5)
        }

        throw error
      }

      return profile
    } catch (error) {
      console.error("Error fetching profile:", error)
      return null
    }
  }

  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      try {
        setIsLoading(true)
        console.log("Getting initial session")

        // Get current session
        const {
          data: { session },
        } = await supabase.auth.getSession()

        if (session) {
          console.log("Session found:", session.user.id)

          // Get user role from metadata
          const role = session.user.user_metadata?.role || "vibe-coder"

          // Get user profile from database with retry logic
          const profile = await fetchUserProfile(session.user.id, role)

          // Set user state
          setUser({
            id: session.user.id,
            email: session.user.email || "",
            fullName: profile?.full_name || session.user.user_metadata.full_name || "",
            role: profile?.role || role,
            profileCompleted: profile?.profile_completed || false,
          })

          console.log("User state set:", {
            id: session.user.id,
            email: session.user.email || "",
            fullName: profile?.full_name || session.user.user_metadata.full_name || "",
            role: profile?.role || role,
            profileCompleted: profile?.profile_completed || false,
          })
        } else {
          console.log("No session found")
        }
      } catch (error) {
        console.error("Error getting initial session:", error)
        // Don't show toast here as it might appear on every page load
      } finally {
        setIsLoading(false)
      }
    }

    getInitialSession()

    // Set up auth state change listener
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log("Auth state changed:", event)

      if (session) {
        try {
          // Get user role from metadata
          const role = session.user.user_metadata?.role || "vibe-coder"

          // Get user profile from database with retry logic
          const profile = await fetchUserProfile(session.user.id, role)

          // Set user state
          setUser({
            id: session.user.id,
            email: session.user.email || "",
            fullName: profile?.full_name || session.user.user_metadata.full_name || "",
            role: profile?.role || role,
            profileCompleted: profile?.profile_completed || false,
          })
        } catch (error) {
          console.error("Error in auth state change:", error)
        }
      } else {
        setUser(null)
      }

      setIsLoading(false)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const signOut = async () => {
    try {
      await supabase.auth.signOut()
      router.push("/")
      router.refresh()
    } catch (error) {
      console.error("Error signing out:", error)
      toast({
        title: "Sign Out Error",
        description: "There was a problem signing out. Please try again.",
        variant: "destructive",
      })
    }
  }

  return <AuthContext.Provider value={{ user, isLoading, signOut }}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used inside AuthProvider")
  }
  return context
}
