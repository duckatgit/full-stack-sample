"use client"

import type React from "react"
import { usePathname, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/components/providers/auth-provider"
import { LayoutDashboard, FolderKanban, Users, MessageSquare, Settings, CheckSquare } from "lucide-react"
import Link from "next/link"
import { useState, useEffect } from "react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ChevronDown, PlusCircle } from "lucide-react"
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface NavItem {
  title: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  role?: "vibe-coder" | "developer" | null
}

function ProjectSelector() {
  const [projects, setProjects] = useState<any[]>([])
  const [selectedProject, setSelectedProject] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [userRole, setUserRole] = useState<string | null>(null)
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClientComponentClient()
  const { user } = useAuth()

  useEffect(() => {
    async function fetchProjects() {
      try {
        setLoading(true)
        const {
          data: { user },
        } = await supabase.auth.getUser()
        if (!user) {
          setLoading(false)
          return
        }

        // Get user role from profiles table
        let userRole = null
        try {
          // First check if the profiles table exists
          const { error: tableCheckError } = await supabase.from("profiles").select("id").limit(1)

          // If the profiles table exists, get the user role
          if (!tableCheckError) {
            const { data: userProfile, error: profileError } = await supabase
              .from("profiles")
              .select("role")
              .eq("id", user.id)
              .single()

            if (!profileError && userProfile) {
              userRole = userProfile.role
            }
          }
        } catch (error) {
          console.error("Error checking profiles table:", error)
        }

        // If we couldn't get the role from profiles, try to get it from user metadata
        if (!userRole && user.user_metadata?.role) {
          userRole = user.user_metadata.role
        }

        // Default to "vibe-coder" if we still don't have a role
        userRole = userRole || "vibe-coder"
        setUserRole(userRole)

        // First check if the vibe_projects table exists
        let projectsTableExists = false
        try {
          const { data: tableCheck, error: tableCheckError } = await supabase
            .from("vibe_projects")
            .select("id")
            .limit(1)

          projectsTableExists = !tableCheckError
        } catch (error) {
          console.log("Error checking projects table:", error)
        }

        if (!projectsTableExists) {
          console.log("Projects table does not exist yet")
          setError("Projects feature not available")
          setLoading(false)
          return
        }

        // Different logic based on user role
        if (userRole === "vibe-coder") {
          // For vibe-coders: Get projects they created
          // Get the vibe_coder ID from the vibe_coders table
          const { data: vibeCoder, error: vibeCoderError } = await supabase
            .from("vibe_coders")
            .select("id")
            .eq("user_id", user.id)
            .single()

          if (vibeCoderError || !vibeCoder) {
            console.error("Error fetching vibe_coder:", vibeCoderError)
            setError("Couldn't load projects")
            setLoading(false)
            return
          }

          // If the table exists, proceed with fetching projects
          const { data, error } = await supabase
            .from("vibe_projects")
            .select("id, project_name")
            .eq("vibe_coder_id", vibeCoder.id)
            .order("created_at", { ascending: false })

          if (error) {
            console.error("Error fetching projects:", error)
            setError("Couldn't load projects")
            return
          }

          setProjects(data || [])
          if (data && data.length > 0) {
            setSelectedProject(data[0]) // Select the most recent project by default
          }
        } else if (userRole === "developer") {
          // For developers: Get projects they are assigned to as collaborators
          const { data, error } = await supabase
            .from("project_collaborators")
            .select(`
            project_id,
            vibe_projects(id, project_name)
          `)
            .eq("developer_id", user.id)
            .order("created_at", { ascending: false })

          if (error) {
            console.error("Error fetching assigned projects:", error)
            setError("Couldn't load assigned projects")
            return
          }

          // Transform the data to match the expected format
          const assignedProjects =
            data?.map((item) => ({
              id: item.vibe_projects.id,
              project_name: item.vibe_projects.project_name,
            })) || []

          setProjects(assignedProjects)
          if (assignedProjects.length > 0) {
            setSelectedProject(assignedProjects[0]) // Select the most recent project by default
          }
        }
      } catch (error) {
        console.error("Error:", error)
        setError("An unexpected error occurred")
      } finally {
        setLoading(false)
      }
    }

    fetchProjects()
  }, [supabase])

  const handleProjectChange = (project) => {
    setSelectedProject(project)
    // You could dispatch an event or use context to update the dashboard view
    router.push(`/dashboard/projects/${project.id}`)
  }

  const handleAddNewProject = () => {
    router.push("/create-project")
  }

  // Determine what text to show in the dropdown button
  const getButtonText = () => {
    if (loading) {
      return "Loading projects..."
    }

    if (selectedProject?.project_name) {
      return selectedProject.project_name
    }

    if (projects.length === 0) {
      return userRole === "developer" ? "No assigned projects" : "Create your first project"
    }

    return "Select a project"
  }

  const buttonText = getButtonText()

  return (
    <DropdownMenu>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="w-full justify-between mb-4 truncate">
                <div className="flex items-center gap-2 truncate">
                  <FolderKanban className="h-4 w-4 flex-shrink-0" />
                  <span className="truncate">{buttonText}</span>
                </div>
                <ChevronDown className="h-4 w-4 opacity-50 flex-shrink-0 ml-2" />
              </Button>
            </DropdownMenuTrigger>
          </TooltipTrigger>
          {buttonText.length > 20 && (
            <TooltipContent>
              <p>{buttonText}</p>
            </TooltipContent>
          )}
        </Tooltip>
      </TooltipProvider>
      <DropdownMenuContent align="start" className="w-56 bg-white">
        {projects.length > 0 ? (
          projects.map((project) => (
            <DropdownMenuItem
              key={project.id}
              onClick={() => handleProjectChange(project)}
              className="cursor-pointer truncate"
            >
              {project.project_name}
            </DropdownMenuItem>
          ))
        ) : (
          <DropdownMenuItem disabled className="truncate">
            {error || "No projects found"}
          </DropdownMenuItem>
        )}
        {userRole === "vibe-coder" && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleAddNewProject} className="cursor-pointer">
              <PlusCircle className="mr-2 h-4 w-4" />
              <span>Add new project</span>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function DashboardNav() {
  const pathname = usePathname()
  const { user } = useAuth()
  const role = user?.role

  const navItems = [
    {
      title: "Overview",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "My Tasks",
      href: "/dashboard/tasks",
      icon: CheckSquare,
    },
    {
      title: "Chat",
      href: "/dashboard/messages",
      icon: MessageSquare,
    },
    {
      title: "My Developers",
      href: "/dashboard/developers",
      icon: Users,
      role: "vibe-coder",
    },
    {
      title: "Settings",
      href: "/dashboard/settings",
      icon: Settings,
    },
  ]

  const filteredNavItems = navItems.filter((item) => !item.role || item.role === role)

  // Ensure component is always visible on desktop
  return (
    <nav className="flex flex-col items-start px-2 py-4 !block !visible">
      <ProjectSelector />
      {filteredNavItems.map((item, index) => (
        <Button
          key={index}
          variant={pathname === item.href ? "secondary" : "ghost"}
          className="justify-start gap-2 mb-1 w-full"
          asChild
        >
          <Link href={item.href}>
            <item.icon className="h-4 w-4" />
            {item.title}
          </Link>
        </Button>
      ))}
    </nav>
  )
}
