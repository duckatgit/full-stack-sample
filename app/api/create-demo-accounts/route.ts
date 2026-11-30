import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs"
import { cookies } from "next/headers"
import { NextResponse } from "next/server"

export async function GET() {
  const supabase = createRouteHandlerClient({ cookies })

  // Check if admin token is provided (for security)
  const adminToken = process.env.ADMIN_SECRET_TOKEN

  if (!adminToken) {
    return NextResponse.json({ error: "Admin token not configured" }, { status: 500 })
  }

  try {
    // Create a demo vibe-coder account
    const { data: vibeCoderData, error: vibeCoderError } = await supabase.auth.admin.createUser({
      email: "demo-vibecoder@example.com",
      password: "Demo123!",
      email_confirm: true,
      user_metadata: {
        full_name: "Demo Vibe-Coder",
        role: "vibe-coder",
      },
    })

    if (vibeCoderError) {
      return NextResponse.json(
        { error: "Failed to create vibe-coder account", details: vibeCoderError },
        { status: 500 },
      )
    }

    // Create a demo developer account
    const { data: developerData, error: developerError } = await supabase.auth.admin.createUser({
      email: "demo-developer@example.com",
      password: "Demo123!",
      email_confirm: true,
      user_metadata: {
        full_name: "Demo Developer",
        role: "developer",
      },
    })

    if (developerError) {
      return NextResponse.json(
        { error: "Failed to create developer account", details: developerError },
        { status: 500 },
      )
    }

    // Create necessary profile records
    // For vibe-coder
    if (vibeCoderData?.user) {
      await supabase.from("vibe_coders").insert({
        user_id: vibeCoderData.user.id,
        name: "Demo Vibe-Coder",
        email: "demo-vibecoder@example.com",
      })
    }

    // For developer
    if (developerData?.user) {
      await supabase.from("devs").insert({
        user_id: developerData.user.id,
        name: "Demo Developer",
        email: "demo-developer@example.com",
        skills: ["React", "Next.js", "TypeScript"],
        experience_level: "Senior",
        availability: "Full-time",
      })
    }

    return NextResponse.json({
      success: true,
      accounts: {
        vibeCoder: {
          email: "demo-vibecoder@example.com",
          password: "Demo123!",
        },
        developer: {
          email: "demo-developer@example.com",
          password: "Demo123!",
        },
      },
    })
  } catch (error) {
    console.error("Error creating demo accounts:", error)
    return NextResponse.json({ error: "Failed to create demo accounts" }, { status: 500 })
  }
}
