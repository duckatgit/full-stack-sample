"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Clock, DollarSign, ArrowRight, Calendar } from "lucide-react"
import { getProjectTasks } from "@/app/actions/project-actions"
import { useRouter } from "next/navigation"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface TaskListProps {
  projectId?: string
  limit?: number
}

export function TaskList({ projectId, limit }: TaskListProps) {
  const router = useRouter()
  const [tasks, setTasks] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchTasks = async () => {
      if (!projectId) return

      setIsLoading(true)
      try {
        const result = await getProjectTasks(projectId)
        if (result.success) {
          // If limit is provided, only show that many tasks
          const limitedTasks = limit ? result.data.slice(0, limit) : result.data
          setTasks(limitedTasks)
        }
      } catch (error) {
        console.error("Error fetching tasks:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchTasks()
  }, [projectId, limit])

  const getPriorityBadge = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case "high":
        return (
          <Badge variant="destructive" className="ml-2">
            High
          </Badge>
        )
      case "medium":
        return (
          <Badge variant="default" className="ml-2 bg-orange-500">
            Medium
          </Badge>
        )
      case "low":
        return (
          <Badge variant="outline" className="ml-2">
            Low
          </Badge>
        )
      default:
        return null
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
      case "open":
        return <Badge variant="outline">Open</Badge>
      case "assigned":
        return <Badge variant="secondary">Assigned</Badge>
      case "in progress":
        return (
          <Badge variant="default" className="bg-blue-500">
            In Progress
          </Badge>
        )
      case "review":
        return (
          <Badge variant="default" className="bg-purple-500">
            Review
          </Badge>
        )
      case "completed":
        return (
          <Badge variant="default" className="bg-green-500">
            Completed
          </Badge>
        )
      case "cancelled":
        return <Badge variant="destructive">Cancelled</Badge>
      default:
        return <Badge variant="outline">{status || "Unknown"}</Badge>
    }
  }

  // Format date to a more readable format
  const formatDate = (dateString: string) => {
    if (!dateString) return ""
    const date = new Date(dateString)
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date)
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="overflow-hidden">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div>
                  <Skeleton className="h-5 w-40 mb-1" />
                  <Skeleton className="h-4 w-24" />
                </div>
                <Skeleton className="h-8 w-8 rounded-full" />
              </div>
            </CardHeader>
            <CardContent>
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-2/3 mb-4" />
              <div className="flex flex-wrap gap-4">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-20" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (tasks.length === 0) {
    return (
      <div className="text-center p-8 border border-dashed rounded-lg">
        <p className="text-muted-foreground mb-4">No tasks found for this project.</p>
        <Button onClick={() => router.push("/submit-tasks")}>Create Your First Task</Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {tasks.map((task) => (
        <Card key={task.id} className="overflow-hidden hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="flex items-center text-lg">
                  {task.title}
                  {getPriorityBadge(task.priority)}
                </CardTitle>
                <CardDescription className="flex items-center gap-2 mt-1">
                  {getStatusBadge(task.status)}
                  {task.created_at && (
                    <span className="flex items-center text-xs">
                      <Calendar className="h-3 w-3 mr-1" />
                      {formatDate(task.created_at)}
                    </span>
                  )}
                </CardDescription>
              </div>

              {task.assigned_developer && (
                <Avatar className="h-8 w-8">
                  <AvatarImage
                    src={task.assigned_developer.avatar_url || "/placeholder.svg?height=32&width=32&query=user"}
                    alt={task.assigned_developer.name}
                  />
                  <AvatarFallback>{task.assigned_developer.name?.charAt(0) || "D"}</AvatarFallback>
                </Avatar>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{task.description}</p>
            <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
              <div className="flex items-center">
                <Clock className="h-3 w-3 mr-1" />
                {task.estimated_time_hours} hours
              </div>
              {task.estimated_cost_usd && (
                <div className="flex items-center">
                  <DollarSign className="h-3 w-3 mr-1" />${task.estimated_cost_usd}
                </div>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="ml-auto p-0 h-6"
                onClick={() => router.push(`/dashboard/tasks/${task.id}`)}
              >
                View Details <ArrowRight className="h-3 w-3 ml-1" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
