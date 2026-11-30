"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"

export default function TestSessionPage() {
  const [sessionData, setSessionData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const checkSession = async () => {
      try {
        const supabase = createClient()

        // Get session
        const { data, error } = await supabase.auth.getSession()

        if (error) {
          throw error
        }

        setSessionData(data)
      } catch (err: any) {
        console.error("Error checking session:", err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    checkSession()
  }, [])

  if (loading) {
    return <div>Loading session data...</div>
  }

  if (error) {
    return <div>Error: {error}</div>
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Session Test</h1>

      <div className="bg-gray-100 p-4 rounded">
        <h2 className="font-bold mb-2">Session Data:</h2>
        <pre className="whitespace-pre-wrap overflow-auto max-h-96">{JSON.stringify(sessionData, null, 2)}</pre>
      </div>

      <div className="mt-4">
        <button onClick={() => window.location.reload()} className="px-4 py-2 bg-blue-500 text-white rounded">
          Refresh
        </button>
      </div>
    </div>
  )
}
