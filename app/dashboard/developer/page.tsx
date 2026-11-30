"use client"
export const dynamic = "force-dynamic"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DeveloperQueue } from "@/components/tasks/developer-queue"
import { TaskList } from "@/components/tasks/task-list"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

export default function DeveloperDashboardPage() {
  const [activeTab, setActiveTab] = useState("queue")

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Developer Dashboard</h1>
        <Button asChild>
          <Link href="/dashboard/developer/tasks">
            View Available Tasks
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>

      {/* Developer Screening Quiz Section */}
      <div className="rounded-lg border bg-card p-6 shadow-sm">
        <h3 className="text-lg font-semibold mb-4">Developer Screening</h3>
        <p className="text-muted-foreground mb-4">
          Complete our technical screening quiz to unlock more task opportunities. You need to score at least 7/10 to
          pass.
        </p>
        <Button asChild>
          <Link href="/developer-screening/quiz">Take Screening Quiz</Link>
        </Button>
      </div>

      <Tabs defaultValue={activeTab} value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="queue">Available Tasks</TabsTrigger>
          <TabsTrigger value="my-tasks">My Tasks</TabsTrigger>
        </TabsList>

        <TabsContent value="queue" className="mt-4">
          <DeveloperQueue />
        </TabsContent>

        <TabsContent value="my-tasks" className="mt-4">
          <TaskList />
        </TabsContent>
      </Tabs>
    </div>
  )
}
