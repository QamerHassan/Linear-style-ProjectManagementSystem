"use client"

import { useState } from "react"

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
}

export default function SearchBar({ value, onChange }: SearchBarProps) {
  const [isFocused, setIsFocused] = useState(false)

  return (
    <div className="relative flex-1 max-w-md">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder="Search tasks..."
        className={`w-full px-4 py-2 bg-slate-800 border rounded-lg text-white placeholder-slate-500 focus:outline-none text-sm transition-all duration-300 ${
          isFocused
            ? "border-indigo-500 ring-2 ring-indigo-500/50 scale-[1.02]"
            : "border-slate-700 hover:border-slate-600"
        }`}
      />
      <span
        className={`absolute right-3 top-1/2 -translate-y-1/2 transition-all duration-300 ${
          isFocused ? "text-indigo-400 scale-110" : "text-slate-400"
        }`}
      >
        🔍
      </span>
    </div>
  )
}