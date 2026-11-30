import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { supabase } from "@/lib/supabase"

// Define public routes that don't require authentication
const publicRoutes = [
  "/",
  "/auth/login",
  "/auth/signup",
  "/auth/callback",
  "/auth/reset-password",
  "/signup",
  "/signup-dev",
  "/vibe-coder-signup",
  "/all-screens",
  "/unauthorized",
  "/terms",
  "/privacy",
  "/faq",
  "/cookies",
  "/about",
  "/contact",
  "/blog",
  "/pricing",
  "/demo",
  "/for-developers",
  "/create-profile",
]

export async function middleware(req: NextRequest) {
  const res = NextResponse.next()
  const { pathname } = req.nextUrl

  // Check if the route is public
  if (publicRoutes.some((route) => pathname === route || pathname.startsWith(`${route}/`))) {
    return res
  }

  // Check if the route is a static asset or API route
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.match(/\.(jpg|jpeg|png|gif|svg|ico|css|js)$/)
  ) {
    return res
  }

  try {
    // Get the session
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession()

    // If there's no session or an error, redirect to login
    if (!session || error) {
      const redirectUrl = new URL("/auth/login", req.url)
      redirectUrl.searchParams.set("redirect", pathname)
      return NextResponse.redirect(redirectUrl)
    }

    // Get user role from session metadata
    const role = session.user?.user_metadata?.role || "vibe-coder"

    // Role-based route protection
    if (pathname.startsWith("/vibe-coder-dashboard") && role !== "vibe-coder") {
      if (role === "developer" || role === "developer_expert") {
        return NextResponse.redirect(new URL("/expert-dashboard", req.url))
      } else {
        return NextResponse.redirect(new URL("/unauthorized", req.url))
      }
    }

    if (pathname.startsWith("/expert-dashboard") && role !== "developer" && role !== "developer_expert") {
      if (role === "vibe-coder") {
        return NextResponse.redirect(new URL("/vibe-coder-dashboard", req.url))
      } else {
        return NextResponse.redirect(new URL("/unauthorized", req.url))
      }
    }

    // Allow access to the requested route
    return res
  } catch (error) {
    console.error("Middleware error:", error)

    // In case of an error, redirect to login for protected routes
    const redirectUrl = new URL("/auth/login", req.url)
    redirectUrl.searchParams.set("redirect", pathname)
    return NextResponse.redirect(redirectUrl)
  }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
