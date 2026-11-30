"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { Loader2 } from "lucide-react"
import { supabase } from "@/lib/supabase"

// Helper function to check if a path is a public path
function isPublicPath(path: string): boolean {
  return (
    path === "/" ||
    path === "/terms" ||
    path === "/privacy" ||
    path === "/faq" ||
    path === "/cookies" ||
    path === "/about" ||
    path === "/contact" ||
    path === "/blog" ||
    path === "/pricing" ||
    path === "/demo" ||
    path === "/for-developers" ||
    path === "/signup-dev" ||
    path === "/vibe-coder-signup" ||
    path === "/create-profile" ||
    path === "/unauthorized" ||
    path.startsWith("/auth/")
  )
}

// Helper function to check if a path is an onboarding path
function isOnboardingPath(path: string): boolean {
  return (
    path === "/onboarding" ||
    path === "/onboarding/developer" ||
    path === "/onboarding/vibe-coder" ||
    path === "/onboarding/agency" ||
    path === "/onboarding/role-selection"
  )
}

export function SessionChecker() {
  const [isChecking, setIsChecking] = useState(true)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    const checkSession = async () => {
      try {
        console.log("Checking session for path:", pathname)

        // Skip session check for public paths and onboarding paths
        if (isPublicPath(pathname) || isOnboardingPath(pathname)) {
          console.log("On public or onboarding path, skipping session check")
          setIsChecking(false)
          return
        }

        // Check if user is already authenticated - get session first
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession()

        if (sessionError) {
          console.error("Session error:", sessionError)
          if (!isPublicPath(pathname)) {
            router.push("/auth/login")
          }
          setIsChecking(false)
          return
        }

        const session = sessionData.session

        if (!session) {
          console.log("No session found, redirecting to login")
          if (!isPublicPath(pathname)) {
            router.push("/auth/login")
          }
          setIsChecking(false)
          return
        }

        console.log("Session found:", session.user.id)

        // Get user data
        const { data: userData, error: userError } = await supabase.auth.getUser()

        if (userError) {
          console.error("User error:", userError)
          if (!isPublicPath(pathname)) {
            router.push("/auth/login")
          }
          setIsChecking(false)
          return
        }

        if (!userData.user) {
          console.log("No user found, redirecting to login")
          if (!isPublicPath(pathname)) {
            router.push("/auth/login")
          }
          setIsChecking(false)
          return
        }

        console.log("User found:", userData.user.id)

        // Get role from user metadata
        const role = userData.user.user_metadata?.role || "vibe-coder"
        console.log("User role:", role)

        // Simple role-based routing without additional profile checks
        if (pathname.startsWith("/expert-dashboard") && role !== "developer" && role !== "developer_expert") {
          console.log("User is not a developer, redirecting to vibe-coder dashboard")
          router.push("/vibe-coder-dashboard")
        } else if (
          pathname.startsWith("/vibe-coder-dashboard") &&
          (role === "developer" || role === "developer_expert")
        ) {
          console.log("User is a developer, redirecting to expert dashboard")
          router.push("/expert-dashboard")
        } else {
          console.log("User is on the correct dashboard")
        }

        setIsChecking(false)
      } catch (error) {
        console.error("Error checking session:", error)
        if (!isPublicPath(pathname)) {
          router.push("/auth/login")
        }
        setIsChecking(false)
      } finally {
        setIsChecking(false)
      }
    }

    checkSession()
  }, [router, pathname])

  if (isChecking && !isPublicPath(pathname) && !isOnboardingPath(pathname)) {
    return (
      <div className="flex justify-center py-4">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    )
  }

  return null
}
