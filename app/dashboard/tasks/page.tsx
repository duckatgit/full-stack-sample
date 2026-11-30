"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus } from "lucide-react"
import { useSupabase } from "@/components/providers/supabase-provider"
import { useAuth } from "@/components/providers/auth-provider"
import { TaskList } from "@/components/tasks/task-list"

export default function TasksPage() {
  const router = useRouter()
  const { supabase } = useSupabase()
  const { user } = useAuth()
  const [tasks, setTasks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState("all")
  const [selectedProject, setSelectedProject] = useState<any>(null)

  // First, get the selected project
  useEffect(() => {
    if (!user) return

    async function getSelectedProject() {
      try {
        // Get the vibe_coder ID
        const { data: vibeCoder, error: vibeCoderError } = await supabase
          .from("vibe_coders")
          .select("id")
          .eq("user_id", user.id)
          .single()

        if (vibeCoderError || !vibeCoder) {
          console.error("Error fetching vibe_coder:", vibeCoderError)
          return null
        }

        // Get the most recent project
        const { data: projects, error: projectsError } = await supabase
          .from("vibe_projects")
          .select("*")
          .eq("vibe_coder_id", vibeCoder.id)
          .order("created_at", { ascending: false })
          .limit(1)

        if (projectsError) {
          console.error("Error fetching projects:", projectsError)
          return null
        }

        if (projects && projects.length > 0) {
          setSelectedProject(projects[0])
          return projects[0]
        }

        return null
      } catch (err) {
        console.error("Error getting selected project:", err)
        return null
      }
    }

    getSelectedProject()
  }, [user, supabase])

  // Then, fetch tasks for the selected project
  useEffect(() => {
    if (!user || !selectedProject) return

    async function fetchTasks() {
      setLoading(true)
      setError(null)

      try {
        // Fetch tasks from Supabase for the selected project
        const { data, error } = await supabase
          .from("tasks")
          .select("*")
          .eq("project_id", selectedProject.id)
          .order("created_at", { ascending: false })

        if (error) {
          throw error
        }

        setTasks(data || [])
      } catch (err: any) {
        console.error("Error fetching tasks:", err)
        setError(err.message)

        // If the error is about missing tables, try to set up the database
        if (err.message.includes("does not exist")) {
          try {
            await setupDatabase()
            // Try fetching again after setup
            const { data } = await supabase
              .from("tasks")
              .select("*")
              .eq("project_id", selectedProject.id)
              .order("created_at", { ascending: false })

            setTasks(data || [])
            setError(null)
          } catch (setupErr: any) {
            console.error("Error setting up database:", setupErr)
            setError(`Failed to set up database: ${setupErr.message}`)
          }
        }
      } finally {
        setLoading(false)
      }
    }

    fetchTasks()
  }, [user, supabase, selectedProject])

  async function setupDatabase() {
    // Call the API route to set up the database tables
    const response = await fetch("/api/setup-database", {
      method: "POST",
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || "Failed to set up database")
    }

    return await response.json()
  }

  const filteredTasks = tasks.filter((task) => {
    if (activeTab === "all") return true
    if (activeTab === "open") return task.status === "Open" || task.status === "open"
    if (activeTab === "in-progress") return task.status === "In Progress" || task.status === "in_progress"
    if (activeTab === "completed") return task.status === "Completed" || task.status === "completed"
    return true
  })

  return (
    <div className="container py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">
          {selectedProject ? `Tasks for ${selectedProject.project_name}` : "Tasks"}
        </h1>
        <Button onClick={() => router.push("/submit-tasks")}>
          <Plus className="mr-2 h-4 w-4" /> New Task
        </Button>
      </div>

      {!selectedProject && !loading ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-muted-foreground mb-4">You need to create a project first.</p>
              <Button onClick={() => router.push("/create-project")}>Create Project</Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4">
            <TabsTrigger value="all">All Tasks</TabsTrigger>
            <TabsTrigger value="open">Open</TabsTrigger>
            <TabsTrigger value="in-progress">In Progress</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            {loading ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="flex justify-center">
                    <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
                  </div>
                </CardContent>
              </Card>
            ) : error ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <p className="text-red-500 mb-4">{error}</p>
                    <Button onClick={setupDatabase}>Try to fix</Button>
                  </div>
                </CardContent>
              </Card>
            ) : filteredTasks.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <p className="text-muted-foreground mb-4">You don't have any tasks yet.</p>
                    <Button onClick={() => router.push("/submit-tasks")}>Create your first task</Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <TaskList tasks={filteredTasks} />
            )}
          </TabsContent>

          <TabsContent value="open" className="space-y-4">
            {!loading && !error && filteredTasks.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <p className="text-muted-foreground mb-4">You don't have any open tasks.</p>
                    <Button onClick={() => router.push("/submit-tasks")}>Create a task</Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <TaskList tasks={filteredTasks} />
            )}
          </TabsContent>

          <TabsContent value="in-progress" className="space-y-4">
            {!loading && !error && filteredTasks.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <p className="text-muted-foreground mb-4">You don't have any tasks in progress.</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <TaskList tasks={filteredTasks} />
            )}
          </TabsContent>

          <TabsContent value="completed" className="space-y-4">
            {!loading && !error && filteredTasks.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <p className="text-muted-foreground mb-4">You don't have any completed tasks.</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <TaskList tasks={filteredTasks} />
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}
