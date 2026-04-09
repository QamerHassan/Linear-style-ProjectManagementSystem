"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import CuteLionMascot from "@/components/ui/cute-lion-mascot"

export default function LoginPage({ onAuthenticated }: { onAuthenticated: () => void }) {
  const [isSignup, setIsSignup] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [teamName, setTeamName] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onAuthenticated()
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center relative overflow-hidden">
      {/* Lion wallpaper background */}
      <div
        className="absolute inset-0 z-0 opacity-20"
        style={{
          backgroundImage: "url(/placeholder.svg?height=1080&width=1920&query=majestic lion pride savanna wallpaper)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />

      {/* Cute lion mascot on the right */}
      <div className="absolute right-0 top-0 h-full w-1/4 hidden xl:flex items-center justify-center pointer-events-none z-10">
        <CuteLionMascot size="large" variant="mascot" />
      </div>

      {/* Login form */}
      <div className="relative z-20 w-full max-w-md mx-4">
        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-8 space-y-8">
          {/* Header */}
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <span className="text-lg font-bold">🦁</span>
              </div>
            </div>
            <h1 className="text-3xl font-bold text-white">{isSignup ? "Join TeamFlow" : "Welcome Back"}</h1>
            <p className="text-slate-400">
              {isSignup ? "Create your account to get started" : "Sign in to your account"}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup && (
              <div>
                <label className="block text-sm font-medium text-white mb-2">Team Name</label>
                <input
                  type="text"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="Acme Corporation"
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-white mb-2">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 rounded-lg transition-colors"
            >
              {isSignup ? "Create Account" : "Sign In"}
            </Button>
          </form>

          {/* Toggle signup/login */}
          <div className="text-center">
            <button
              onClick={() => setIsSignup(!isSignup)}
              className="text-sm text-slate-400 hover:text-indigo-400 transition-colors"
            >
              {isSignup ? "Already have an account? Sign in" : "Don't have an account? Sign up"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
