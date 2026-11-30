import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { GeminiTest } from "@/components/gemini-test"

export default function AITestPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 container py-10">
        <h1 className="text-3xl font-bold mb-6 text-center">AI Integration Test</h1>

        <div className="mb-8">
          <GeminiTest />
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
