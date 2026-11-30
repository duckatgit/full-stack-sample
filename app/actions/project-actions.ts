"use server"

import { createClient } from "@/lib/supabase/server"
import { cookies } from "next/headers"
import { revalidatePath } from "next/cache"

interface ProjectData {
  projectName: string
  platform: string
  stage: string
  description?: string
}

interface TaskData {
  title: string
  description: string
  priority: string
  timeEstimate: string
  budget?: string
  projectId: string
}

export async function createProject(data: ProjectData) {
  try {
    const cookieStore = cookies()
    const supabase = createClient(cookieStore)

    // Get the current user
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return { success: false, message: "You must be logged in to create a project" }
    }

    // Get the vibe_coder ID from the vibe_coders table
    const { data: vibeCoder, error: vibeCoderError } = await supabase
      .from("vibe_coders")
      .select("id")
      .eq("user_id", session.user.id)
      .single()

    if (vibeCoderError || !vibeCoder) {
      console.error("Error fetching vibe_coder:", vibeCoderError)
      return {
        success: false,
        message: `Error fetching vibe_coder: ${vibeCoderError?.message || "No vibe_coder found"}`,
        error: vibeCoderError,
      }
    }

    console.log("Creating project with data:", {
      project_name: data.projectName,
      platform: data.platform,
      stage: data.stage,
      description: data.description || "",
      vibe_coder_id: vibeCoder.id, // Use the vibe_coder ID from the vibe_coders table
    })

    // First, check if the vibe_projects table exists
    const { error: checkError } = await supabase.from("vibe_projects").select("id").limit(1)

    if (checkError) {
      console.error("Error checking vibe_projects table:", checkError)

      // If the table doesn't exist, try to create it
      const { error: createTableError } = await supabase.rpc("create_projects_table_if_not_exists")

      if (createTableError) {
        console.error("Error creating vibe_projects table:", createTableError)
        return {
          success: false,
          message: `Error creating vibe_projects table: ${createTableError.message}`,
          error: createTableError,
        }
      }
    }

    // Insert the project into the database
    const { data: project, error } = await supabase
      .from("vibe_projects")
      .insert({
        project_name: data.projectName,
        platform: data.platform,
        stage: data.stage,
        description: data.description || "",
        vibe_coder_id: vibeCoder.id, // Use the vibe_coder ID from the vibe_coders table
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        status: "active",
      })
      .select()
      .single()

    if (error) {
      console.error("Error creating project:", error)
      return {
        success: false,
        message: `Error creating project: ${error.message}`,
        error: error,
      }
    }

    if (!project) {
      return {
        success: false,
        message: "Project was created but no data was returned",
      }
    }

    // Revalidate the paths to update the UI
    revalidatePath("/dashboard/vibe-coder")
    revalidatePath("/dashboard/projects")

    return {
      success: true,
      message: "Project created successfully",
      projectId: project.id,
    }
  } catch (error) {
    console.error("Unexpected error in createProject:", error)
    return {
      success: false,
      message: "An unexpected error occurred while creating your project",
      error: error instanceof Error ? error.message : String(error),
    }
  }
}

export async function createTask(data: TaskData) {
  try {
    const cookieStore = cookies()
    const supabase = createClient(cookieStore)

    // Get the current user
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return { success: false, message: "You must be logged in to create a task" }
    }

    // Get the vibe_coder ID from the vibe_coders table
    const { data: vibeCoder, error: vibeCoderError } = await supabase
      .from("vibe_coders")
      .select("id")
      .eq("user_id", session.user.id)
      .single()

    if (vibeCoderError || !vibeCoder) {
      console.error("Error fetching vibe_coder:", vibeCoderError)
      return {
        success: false,
        message: `Error fetching vibe_coder: ${vibeCoderError?.message || "No vibe_coder found"}`,
        error: vibeCoderError,
      }
    }

    // First, check if the tasks table exists
    const { error: checkError } = await supabase.from("tasks").select("id").limit(1)

    if (checkError) {
      console.error("Error checking tasks table:", checkError)
      return {
        success: false,
        message: `Error checking tasks table: ${checkError.message}`,
        error: checkError,
      }
    }

    // Insert the task into the database
    const { data: task, error } = await supabase
      .from("tasks")
      .insert({
        title: data.title,
        description: data.description,
        priority: data.priority,
        estimated_time_hours: Number.parseFloat(data.timeEstimate) || 0,
        estimated_cost_usd: data.budget ? Number.parseFloat(data.budget.replace(/[^0-9.]/g, "")) : null,
        status: "Open",
        vibe_coder_id: vibeCoder.id, // Use the vibe_coder ID from the vibe_coders table
        project_id: data.projectId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) {
      console.error("Error creating task:", error)
      return {
        success: false,
        message: `Error creating task: ${error.message}`,
        error: error,
      }
    }

    // Revalidate the paths to update the UI
    revalidatePath("/dashboard/vibe-coder")
    revalidatePath("/dashboard/tasks")

    return {
      success: true,
      message: "Task created successfully",
      taskId: task.id,
    }
  } catch (error) {
    console.error("Unexpected error in createTask:", error)
    return {
      success: false,
      message: "An unexpected error occurred while creating your task",
      error: error instanceof Error ? error.message : String(error),
    }
  }
}

export async function getProjects() {
  try {
    const cookieStore = cookies()
    const supabase = createClient(cookieStore)

    // Get the current user
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return { success: false, message: "You must be logged in to view projects", data: [] }
    }

    // Get the vibe_coder ID from the vibe_coders table
    const { data: vibeCoder, error: vibeCoderError } = await supabase
      .from("vibe_coders")
      .select("id")
      .eq("user_id", session.user.id)
      .single()

    if (vibeCoderError || !vibeCoder) {
      console.error("Error fetching vibe_coder:", vibeCoderError)
      return {
        success: false,
        message: `Error fetching vibe_coder: ${vibeCoderError?.message || "No vibe_coder found"}`,
        data: [],
      }
    }

    // Get the user's projects
    const { data, error } = await supabase
      .from("vibe_projects")
      .select("*")
      .eq("vibe_coder_id", vibeCoder.id) // Use the vibe_coder ID from the vibe_coders table
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching projects:", error)
      return { success: false, message: `Error fetching projects: ${error.message}`, data: [] }
    }

    return {
      success: true,
      data: data || [],
    }
  } catch (error) {
    console.error("Unexpected error in getProjects:", error)
    return {
      success: false,
      message: "An unexpected error occurred while fetching your projects",
      error: error instanceof Error ? error.message : String(error),
      data: [],
    }
  }
}

export async function getProjectTasks(projectId: string) {
  try {
    const cookieStore = cookies()
    const supabase = createClient(cookieStore)

    // Get the current user
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return { success: false, message: "You must be logged in to view tasks", data: [] }
    }

    // Get the tasks for the specified project without joining to profiles
    // This avoids the relationship error
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching tasks:", error)
      return { success: false, message: `Error fetching tasks: ${error.message}`, data: [] }
    }

    // If we need user information, we can fetch it separately
    // For each task, get the vibe coder's name if needed
    if (data && data.length > 0) {
      // Get unique vibe_coder_ids
      const vibeCoderIds = [...new Set(data.map((task) => task.vibe_coder_id))].filter(Boolean)

      if (vibeCoderIds.length > 0) {
        // Fetch profiles for these vibe coders
        const { data: profiles, error: profilesError } = await supabase
          .from("profiles")
          .select("id, full_name")
          .in("id", vibeCoderIds)

        if (!profilesError && profiles) {
          // Create a map of id -> full_name
          const profileMap = profiles.reduce((acc, profile) => {
            acc[profile.id] = profile.full_name
            return acc
          }, {})

          // Add full_name to each task
          data.forEach((task) => {
            if (task.vibe_coder_id && profileMap[task.vibe_coder_id]) {
              task.vibe_coder_name = profileMap[task.vibe_coder_id]
            }
          })
        }
      }
    }

    return {
      success: true,
      data: data || [],
    }
  } catch (error) {
    console.error("Unexpected error in getProjectTasks:", error)
    return {
      success: false,
      message: "An unexpected error occurred while fetching tasks",
      error: error instanceof Error ? error.message : String(error),
      data: [],
    }
  }
}
