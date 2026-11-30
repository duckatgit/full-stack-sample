"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function TestVibeCodersTrigger() {
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const setupTrigger = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/setup-vibe-coders-trigger")
      const data = await response.json()
      setResult(data)
    } catch (error) {
      setResult({ success: false, error: "Failed to setup trigger" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto py-10">
      <Card>
        <CardHeader>
          <CardTitle>Test Vibe Coders Trigger Setup</CardTitle>
          <CardDescription>
            This page will set up the trigger to automatically insert a row into the vibe_coders table when a new user
            signs up.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={setupTrigger} disabled={loading}>
            {loading ? "Setting up..." : "Setup Trigger"}
          </Button>

          {result && (
            <div className="mt-4 p-4 border rounded">
              <h3 className="font-medium">Result:</h3>
              <pre className="mt-2 bg-gray-100 p-2 rounded overflow-auto">{JSON.stringify(result, null, 2)}</pre>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
