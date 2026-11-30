import { createClient } from "@/lib/supabase/server"
import { cookies } from "next/headers"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const cookieStore = cookies()
    const supabase = createClient(cookieStore)

    // Call the RPC function to create the projects table if it doesn't exist
    const { error } = await supabase.rpc("create_projects_table_if_not_exists")

    if (error) {
      console.error("Error creating projects table:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: "Projects table setup complete" })
  } catch (error) {
    console.error("Error in setup-projects-table:", error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    )
  }
}
