"use client"

import { useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useSupabase } from "@/components/providers/supabase-provider"

import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { Button } from "@/components/ui/button"
import { ArrowRight, Check, Users, Sparkles, Zap, Code, Lightbulb, Rocket, ArrowUpRight, Play } from "lucide-react"
import Link from "next/link"
import { primaryVibePlatforms } from "@/components/vibe-platform-logos"
import { CollaborationDemo } from "@/components/collaboration-demo"

function HomePageContent() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        {/* Hero Section - White Background */}
        <section className="relative overflow-hidden py-24 md:py-36 bg-white">
          <div className="absolute inset-0 -z-10 noise-bg opacity-5"></div>
          <div className="container max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <div className="mb-4 inline-flex items-center rounded-full border border-primary/20 px-3 py-1 text-sm">
                <span className="mr-1 rounded-full bg-green-500 h-2 w-2 animate-pulse"></span>
                <span className="text-muted-foreground">Bridging AI and Human Expertise</span>
              </div>
              <h1 className="animate-in mb-4 text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
                Where Vibe-Coders Meet Expert Developers
              </h1>
              <p className="animate-in delay-100 mb-8 text-xl text-muted-foreground">
                VibeAlong connects AI-assisted coders with professional developers to transform creative ideas into
                production-ready applications.
              </p>
              <div className="animate-in delay-200 flex flex-col sm:flex-row justify-center gap-4">
                <Link href="/signup-dev" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full">
                    Join as a Developer
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/vibe-coder-signup" className="w-full sm:w-auto">
                  <Button size="lg" variant="outline" className="w-full">
                    Join as a Vibe-Coder
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* Platform Logos - Now part of Hero Section */}
            <div className="mt-16">
              <div className="text-center mb-8">
                <h2 className="text-xl font-semibold mb-2">Works with your favorite vibe-coding platforms</h2>
                <p className="text-muted-foreground">Seamlessly integrate with the tools you already use</p>
              </div>
              <div className="flex flex-wrap justify-center gap-8 items-center">
                {primaryVibePlatforms.map((platform) => (
                  <div key={platform.id} className="flex flex-col items-center gap-2">
                    <div className="text-primary">{platform.logo}</div>
                    <span className="text-sm font-medium">{platform.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Decorative divider */}
        <div className="section-divider"></div>

        {/* What is VibeAlong Section */}
        <section className="py-28 section-accent">
          <div className="container max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-6">✨ What is VibeAlong?</h2>
              <p className="text-xl leading-relaxed mb-8">
                VibeAlong is a collaborative platform that bridges the gap between AI-assisted coding and professional
                development. We connect vibe-coders who create with AI tools to expert developers who can transform
                those creations into production-ready applications.
              </p>
              <div className="flex flex-col md:flex-row gap-6 justify-center items-center">
                <div className="flex flex-col items-center p-6 rounded-lg border bg-background/80 backdrop-blur-sm w-full md:w-1/3">
                  <Users className="h-10 w-10 text-primary mb-4" />
                  <h3 className="text-lg font-semibold mb-2">For Vibe-Coders</h3>
                  <p className="text-sm text-center text-muted-foreground">
                    Get expert help to turn your AI-generated code into production-ready applications
                  </p>
                </div>
                <div className="flex flex-col items-center p-6 rounded-lg border bg-background/80 backdrop-blur-sm w-full md:w-1/3">
                  <Code className="h-10 w-10 text-primary mb-4" />
                  <h3 className="text-lg font-semibold mb-2">For Developers</h3>
                  <p className="text-sm text-center text-muted-foreground">
                    Apply your expertise to interesting projects and earn competitive rates
                  </p>
                </div>
                <div className="flex flex-col items-center p-6 rounded-lg border bg-background/80 backdrop-blur-sm w-full md:w-1/3">
                  <Sparkles className="h-10 w-10 text-primary mb-4" />
                  <h3 className="text-lg font-semibold mb-2">For Everyone</h3>
                  <p className="text-sm text-center text-muted-foreground">
                    Experience the future of collaborative software development powered by AI
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Decorative divider */}
        <div className="section-divider-wave"></div>

        {/* How It Works Section - Black Background */}
        <section className="py-28 bg-black text-white" id="how-it-works">
          <div className="container max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">🔄 How VibeAlong Works</h2>
              <p className="mt-4 text-lg text-white/70">
                Our platform creates a seamless workflow between vibe-coders and professional developers
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              <div className="flex flex-col items-center text-center p-6 rounded-lg border border-white/20 bg-black/80 backdrop-blur-sm">
                <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center mb-4">
                  <Lightbulb className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2">1. Create with AI</h3>
                <p className="text-white/70 mb-4">
                  Vibe-coders use AI tools to generate code and create project foundations
                </p>
                <ul className="text-sm text-left space-y-2">
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                    <span className="text-white/90">Generate code with AI tools</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                    <span className="text-white/90">Prototype ideas quickly</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                    <span className="text-white/90">Submit projects for expert help</span>
                  </li>
                </ul>
              </div>

              <div className="flex flex-col items-center text-center p-6 rounded-lg border border-white/20 bg-black/80 backdrop-blur-sm">
                <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center mb-4">
                  <Zap className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2">2. Connect & Collaborate</h3>
                <p className="text-white/70 mb-4">Our platform matches projects with the right developers</p>
                <ul className="text-sm text-left space-y-2">
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                    <span className="text-white/90">AI-powered matching system</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                    <span className="text-white/90">Real-time collaboration tools</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                    <span className="text-white/90">Transparent communication</span>
                  </li>
                </ul>
              </div>

              <div className="flex flex-col items-center text-center p-6 rounded-lg border border-white/20 bg-black/80 backdrop-blur-sm">
                <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center mb-4">
                  <Rocket className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2">3. Launch & Scale</h3>
                <p className="text-white/70 mb-4">Transform ideas into production-ready applications</p>
                <ul className="text-sm text-left space-y-2">
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                    <span className="text-white/90">Production-ready code</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                    <span className="text-white/90">Deployment assistance</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                    <span className="text-white/90">Ongoing support options</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Add the CollaborationDemo component after the "How It Works" section - ONLY VISIBLE ON DESKTOP */}
        <div className="hidden md:block">
          <CollaborationDemo />
        </div>

        {/* Decorative divider */}
        <div className="section-divider"></div>

        {/* Benefits Section */}
        <section className="py-28 section-accent">
          <div className="container max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">🌟 Why Choose VibeAlong?</h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Our platform offers unique benefits for both vibe-coders and developers
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-2">
              <div className="rounded-lg border p-6 bg-background">
                <h3 className="text-xl font-semibold mb-4 flex items-center">
                  <Users className="mr-2 h-5 w-5" /> For Vibe-Coders
                </h3>
                <ul className="space-y-3">
                  {[
                    "Access to a network of skilled developers",
                    "Transform AI-generated code into production-ready applications",
                    "Get expert help with debugging and optimization",
                    "Learn from professional developers",
                    "Scale your projects with confidence",
                    "Fair and transparent pricing",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6">
                  <Link href="/vibe-coder-signup">
                    <Button className="w-full">
                      Join as a Vibe-Coder
                      <ArrowUpRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="rounded-lg border p-6 bg-background">
                <h3 className="text-xl font-semibold mb-4 flex items-center">
                  <Code className="mr-2 h-5 w-5" /> For Developers
                </h3>
                <ul className="space-y-3">
                  {[
                    "Access interesting projects that match your skills",
                    "Flexible work schedule on your own terms",
                    "Competitive rates based on your expertise",
                    "Build your portfolio with diverse projects",
                    "Collaborate with innovative vibe-coders",
                    "Weekly payouts and transparent earnings",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6">
                  <Link href="/signup-dev">
                    <Button className="w-full">
                      Join as a Developer
                      <ArrowUpRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-r from-primary/90 to-primary text-white">
          <div className="container max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-6">Ready to Get Started?</h2>
              <p className="text-xl mb-8 text-white/90">
                Join VibeAlong today and experience the future of collaborative software development.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Link href="/signup-dev" className="w-full sm:w-auto">
                  <Button size="lg" variant="secondary" className="w-full">
                    Join as a Developer
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/vibe-coder-signup" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full bg-transparent text-white border-white hover:bg-white/10"
                  >
                    Join as a Vibe-Coder
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/demo" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full bg-transparent text-white border-white hover:bg-white/10"
                  >
                    See Demo
                    <Play className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <SiteFooter />
    </div>
  )
}

export default function HomePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const code = searchParams.get("code")
  const { supabase } = useSupabase()

  useEffect(() => {
    // If there's an auth code in the URL, redirect to the callback handler
    if (code) {
      console.log("Detected auth code in root URL, redirecting to callback handler")
      router.push(`/auth/callback?code=${code}`)
    }
  }, [code, router])

  // Check if user is already logged in and redirect if needed
  useEffect(() => {
    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession()
      if (session) {
        // Check if profile is completed
        const { data: profile } = await supabase
          .from("profiles")
          .select("profile_completed, role")
          .eq("id", session.user.id)
          .single()

        if (profile?.profile_completed) {
          router.push("/dashboard")
        } else {
          // Get role from profile or user metadata
          const role = profile?.role || session.user.user_metadata.role || "developer"
          // Normalize role for URL
          const normalizedRole = role === "vibe_coder" ? "vibe-coder" : role
          router.push(`/onboarding/${normalizedRole}`)
        }
      }
    }

    // Only check session if there's no code in the URL
    if (!code) {
      checkSession()
    }
  }, [supabase, router, code])

  // If there's a code, show a loading state
  if (code) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg">Verifying your email...</p>
      </div>
    )
  }

  // Otherwise, render the normal home page
  return <HomePageContent />
}
