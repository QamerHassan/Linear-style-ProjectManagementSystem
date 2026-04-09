"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useStore } from "@/lib/store"
import { loginUser, registerUser } from "@/lib/api"
import CuteLionMascot from "@/components/ui/cute-lion-mascot"

export default function Page() {
  const router = useRouter()
  const [isSignup, setIsSignup] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [teamName, setTeamName] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [animateIn, setAnimateIn] = useState(false)
  
  // ✅ FIX: Generate circles on client only
  const [circles, setCircles] = useState<Array<{
    size: number;
    left: string;
    top: string;
    delay: string;
    duration: string;
  }>>([])

  const setUser = useStore((state) => state.setUser)
  const isAuthenticated = useStore((state) => state.isAuthenticated)

  useEffect(() => {
    setTimeout(() => setAnimateIn(true), 100)
    
    // ✅ Generate circles only on client side to avoid hydration mismatch
    const generatedCircles = Array.from({ length: 20 }, () => ({
      size: Math.random() * 100 + 50,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      delay: `${Math.random() * 5}s`,
      duration: `${Math.random() * 10 + 10}s`,
    }))
    setCircles(generatedCircles)
  }, [])

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      router.push("/")
    }
  }, [isAuthenticated, router])

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      if (!email || !password || !firstName || !lastName || !teamName) {
        throw new Error("All fields are required")
      }

      await registerUser({
        email,
        password,
        firstName,
        lastName,
        teamName,
      })

      // ✅ After successful signup, switch to login
      setIsSignup(false)
      setError("")
      // Keep email filled, clear password
      setPassword("")
      setFirstName("")
      setLastName("")
      setTeamName("")
      
      // Show success message
      alert("Account created successfully! Please login with your credentials.")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Signup failed")
    } finally {
      setLoading(false)
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      if (!email || !password) {
        throw new Error("Email and password are required")
      }

      const response = await loginUser({ email, password })

      // ✅ FIX: Add missing role and avatar fields
      const newUser = {
        id: response.id,
        email: response.email,
        name: `${response.firstName || ""} ${response.lastName || ""}`.trim() || response.email,
        teamId: response.teamId,
        teamName: response.teamName || "",
        token: response.token,
        role: "member" as const, // Add default role
        avatar: "", // Add avatar field (empty string instead of null)
      }

      setUser(newUser)
      router.push("/")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 flex items-center justify-center relative overflow-hidden">
      {/* ✅ FIX: Render circles from state instead of inline random generation */}
      <div className="absolute inset-0 overflow-hidden">
        {circles.map((circle, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-indigo-500/10 animate-float"
            style={{
              width: `${circle.size}px`,
              height: `${circle.size}px`,
              left: circle.left,
              top: circle.top,
              animationDelay: circle.delay,
              animationDuration: circle.duration,
            }}
          />
        ))}
      </div>

      <div className="absolute right-10 top-10 hidden xl:block opacity-20 hover:opacity-40 transition-opacity duration-500">
        <CuteLionMascot size="large" variant="mascot" />
      </div>

      <div className={`relative z-20 w-full max-w-md mx-4 transition-all duration-700 ${
        animateIn ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
      }`}>
        <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-8 space-y-6 shadow-2xl">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 mb-4 p-2 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg">
              <span className="text-2xl">🦁</span>
            </div>
            <h1 className="text-3xl font-bold text-white">{isSignup ? "Join ProjectFlow" : "Welcome Back"}</h1>
            <p className="text-slate-400 text-sm">
              {isSignup ? "Create your team account" : "Sign in to continue 🦁"}
            </p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-3 text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={isSignup ? handleSignup : handleLogin} className="space-y-4">
            {isSignup && (
              <>
                <div>
                  <label className="block text-sm font-medium text-white mb-2">First Name</label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="John"
                    disabled={loading}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">Last Name</label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Doe"
                    disabled={loading}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">Team Name</label>
                  <input
                    type="text"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="My Team"
                    disabled={loading}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-white mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                disabled={loading}
                className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={loading}
                className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-medium py-3 rounded-lg transition-all duration-300 disabled:opacity-50"
            >
              {loading ? "Processing..." : (isSignup ? "Create Account" : "Sign In")}
            </button>
          </form>

          <div className="text-center border-t border-slate-700/50 pt-4">
            <button
              onClick={() => {
                setIsSignup(!isSignup)
                setError("")
              }}
              disabled={loading}
              className="text-sm text-slate-400 hover:text-indigo-400 transition-colors disabled:opacity-50"
            >
              {isSignup ? "Already have an account? Sign in" : "Don't have an account? Sign up"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}