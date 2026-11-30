"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "@/components/ui/use-toast"
import { Loader2, Plus, Clock, DollarSign, AlertCircle } from "lucide-react"
import { createTask } from "@/app/actions/project-actions"
import { Label } from "@/components/ui/label"

interface SimplifiedTaskFormProps {
  projectId: string
}

export function SimplifiedTaskForm({ projectId }: SimplifiedTaskFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form state
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [priority, setPriority] = useState("")
  const [timeEstimate, setTimeEstimate] = useState("")
  const [budget, setBudget] = useState("")

  // Form errors
  const [errors, setErrors] = useState({
    title: "",
    description: "",
    priority: "",
    timeEstimate: "",
  })

  const validateForm = () => {
    const newErrors = {
      title: "",
      description: "",
      priority: "",
      timeEstimate: "",
    }

    let isValid = true

    if (!title || title.length < 2) {
      newErrors.title = "Task title must be at least 2 characters."
      isValid = false
    }

    if (!description || description.length < 10) {
      newErrors.description = "Description must be at least 10 characters."
      isValid = false
    }

    if (!priority) {
      newErrors.priority = "Please select a priority level."
      isValid = false
    }

    if (!timeEstimate) {
      newErrors.timeEstimate = "Please provide a time estimate."
      isValid = false
    }

    setErrors(newErrors)
    return isValid
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    setIsSubmitting(true)

    try {
      const result = await createTask({
        title,
        description,
        priority,
        timeEstimate,
        budget,
        projectId,
      })

      if (result.success) {
        toast({
          title: "Task submitted",
          description: "Your task has been submitted successfully.",
        })

        // Reset form
        setTitle("")
        setDescription("")
        setPriority("")
        setTimeEstimate("")
        setBudget("")

        // Navigate to task details
        router.push(`/dashboard/tasks/${result.taskId}/summary`)
        router.refresh()
      } else {
        toast({
          title: "Error",
          description: result.message,
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="border-2 border-muted">
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <CardTitle>Submit a New Task</CardTitle>
          <CardDescription>Describe what you need help with and our developers will assist you.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title" className={errors.title ? "text-destructive" : ""}>
              Task Title <span className="text-destructive">*</span>
            </Label>
            <Input
              id="title"
              placeholder="E.g., Implement user authentication"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={errors.title ? "border-destructive" : ""}
            />
            {errors.title && (
              <div className="flex items-center text-destructive text-xs mt-1">
                <AlertCircle className="h-3 w-3 mr-1" />
                {errors.title}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className={errors.description ? "text-destructive" : ""}>
              Task Description <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="description"
              placeholder="Provide detailed information about what needs to be done..."
              className={`min-h-[120px] ${errors.description ? "border-destructive" : ""}`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            {errors.description && (
              <div className="flex items-center text-destructive text-xs mt-1">
                <AlertCircle className="h-3 w-3 mr-1" />
                {errors.description}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label htmlFor="priority" className={errors.priority ? "text-destructive" : ""}>
                Priority <span className="text-destructive">*</span>
              </Label>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger className={errors.priority ? "border-destructive" : ""}>
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
              {errors.priority && (
                <div className="flex items-center text-destructive text-xs mt-1">
                  <AlertCircle className="h-3 w-3 mr-1" />
                  {errors.priority}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="timeEstimate" className={errors.timeEstimate ? "text-destructive" : ""}>
                <div className="flex items-center">
                  <Clock className="h-3 w-3 mr-1" />
                  Time Estimate (hours) <span className="text-destructive">*</span>
                </div>
              </Label>
              <Input
                id="timeEstimate"
                type="number"
                min="0"
                placeholder="2"
                value={timeEstimate}
                onChange={(e) => setTimeEstimate(e.target.value)}
                className={errors.timeEstimate ? "border-destructive" : ""}
              />
              {errors.timeEstimate && (
                <div className="flex items-center text-destructive text-xs mt-1">
                  <AlertCircle className="h-3 w-3 mr-1" />
                  {errors.timeEstimate}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="budget">
                <div className="flex items-center">
                  <DollarSign className="h-3 w-3 mr-1" />
                  Budget (optional)
                </div>
              </Label>
              <Input id="budget" placeholder="$100" value={budget} onChange={(e) => setBudget(e.target.value)} />
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row gap-3 pt-6 border-t">
          <Button
            type="button"
            variant="outline"
            className="w-full sm:w-auto"
            onClick={() => router.back()}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button type="submit" className="w-full sm:w-auto sm:flex-1" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting...
              </>
            ) : (
              <>
                <Plus className="mr-2 h-4 w-4" /> Submit Task
              </>
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
