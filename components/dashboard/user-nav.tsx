"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAuth } from "@/components/providers/auth-provider"
import { useRouter } from "next/navigation"
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs"
import { useState, useEffect } from "react"

export function UserNav() {
  const { user } = useAuth()
  const router = useRouter()
  const supabase = createClientComponentClient()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [userProfile, setUserProfile] = useState<any>(null)

  useEffect(() => {
    // Fetch additional user profile data if needed
    const fetchUserProfile = async () => {
      if (!user) return

      try {
        // You can fetch additional profile data here if needed
        setUserProfile({
          ...user,
          displayName:
            user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email?.split("@")[0] || "User",
        })
      } catch (error) {
        console.error("Error fetching user profile:", error)
      }
    }

    fetchUserProfile()
  }, [user, supabase])

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true)
      await supabase.auth.signOut()
      router.push("/")
    } catch (error) {
      console.error("Error logging out:", error)
    } finally {
      setIsLoggingOut(false)
    }
  }

  // Get user initials for avatar fallback
  const getUserInitials = () => {
    if (!user) return "U"

    const name = user.user_metadata?.full_name || user.user_metadata?.name || user.email || ""
    if (!name) return "U"

    // Get initials from name parts
    const nameParts = name.split(/\s+/)
    if (nameParts.length >= 2) {
      return `${nameParts[0][0]}${nameParts[1][0]}`.toUpperCase()
    }

    // If only one name part or email
    return name[0].toUpperCase()
  }

  // Get role emoji
  const getRoleEmoji = () => {
    if (!user?.role) return "👤"

    switch (user.role.toLowerCase()) {
      case "vibe-coder":
        return "🎨"
      case "developer":
        return "💻"
      case "agency":
        return "🏢"
      default:
        return "👤"
    }
  }

  // Format role name
  const formatRoleName = () => {
    if (!user?.role) return "User"

    // Convert snake_case or kebab-case to Title Case
    return user.role
      .replace(/[-_]/g, " ")
      .replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase())
  }

  // Ensure component is always visible
  return (
    <div className="!block !visible">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="relative h-8 w-8 rounded-full">
            <Avatar className="h-8 w-8">
              {user?.user_metadata?.avatar_url ? (
                <AvatarImage
                  src={user.user_metadata.avatar_url || "/placeholder.svg"}
                  alt={user?.user_metadata?.name || user?.email || "User"}
                />
              ) : null}
              <AvatarFallback className="bg-primary text-primary-foreground">
                {user?.user_metadata?.name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="end" forceMount>
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">{user?.user_metadata?.name || user?.email || "User"}</p>
              <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
              {user?.role && (
                <div className="mt-1 inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold">
                  {user?.role === "vibe-coder"
                    ? "🎨 Vibe Coder"
                    : user?.role === "developer"
                      ? "💻 Developer"
                      : user?.role}
                </div>
              )}
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => router.push("/dashboard")}>Dashboard</DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/dashboard/settings")}>Settings</DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled={isLoggingOut} onClick={handleLogout}>
            {isLoggingOut ? "Logging out..." : "Log out"}
            <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
