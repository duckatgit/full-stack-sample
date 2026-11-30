"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ExternalLink, Clock } from "lucide-react"
import { toast } from "@/components/ui/use-toast"

// Mock available tasks
const availableTasks = [
  {
    id: "task1",
    title: "Implement responsive design for landing page",
    description:
      "The landing page doesn't look good on mobile devices. Need to implement responsive design to ensure it works well on all screen sizes.",
    platform: "loveable",
    projectUrl: "https://loveable.ai/projects/xyz789",
    urgency: "medium",
    submittedAt: "2023-11-15T09:15:00Z",
    client: {
      id: "client1",
      name: "Alex Johnson",
      avatar: "/placeholder.svg?height=40&width=40",
    },
  },
  {
    id: "task2",
    title: "Fix CSS layout issues on product page",
    description:
      "The product page has layout issues on certain screen sizes. Need to fix the CSS to ensure proper display.",
    platform: "v0",
    projectUrl: "https://v0.dev/project/ghi789",
    urgency: "high",
    submittedAt: "2023-11-14T16:45:00Z",
    client: {
      id: "client2",
      name: "Sarah Miller",
      avatar: "/placeholder.svg?height=40&width=40",
    },
  },
  {
    id: "task3",
    title: "Optimize database queries for better performance",
    description: "The application is slow when loading data. Need to optimize database queries to improve performance.",
    platform: "replit",
    projectUrl: "https://replit.com/@username/project-name",
    urgency: "low",
    submittedAt: "2023-11-14T16:45:00Z",
    client: {
      id: "client3",
      name: "Michael Chen",
      avatar: "/placeholder.svg?height=40&width=40",
    },
  },
]

export function DeveloperQueue() {
  const [acceptingTask, setAcceptingTask] = React.useState<string | null>(null)

  const handleAcceptTask = async (taskId: string) => {
    setAcceptingTask(taskId)

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500))

      toast({
        title: "Task accepted",
        description: "You've successfully accepted this task. You can now start working on it.",
      })

      // In a real app, we would update the task status and redirect to the collaboration page
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to accept task. Please try again.",
        variant: "destructive",
      })
    } finally {
      setAcceptingTask(null)
    }
  }

  const getUrgencyBadge = (urgency: string) => {
    switch (urgency) {
      case "high":
        return <Badge className="bg-red-500/10 text-red-500">High Priority</Badge>
      case "medium":
        return <Badge className="bg-orange-500/10 text-orange-500">Medium Priority</Badge>
      case "low":
        return <Badge className="bg-green-500/10 text-green-500">Low Priority</Badge>
      default:
        return null
    }
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Available Tasks</h2>

      {availableTasks.map((task) => (
        <Card key={task.id}>
          <CardContent className="p-6">
            <div className="flex flex-col space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {getUrgencyBadge(task.urgency)}
                <span className="text-sm text-muted-foreground">Platform: {task.platform}</span>
                <span className="text-sm text-muted-foreground">
                  <Clock className="inline h-4 w-4 mr-1" />
                  {new Date(task.submittedAt).toLocaleString()}
                </span>
              </div>

              <div>
                <h3 className="text-lg font-semibold">{task.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={task.client.avatar} alt={task.client.name} />
                    <AvatarFallback>{task.client.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium">{task.client.name}</span>
                </div>

                <div className="flex gap-2">
                  <Button onClick={() => handleAcceptTask(task.id)} disabled={acceptingTask === task.id}>
                    {acceptingTask === task.id ? (
                      <>
                        <svg
                          className="mr-2 h-4 w-4 animate-spin"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                        Accepting...
                      </>
                    ) : (
                      "Accept Task"
                    )}
                  </Button>
                  <a href={task.projectUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm">
                      <ExternalLink className="mr-2 h-4 w-4" />
                      View Project
                    </Button>
                  </a>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
