// app/reports/page.tsx
"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getProjectTimeSummary, type ProjectTimeSummary } from "@/lib/api"
import { useStore } from "@/lib/store"

export default function ReportPage() {
  const router = useRouter()
  const projects = useStore((state) => state.projects)
  const user = useStore((state) => state.user)
  const isAuthenticated = useStore((state) => state.isAuthenticated)
  
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    projects.length > 0 ? projects[0].id : null,
  )
  const [summary, setSummary] = useState<ProjectTimeSummary | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth")
    }
  }, [isAuthenticated, router])

  useEffect(() => {
    const load = async () => {
      if (!user) {
        setError("Please sign in to view reports.")
        setLoading(false)
        return
      }
      if (!selectedProjectId) return
      setLoading(true)
      setError(null)
      try {
        const data = await getProjectTimeSummary(Number(selectedProjectId))
        setSummary(data)
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load report")
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [selectedProjectId, user])

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-300 animate-fade-in">
        Redirecting to login...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center py-10 px-4 animate-fade-in">
      <div className="w-full max-w-4xl space-y-8 animate-slide-up">
        <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between smooth-transition">
          <h1 className="text-3xl font-bold">Time Reports</h1>
          {projects.length > 0 ? (
            <select
              value={selectedProjectId ?? ""}
              onChange={(e) => setSelectedProjectId(e.target.value || null)}
              className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          ) : (
              <p className="text-sm text-slate-400 animate-fade-in">
              Create a project to view time summaries.
            </p>
          )}
        </header>

        {projects.length === 0 && (
          <p className="text-slate-400 animate-fade-in">
            No projects available yet. Head back to the dashboard and create your first project.
          </p>
        )}

        {loading && <p className="text-slate-300 animate-fade-in">Loading summary...</p>}
        {error && <p className="text-red-400 animate-fade-in">{error}</p>}

        {summary && !loading && !error && (
          <div className="space-y-6 animate-slide-up">
            <section className="bg-slate-900 border border-slate-700 rounded-xl p-6 animate-scale-in">
              <h2 className="text-xl font-semibold mb-2">Project Total</h2>
              <p className="text-3xl font-bold">
                {summary.totalHours.toFixed(2)} <span className="text-sm text-slate-400">hours</span>
              </p>
            </section>

            <section className="grid md:grid-cols-2 gap-4">
              <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 animate-scale-in">
                <h3 className="text-lg font-semibold mb-3">By Task</h3>
                <ul className="space-y-2 text-sm">
                  {summary.tasks.map((t) => (
                    <li
                      key={t.taskId}
                      className="flex items-center justify-between px-3 py-2 bg-slate-800 rounded-lg smooth-transition hover:bg-slate-700"
                    >
                      <span className="truncate">{t.title}</span>
                      <span className="font-mono">{t.totalHours.toFixed(2)}h</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 animate-scale-in">
                <h3 className="text-lg font-semibold mb-3">By Teammate</h3>
                <ul className="space-y-2 text-sm">
                  {summary.users.map((u) => (
                    <li
                      key={u.userId}
                      className="flex items-center justify-between px-3 py-2 bg-slate-800 rounded-lg smooth-transition hover:bg-slate-700"
                    >
                      <span>User #{u.userId}</span>
                      <span className="font-mono">{u.totalHours.toFixed(2)}h</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  )
}