import { createClient } from "@/lib/supabase/server"
import { cookies } from "next/headers"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const cookieStore = cookies()
    const supabase = createClient(cookieStore)

    // Check if the constraint inspection function exists
    const { data: functionExists, error: functionError } = await supabase
      .from("information_schema.routines")
      .select("routine_name")
      .eq("routine_name", "inspect_constraint")
      .maybeSingle()

    if (functionError) {
      return NextResponse.json(
        { error: "Error checking for constraint inspection function", details: functionError.message },
        { status: 500 },
      )
    }

    if (!functionExists) {
      return NextResponse.json({ error: "Constraint inspection function does not exist" }, { status: 404 })
    }

    // Call the function to inspect the availability constraint
    const { data: constraintInfo, error: constraintError } = await supabase.rpc("inspect_constraint", {
      table_name: "developer_applications",
      constraint_name: "developer_applications_availability_check",
    })

    if (constraintError) {
      return NextResponse.json(
        { error: "Error inspecting constraint", details: constraintError.message },
        { status: 500 },
      )
    }

    return NextResponse.json({ success: true, data: constraintInfo })
  } catch (error) {
    console.error("Error in check-constraints route:", error)
    return NextResponse.json(
      { error: "Unexpected error", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    )
  }
}
