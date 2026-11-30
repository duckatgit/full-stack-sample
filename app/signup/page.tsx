import { VibeCoderSignupForm } from "@/components/auth/vibe-coder-signup-form"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export default async function SignupPage() {
  // Check if user is already logged in
  const supabase = createClient()
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (session) {
    redirect("/dashboard")
  }

  return (
    <div className="flex min-h-screen flex-col">
      <div className="flex flex-1">
        <div className="flex flex-1 flex-col justify-center px-4 py-12 sm:px-6 lg:flex-none lg:px-20 xl:px-24">
          <div className="mx-auto w-full max-w-sm lg:w-96">
            <div className="flex flex-col items-center">
              <VibeCoderSignupForm />
            </div>
          </div>
        </div>
        <div className="relative hidden w-0 flex-1 lg:block">
          <div className="absolute inset-0 h-full w-full bg-gradient-to-br from-blue-500 to-purple-600">
            <div className="flex h-full items-center justify-center p-12">
              <div className="max-w-lg text-center text-white">
                <h2 className="text-3xl font-bold">Transform your ideas into reality</h2>
                <p className="mt-4 text-xl">Connect with skilled developers who can bring your vision to life</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
