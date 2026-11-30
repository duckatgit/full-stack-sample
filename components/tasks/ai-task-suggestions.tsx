"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loader2, Clock, DollarSign, Plus } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useSupabase } from "@/components/providers/supabase-provider"
import { useAuth } from "@/components/providers/auth-provider"

interface Task {
  id: string
  title: string
  description: string
  estimatedHours: number
  skills: string[]
}

interface AiTaskSuggestionsProps {
  onAddTask: (task: { title: string; description: string }) => void
}

export function AiTaskSuggestions({ onAddTask }: AiTaskSuggestionsProps) {
  const [isLoading, setIsLoading] = useState(true)
  const [suggestions, setSuggestions] = useState<Task[]>([])
  const { supabase } = useSupabase()
  const { user } = useAuth()

  useEffect(() => {
    async function fetchSuggestions() {
      if (!user) return

      setIsLoading(true)
      try {
        // First try to fetch the user's projects to generate relevant suggestions
        const { data: projects } = await supabase
          .from("projects")
          .select("name, description, project_type, stack")
          .eq("owner_id", user.id)
          .order("created_at", { ascending: false })
          .limit(3)

        // Generate AI suggestions based on projects
        // For now, we'll simulate this with static data
        const generatedSuggestions = generateSuggestions(projects || [])
        setSuggestions(generatedSuggestions)
      } catch (error) {
        console.error("Error fetching task suggestions:", error)
        // Fallback to default suggestions
        setSuggestions(getDefaultSuggestions())
      } finally {
        setIsLoading(false)
      }
    }

    fetchSuggestions()
  }, [user, supabase])

  function generateSuggestions(projects: any[]): Task[] {
    if (!projects || projects.length === 0) {
      return getDefaultSuggestions()
    }

    // In a real app, this would call your AI service
    // For now, we'll generate suggestions based on the project data
    return projects
      .flatMap((project) => {
        const suggestions: Task[] = []

        // Generate a suggestion based on project type
        if (project.project_type === "web") {
          suggestions.push({
            id: `${project.name}-1`,
            title: `Implement responsive design for ${project.name}`,
            description: `Create responsive layouts for ${project.name} that work well on mobile, tablet, and desktop devices. Ensure all UI components adapt appropriately to different screen sizes.`,
            estimatedHours: 6,
            skills: ["CSS", "Responsive Design", "Frontend"],
          })
        } else if (project.project_type === "mobile") {
          suggestions.push({
            id: `${project.name}-1`,
            title: `Add push notifications to ${project.name}`,
            description: `Implement push notification functionality for ${project.name} mobile app. Include user permission handling, notification management, and custom notification content.`,
            estimatedHours: 8,
            skills: ["Mobile Development", "Push Notifications"],
          })
        }

        // Generate a suggestion based on tech stack
        if (project.stack && project.stack.includes("React")) {
          suggestions.push({
            id: `${project.name}-2`,
            title: `Optimize React component performance in ${project.name}`,
            description: `Review and optimize React components in ${project.name} to improve rendering performance. Implement memoization, reduce unnecessary re-renders, and optimize state management.`,
            estimatedHours: 5,
            skills: ["React", "Performance Optimization", "Frontend"],
          })
        }

        return suggestions.slice(0, 2) // Limit to 2 suggestions per project
      })
      .slice(0, 3) // Limit to 3 suggestions total
  }

  function getDefaultSuggestions(): Task[] {
    return [
      {
        id: "default-1",
        title: "Set up authentication system",
        description:
          "Implement a secure authentication system with login, registration, password reset, and email verification functionality.",
        estimatedHours: 8,
        skills: ["Authentication", "Security", "Backend"],
      },
      {
        id: "default-2",
        title: "Create responsive dashboard UI",
        description:
          "Design and implement a responsive dashboard interface with charts, tables, and interactive components that work well on all devices.",
        estimatedHours: 6,
        skills: ["UI/UX", "Frontend", "Responsive Design"],
      },
      {
        id: "default-3",
        title: "Implement API integration",
        description:
          "Connect the application to external APIs for data retrieval and processing. Implement proper error handling and data caching.",
        estimatedHours: 5,
        skills: ["API Integration", "Backend", "Data Processing"],
      },
    ]
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-8 border rounded-lg bg-muted/30">
        <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
        <p className="text-sm text-muted-foreground">Generating AI task suggestions...</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h3 className="text-lg font-medium">AI-Suggested Tasks</h3>
        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
          VibeAlong AI
        </Badge>
      </div>
      <p className="text-sm text-muted-foreground">
        Our AI has analyzed your project and suggests these tasks to help you move forward:
      </p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {suggestions.map((task) => (
          <Card key={task.id} className="overflow-hidden border-2 hover:border-primary/50 transition-all">
            <CardContent className="p-0">
              <div className="p-4">
                <h4 className="font-medium line-clamp-2 mb-2">{task.title}</h4>
                <p className="text-sm text-muted-foreground line-clamp-3 mb-3">{task.description}</p>
                <div className="flex flex-wrap gap-1 mb-3">
                  {task.skills.map((skill) => (
                    <Badge key={skill} variant="secondary" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                </div>
                <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
                  <div className="flex items-center">
                    <Clock className="h-3 w-3 mr-1" />
                    <span>{task.estimatedHours} hours</span>
                  </div>
                  <div className="flex items-center">
                    <DollarSign className="h-3 w-3 mr-1" />
                    <span>${task.estimatedHours * 50}</span>
                  </div>
                </div>
              </div>
              <div className="border-t p-3">
                <Button
                  variant="default"
                  className="w-full justify-center"
                  onClick={() => onAddTask({ title: task.title, description: task.description })}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Use This Task
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
