export const dynamic = "force-dynamic"

import { Suspense } from "react"
import { getOpenTasks } from "@/app/actions/developer-task-actions"
import { DeveloperTaskBoard } from "@/components/tasks/developer-task-board"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Loader2 } from "lucide-react"
import { redirect } from "next/navigation"

async function TaskBoardContent() {
  const result = await getOpenTasks()

  if (!result.success) {
    if (result.message?.includes("must be logged in")) {
      redirect("/auth/login")
    }

    if (result.message?.includes("Only developers")) {
      redirect("/dashboard")
    }

    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="rounded-full bg-muted p-3 mb-4">
              <Loader2 className="h-6 w-6 text-muted-foreground animate-spin" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Error Loading Tasks</h3>
            <p className="text-muted-foreground max-w-md">
              {result.message || "There was an error loading the task board. Please try again later."}
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return <DeveloperTaskBoard initialTasks={result.data} />
}

function TaskBoardSkeleton() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {[...Array(6)].map((_, i) => (
        <Card key={i} className="flex flex-col h-full">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start mb-4">
              <Skeleton className="h-5 w-16" />
              <Skeleton className="h-5 w-20" />
            </div>
            <Skeleton className="h-6 w-full mb-2" />
            <Skeleton className="h-6 w-3/4 mb-4" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-2/3 mb-6" />

            <div className="flex flex-wrap gap-2 mb-6">
              <Skeleton className="h-5 w-16" />
              <Skeleton className="h-5 w-16" />
              <Skeleton className="h-5 w-16" />
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-full" />
            </div>

            <Skeleton className="h-10 w-full mt-4" />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export default function DeveloperTaskBoardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight mb-2">Available Tasks</h1>
        <p className="text-muted-foreground">
          Browse and claim available tasks from vibe coders. Once you claim a task, you'll be able to start working on
          it immediately.
        </p>
      </div>

      <Suspense fallback={<TaskBoardSkeleton />}>
        <TaskBoardContent />
      </Suspense>
    </div>
  )
}
