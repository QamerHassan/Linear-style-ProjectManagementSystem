// app/team/page.tsx
"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { addTeamMember, getCurrentTeam, removeTeamMember, type TeamDto } from "@/lib/api"
import { useStore } from "@/lib/store"

export default function TeamPage() {
  const router = useRouter()
  const [team, setTeam] = useState<TeamDto | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [inviteEmail, setInviteEmail] = useState("")
  const [inviting, setInviting] = useState(false)
  
  const user = useStore((state) => state.user)
  const isAuthenticated = useStore((state) => state.isAuthenticated)

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth")
    }
  }, [isAuthenticated, router])

  useEffect(() => {
    const load = async () => {
      if (!user) {
        setError("Please sign in first.")
        setLoading(false)
        return
      }
      try {
        const data = await getCurrentTeam()
        setTeam(data)
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load team")
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [user])

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!team || !inviteEmail) return
    setInviting(true)
    setError(null)
    try {
      const updated = await addTeamMember({
        teamId: team.id,
        email: inviteEmail,
      })
      setTeam(updated)
      setInviteEmail("")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to add member")
    } finally {
      setInviting(false)
    }
  }

  const handleRemove = async (userId: number) => {
    if (!team) return
    try {
      await removeTeamMember({ teamId: team.id, userId })
      setTeam({
        ...team,
        members: team.members.filter((m) => m.id !== userId),
      })
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to remove member")
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-300 animate-fade-in">
        Redirecting to login...
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-300 animate-fade-in">
        Loading team...
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-red-400 animate-fade-in">
        {error}
      </div>
    )
  }

  if (!team) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-300 animate-fade-in">
        No team found.
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center py-10 px-4 animate-fade-in">
      <div className="w-full max-w-3xl space-y-8 animate-slide-up">
        <div className="smooth-transition">
          <h1 className="text-3xl font-bold">{team.name}</h1>
          {team.description && <p className="text-slate-400 mt-1">{team.description}</p>}
        </div>

        <section className="bg-slate-900 border border-slate-700 rounded-xl p-6 space-y-4 animate-scale-in">
          <h2 className="text-xl font-semibold">Members</h2>
          <ul className="space-y-2">
            {team.members.map((m) => (
              <li
                key={m.id}
                className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-800 smooth-transition hover:bg-slate-700"
              >
                <div>
                  <p className="font-medium">
                    {m.firstName} {m.lastName}
                  </p>
                  <p className="text-xs text-slate-400">{m.email}</p>
                </div>
                <button
                  onClick={() => handleRemove(m.id)}
                  className="text-xs text-red-400 hover:text-red-300 smooth-transition"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>

          <form onSubmit={handleInvite} className="flex gap-2 pt-4 border-t border-slate-700 mt-2 animate-slide-up">
            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="Invite by email"
              className="flex-1 px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 smooth-transition"
            />
            <button
              type="submit"
              disabled={inviting}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-sm font-medium disabled:opacity-50 smooth-transition"
            >
              {inviting ? "Inviting..." : "Invite"}
            </button>
          </form>
        </section>
      </div>
    </div>
  )
}