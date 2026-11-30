"use client"
import { useState } from "react"
import Link from "next/link"
import { Menu } from "lucide-react"
import Image from "next/image"

export function SiteHeader() {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex h-16 items-center justify-between">
        {/* Logo section */}
        <div className="flex items-center">
          <Link href="/" className="flex items-center gap-2">
            <Image src="/icon.png" alt="VibeAlong Logo" width={53} height={53} priority className="h-8 w-auto" />
          </Link>
        </div>

        {/* Centered navigation */}
        <nav className="hidden md:flex items-center gap-8">
          <Link href="/for-developers" className="text-sm font-medium hover:text-primary transition-colors">
            For Developers
          </Link>
          <Link href="/vibe-coders" className="text-sm font-medium hover:text-primary transition-colors">
            For Vibe-Coders
          </Link>
          <Link href="/demo" className="text-sm font-medium hover:text-primary transition-colors">
            Demo
          </Link>
          <Link href="/faq" className="text-sm font-medium hover:text-primary transition-colors">
            FAQ
          </Link>
        </nav>

        {/* Apply Now button on the right */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              const formSection = document.getElementById("form-section")
              if (formSection) {
                formSection.scrollIntoView({ behavior: "smooth" })
              }
            }}
            className="bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-md text-sm font-medium transition-colors"
          >
            Apply Now
          </button>

          <button className="md:hidden ml-2" onClick={() => setOpen(!open)} aria-label="Toggle menu">
            <Menu className="h-6 w-6" />
          </button>
        </div>

        {open && (
          <div className="absolute top-16 left-0 right-0 bg-background border-b p-4 md:hidden">
            <nav className="flex flex-col space-y-4">
              <Link href="/for-developers" className="text-sm font-medium hover:text-primary">
                For Developers
              </Link>
              <Link href="/vibe-coders" className="text-sm font-medium hover:text-primary">
                For Vibe-Coders
              </Link>
              <Link href="/demo" className="text-sm font-medium hover:text-primary">
                Demo
              </Link>
              <Link href="/faq" className="text-sm font-medium hover:text-primary">
                FAQ
              </Link>
              <div className="flex flex-col gap-2 pt-2 border-t">
                <button
                  onClick={() => {
                    setOpen(false)
                    const formSection = document.getElementById("form-section")
                    if (formSection) {
                      formSection.scrollIntoView({ behavior: "smooth" })
                    }
                  }}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Apply Now
                </button>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}
