export const dynamic = "force-dynamic"

import { createClient } from "@/lib/supabase/server"
import { cookies } from "next/headers"
import { notFound, redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Clock, DollarSign, Calendar, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default async function TaskDetailPage({ params }: { params: { id: string } }) {
  const cookieStore = cookies()
  const supabase = createClient(cookieStore)

  // Get the current user session
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session) {
    redirect("/auth/login")
  }

  // Get the user's profile
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, role")
    .eq("id", session.user.id)
    .single()

  if (profileError || !profile) {
    redirect("/dashboard")
  }

  // Fetch the task
  const { data: task, error } = await supabase
    .from("tasks")
    .select(`
      id,
      title,
      description,
      priority,
      category,
      stack,
      key_points,
      suggested_steps,
      estimated_time_hours,
      estimated_cost_usd,
      status,
      vibe_coder_id,
      developer_id,
      created_at,
      updated_at,
      profiles!tasks_vibe_coder_id_fkey (
        id,
        full_name,
        email
      ),
      profiles!tasks_developer_id_fkey (
        id,
        full_name,
        email
      )
    `)
    .eq("id", params.id)
    .single()

  if (error || !task) {
    notFound()
  }

  // Check if the user has access to this task
  const isVibeCoder = profile.role === "vibe_coder" && task.vibe_coder_id === profile.id
  const isDeveloper = profile.role === "developer" && (task.developer_id === profile.id || task.status === "Open")

  if (!isVibeCoder && !isDeveloper && profile.role !== "admin") {
    redirect("/dashboard")
  }

  // Format the date
  const formattedDate = new Date(task.created_at).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })

  // Get the vibe coder and developer info
  const vibeCoder = task.profiles
  const developer = task.profiles

  const getPriorityBadge = (priority: string) => {
    switch (priority.toLowerCase()) {
      case "urgent":
        return <Badge className="bg-red-500 text-white">Urgent</Badge>
      case "high":
        return <Badge className="bg-orange-500 text-white">High</Badge>
      case "medium":
        return <Badge className="bg-yellow-500 text-white">Medium</Badge>
      case "low":
        return <Badge className="bg-green-500 text-white">Low</Badge>
      default:
        return <Badge>{priority}</Badge>
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "open":
        return <Badge className="bg-blue-500 text-white">Open</Badge>
      case "in progress":
        return <Badge className="bg-yellow-500 text-white">In Progress</Badge>
      case "review":
        return <Badge className="bg-purple-500 text-white">Review</Badge>
      case "completed":
        return <Badge className="bg-green-500 text-white">Completed</Badge>
      case "cancelled":
        return <Badge className="bg-red-500 text-white">Cancelled</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="outline" size="sm" asChild>
          <Link href="/dashboard/tasks">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Tasks
          </Link>
        </Button>
        {getStatusBadge(task.status)}
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-start mb-2">
            {getPriorityBadge(task.priority)}
            <Badge variant="outline">{task.category}</Badge>
          </div>
          <CardTitle className="text-2xl">{task.title}</CardTitle>
          <CardDescription>
            <div className="flex items-center mt-2">
              <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
              <span>Posted on {formattedDate}</span>
            </div>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-2">Description</h3>
            <p className="text-muted-foreground whitespace-pre-line">{task.description}</p>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-2">Tech Stack</h3>
            <div className="flex flex-wrap gap-2">
              {task.stack.map((tech) => (
                <Badge key={tech} variant="secondary" className="bg-secondary/50">
                  {tech}
                </Badge>
              ))}
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Task Details</h3>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Estimated Time:</span>
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span>
                      {task.estimated_time_hours} {task.estimated_time_hours === 1 ? "hour" : "hours"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Budget:</span>
                  <div className="flex items-center">
                    <DollarSign className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span>${task.estimated_cost_usd}</span>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-medium mb-2">Posted by:</h4>
                  <div className="flex items-center">
                    <Avatar className="h-8 w-8 mr-2">
                      <AvatarImage src={`https://avatar.vercel.sh/${vibeCoder.id}?size=32`} alt={vibeCoder.full_name} />
                      <AvatarFallback>{vibeCoder.full_name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">{vibeCoder.full_name}</p>
                      <p className="text-xs text-muted-foreground">{vibeCoder.email}</p>
                    </div>
                  </div>
                </div>

                {task.developer_id && (
                  <div>
                    <h4 className="font-medium mb-2">Assigned to:</h4>
                    <div className="flex items-center">
                      <Avatar className="h-8 w-8 mr-2">
                        <AvatarImage
                          src={`https://avatar.vercel.sh/${developer.id}?size=32`}
                          alt={developer.full_name}
                        />
                        <AvatarFallback>{developer.full_name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">{developer.full_name}</p>
                        <p className="text-xs text-muted-foreground">{developer.email}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Key Points</h3>

              {task.key_points && task.key_points.length > 0 ? (
                <ul className="space-y-2 list-disc pl-5">
                  {task.key_points.map((point, index) => (
                    <li key={index} className="text-muted-foreground">
                      {point}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground">No key points provided for this task.</p>
              )}

              <h3 className="text-lg font-semibold mt-6 mb-4">Suggested Steps</h3>

              {task.suggested_steps && Array.isArray(task.suggested_steps) && task.suggested_steps.length > 0 ? (
                <ol className="space-y-4 list-decimal pl-5">
                  {task.suggested_steps.map((step: any, index: number) => (
                    <li key={index} className="text-muted-foreground">
                      <span className="font-medium">{step.step}</span>
                      {step.description && <p className="mt-1">{step.description}</p>}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-muted-foreground">No suggested steps provided for this task.</p>
              )}
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-between">
          {profile.role === "developer" && task.status === "Open" && (
            <Button asChild className="w-full">
              <Link href={`/dashboard/developer/tasks`}>Browse More Tasks</Link>
            </Button>
          )}

          {profile.role === "developer" && task.developer_id === profile.id && (
            <Button asChild className="w-full">
              <Link href={`/collaboration/${task.id}`}>Start Working</Link>
            </Button>
          )}

          {profile.role === "vibe_coder" && (
            <Button asChild variant="outline" className="w-full">
              <Link href={`/dashboard/tasks`}>Manage Tasks</Link>
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  )
}
