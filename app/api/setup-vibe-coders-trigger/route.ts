import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs"
import { cookies } from "next/headers"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const supabase = createRouteHandlerClient({ cookies })

    // Read the migration file
    const fs = require("fs")
    const path = require("path")
    const migrationSQL = fs.readFileSync(
      path.join(process.cwd(), "supabase/migrations/create_vibe_coders_trigger.sql"),
      "utf8",
    )

    // Execute the migration
    const { error } = await supabase.rpc("execute_sql", { sql: migrationSQL })

    if (error) {
      console.error("Error applying migration:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: "Vibe coders trigger created successfully" })
  } catch (error) {
    console.error("Error in setup route:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
