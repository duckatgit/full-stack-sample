import { createClient } from "@/lib/supabase/server"
import { cookies } from "next/headers"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const cookieStore = cookies()
    const supabase = createClient(cookieStore)

    // Check if the developer_applications table exists
    const { data: tables, error: tablesError } = await supabase
      .from("information_schema.tables")
      .select("table_name")
      .eq("table_schema", "public")
      .eq("table_name", "developer_applications")

    if (tablesError) {
      return NextResponse.json(
        {
          error: "Error checking tables",
          details: tablesError.message,
        },
        { status: 500 },
      )
    }

    const tableExists = tables && tables.length > 0

    if (!tableExists) {
      return NextResponse.json(
        {
          error: "Table 'developer_applications' does not exist",
          suggestion: "Please create the table using the SQL migration",
        },
        { status: 404 },
      )
    }

    // Check the columns in the developer_applications table
    const { data: columns, error: columnsError } = await supabase
      .from("information_schema.columns")
      .select("column_name, data_type, is_nullable")
      .eq("table_schema", "public")
      .eq("table_name", "developer_applications")

    if (columnsError) {
      return NextResponse.json(
        {
          error: "Error checking columns",
          details: columnsError.message,
        },
        { status: 500 },
      )
    }

    // Check for required columns
    const requiredColumns = ["id", "full_name", "email", "experience_level", "skills", "availability", "terms_accepted"]

    const missingColumns = requiredColumns.filter((col) => !columns.some((c) => c.column_name === col))

    // Check if status column exists
    const hasStatusColumn = columns.some((c) => c.column_name === "status")

    return NextResponse.json({
      tableExists,
      columns: columns.map((c) => c.column_name),
      missingColumns: missingColumns.length > 0 ? missingColumns : null,
      hasStatusColumn,
      suggestion: !hasStatusColumn ? "Run the SQL migration to add the status column" : null,
    })
  } catch (error) {
    console.error("Error checking database schema:", error)
    return NextResponse.json(
      {
        error: "Error checking database schema",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
