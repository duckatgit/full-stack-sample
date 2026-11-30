"use client"

import { Input } from "@/components/ui/input"

import * as React from "react"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

interface MultiSelectProps extends React.HTMLAttributes<HTMLDivElement> {
  options: { label: string; value: string }[]
  selected: string[]
  onChange: (value: string[]) => void
  placeholder?: string
  searchable?: boolean
}

export function MultiSelect({ options, selected, onChange, placeholder, searchable }: MultiSelectProps) {
  const [searchTerm, setSearchTerm] = React.useState("")

  const filteredOptions = searchable
    ? options.filter((option) => option.label.toLowerCase().includes(searchTerm.toLowerCase()))
    : options

  const toggleOption = (value: string) => {
    if (selected.includes(value)) {
      onChange(selected.filter((item) => item !== value))
    } else {
      onChange([...selected, value])
    }
  }

  return (
    <div className="space-y-2">
      {searchable && (
        <Input
          type="text"
          placeholder={placeholder}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="mb-2"
        />
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {filteredOptions.map((option) => {
          const isSelected = selected.includes(option.value)
          return (
            <button
              key={option.value}
              type="button"
              className={cn(
                "flex items-center space-x-2 border rounded-md p-2 cursor-pointer transition-all text-sm",
                isSelected ? "border-primary bg-primary/5" : "border-border hover:border-primary/50",
              )}
              onClick={() => toggleOption(option.value)}
            >
              <div
                className={cn(
                  "h-4 w-4 rounded-sm border flex items-center justify-center",
                  isSelected ? "bg-primary border-primary text-primary-foreground" : "border-primary",
                )}
              >
                {isSelected && <Check className="h-3 w-3" />}
              </div>
              <span>{option.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
