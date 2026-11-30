"use server"

import { createClient } from "@/lib/supabase/server"
import { cookies } from "next/headers"
import { revalidatePath } from "next/cache"
import { generateText } from "@/lib/gemini-api"

interface TaskSubmissionData {
  title: string
  description: string
  priority: string
  category: string
  stack: string[]
}

interface GeminiTaskAnalysis {
  key_points: string[]
  suggested_steps: { step: string; description: string }[]
  estimated_time_hours: number
  estimated_cost_usd: number
}

export async function submitTask(data: TaskSubmissionData) {
  try {
    const cookieStore = cookies()
    const supabase = createClient(cookieStore)

    // Get the current user
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return { success: false, message: "You must be logged in to submit a task" }
    }

    // Get the user's profile to ensure they are a vibe coder
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, role")
      .eq("id", session.user.id)
      .single()

    if (profileError || !profile) {
      return { success: false, message: "Error fetching user profile" }
    }

    if (profile.role !== "vibe_coder") {
      return { success: false, message: "Only vibe coders can submit tasks" }
    }

    // Generate the prompt for Gemini API
    const prompt = `
      Analyze the following task for a developer collaboration platform:
      
      Title: ${data.title}
      Description: ${data.description}
      Priority: ${data.priority}
      Category: ${data.category}
      Tech Stack: ${data.stack.join(", ")}
      
      Please provide the following in JSON format:
      1. key_points: An array of 3-5 key points about this task
      2. suggested_steps: An array of objects with 'step' and 'description' fields outlining how to approach this task
      3. estimated_time_hours: A numeric estimate of how many hours this task might take
      4. estimated_cost_usd: A numeric estimate of how much this task might cost in USD
      
      Format your response as valid JSON with these exact keys.
    `

    // Call Gemini API
    const geminiResponse = await generateText(prompt)

    // Parse the response to extract the JSON
    let geminiAnalysis: GeminiTaskAnalysis
    try {
      // Find JSON in the response (it might be wrapped in markdown code blocks)
      const jsonMatch = geminiResponse.match(/```json\s*([\s\S]*?)\s*```/) ||
        geminiResponse.match(/```\s*([\s\S]*?)\s*```/) || [null, geminiResponse]

      const jsonString = jsonMatch[1] || geminiResponse
      geminiAnalysis = JSON.parse(jsonString.trim())

      // Validate the structure
      if (
        !geminiAnalysis.key_points ||
        !geminiAnalysis.suggested_steps ||
        !geminiAnalysis.estimated_time_hours ||
        !geminiAnalysis.estimated_cost_usd
      ) {
        throw new Error("Missing required fields in Gemini response")
      }
    } catch (error) {
      console.error("Error parsing Gemini response:", error)
      console.log("Raw response:", geminiResponse)

      // Fallback values if parsing fails
      geminiAnalysis = {
        key_points: [
          "Task requires attention to detail",
          "Implementation should follow best practices",
          "Testing will be important",
        ],
        suggested_steps: [
          { step: "Analyze requirements", description: "Understand the task requirements fully" },
          { step: "Plan implementation", description: "Create a plan for implementing the solution" },
          { step: "Implement solution", description: "Code the solution according to the plan" },
          { step: "Test", description: "Test the implementation thoroughly" },
        ],
        estimated_time_hours: 4,
        estimated_cost_usd: 200,
      }
    }

    // Insert the task into the database
    const { data: task, error } = await supabase
      .from("tasks")
      .insert({
        title: data.title,
        description: data.description,
        priority: data.priority,
        category: data.category,
        stack: data.stack,
        key_points: geminiAnalysis.key_points,
        suggested_steps: geminiAnalysis.suggested_steps,
        estimated_time_hours: geminiAnalysis.estimated_time_hours,
        estimated_cost_usd: geminiAnalysis.estimated_cost_usd,
        status: "Open",
        vibe_coder_id: profile.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) {
      console.error("Error submitting task:", error)
      return { success: false, message: `Error submitting task: ${error.message}` }
    }

    // Revalidate the paths to update the UI
    revalidatePath("/dashboard/vibe-coder")
    revalidatePath("/dashboard/tasks")

    return {
      success: true,
      message: "Task submitted successfully",
      taskId: task.id,
      analysis: geminiAnalysis,
    }
  } catch (error) {
    console.error("Unexpected error in submitTask:", error)
    return {
      success: false,
      message: "An unexpected error occurred while submitting your task",
      error: error instanceof Error ? error.message : String(error),
    }
  }
}

export async function getTasks(userId: string, role: string) {
  try {
    const cookieStore = cookies()
    const supabase = createClient(cookieStore)

    let query = supabase.from("tasks").select(`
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
        full_name
      )
    `)

    // Filter based on role
    if (role === "vibe_coder") {
      query = query.eq("vibe_coder_id", userId)
    } else if (role === "developer") {
      query = query.or(`developer_id.eq.${userId},status.eq.Open`)
    }

    // Order by created_at
    query = query.order("created_at", { ascending: false })

    const { data, error } = await query

    if (error) {
      console.error("Error fetching tasks:", error)
      return { success: false, message: `Error fetching tasks: ${error.message}` }
    }

    return { success: true, data }
  } catch (error) {
    console.error("Unexpected error in getTasks:", error)
    return {
      success: false,
      message: "An unexpected error occurred while fetching tasks",
      error: error instanceof Error ? error.message : String(error),
    }
  }
}
