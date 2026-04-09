"use client"

import { useState } from "react"
import Link from "next/link"
import type { Project } from "@/types/index"
import CuteLionMascot from "@/components/ui/cute-lion-mascot"
import { LogOut } from "lucide-react"

interface SidebarProps {
  projects: Project[]
  currentProject: Project | null
  onSelectProject: (projectId: string) => void
  onCreateProject: (name: string, description: string, color: string) => void
  onLogout: () => void
  user: any
}

export default function Sidebar({ 
  projects, 
  currentProject, 
  onSelectProject, 
  onCreateProject,
  onLogout,
  user 
}: SidebarProps) {
  const [showNewProject, setShowNewProject] = useState(false)
  const [projectName, setProjectName] = useState("")
  const [projectColor, setProjectColor] = useState("#5e6ad2")
  const [isExpanded, setIsExpanded] = useState(true)

  const colors = ["#5e6ad2", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"]

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault()
    if (projectName.trim()) {
      onCreateProject(projectName, "", projectColor)
      setProjectName("")
      setShowNewProject(false)
    }
  }

  return (
    <div className={`bg-slate-900 border-r border-slate-700/50 flex flex-col h-screen transition-all duration-500 ${
      isExpanded ? "w-64" : "w-20"
    }`}>
      {/* Header */}
      <div className="p-4 border-b border-slate-700/50 animate-slide-down opacity-0">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center animate-pulse-glow">
              <span className="text-lg">🦁</span>
            </div>
            {isExpanded && (
              <h1 className="font-bold text-lg text-white animate-fade-in">ProjectFlow</h1>
            )}
          </div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-slate-400 hover:text-white transition-all duration-300 hover:rotate-180"
          >
            {isExpanded ? "←" : "→"}
          </button>
        </div>

        {isExpanded && (
          <div className="space-y-2">
            <div className="bg-slate-800 rounded-lg p-3 text-sm transform hover:scale-[1.02] transition-all duration-300 animate-scale-in opacity-0 stagger-1">
              <p className="text-slate-400">
                👤 {user ? user.name : "Guest"}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Team: {user?.teamName || "Not assigned"}
              </p>
            </div>
            <div className="flex gap-2 text-xs">
              <Link
                href="/team"
                className="flex-1 text-center px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
              >
                Team
              </Link>
              <Link
                href="/reports"
                className="flex-1 text-center px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
              >
                Reports
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Projects List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {isExpanded && (
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 animate-fade-in">
            Projects
          </h3>
        )}

        {projects.map((project, index) => (
          <button
            key={project.id}
            onClick={() => onSelectProject(project.id)}
            className={`w-full text-left px-3 py-2 rounded-lg transition-all duration-300 flex items-center gap-2 animate-slide-down opacity-0 ${
              currentProject?.id === project.id
                ? "bg-indigo-600/20 text-white border border-indigo-500/50 scale-105"
                : "text-slate-300 hover:bg-slate-800 hover:translate-x-1"
            }`}
            style={{ animationDelay: `${index * 0.05}s` }}
          >
            <div
              className="w-2 h-2 rounded-full transition-all duration-300"
              style={{ backgroundColor: project.color }}
            />
            {isExpanded && <span className="font-medium flex-1">{project.name}</span>}
          </button>
        ))}

        {showNewProject ? (
          <form onSubmit={handleCreateProject} className="space-y-2 p-2 bg-slate-800 rounded-lg animate-scale-in">
            {isExpanded && (
              <>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="Project name"
                  className="w-full px-2 py-1 bg-slate-700 border border-slate-600 rounded text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-300 focus:scale-[1.02]"
                  autoFocus
                />
                <div className="flex gap-2 flex-wrap">
                  {colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setProjectColor(color)}
                      className={`w-4 h-4 rounded-full transition-all duration-300 ${
                        projectColor === color ? "ring-2 ring-white scale-125" : "hover:scale-110"
                      }`}
                      style={{ backgroundColor: color }}
                      type="button"
                    />
                  ))}
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 px-2 py-1 bg-indigo-600 hover:bg-indigo-700 rounded text-xs font-medium text-white transition-all duration-300 hover:scale-105"
                  >
                    Create
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowNewProject(false)}
                    className="flex-1 px-2 py-1 bg-slate-700 hover:bg-slate-600 rounded text-xs font-medium text-white transition-all duration-300 hover:scale-105"
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
          </form>
        ) : (
          <button
            onClick={() => setShowNewProject(true)}
            className="w-full px-3 py-2 text-sm text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-all duration-300 flex items-center gap-2 hover:translate-x-1"
          >
            <span>+</span>
            {isExpanded && <span>New Project</span>}
          </button>
        )}
      </div>

      {/* User Profile & Logout */}
      <div className="p-4 border-t border-slate-700/50 animate-slide-up opacity-0 stagger-3">
        {isExpanded ? (
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="text-sm flex-1 min-w-0">
                <div className="text-slate-200 font-medium truncate">{user?.name || 'User'}</div>
                <div className="text-slate-500 text-xs truncate">{user?.email || 'user@example.com'}</div>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="text-slate-400 hover:text-red-400 transition-all duration-300 hover:scale-110 p-2 rounded-lg hover:bg-slate-800"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <button
            onClick={onLogout}
            className="w-full flex justify-center text-slate-400 hover:text-red-400 transition-all duration-300 hover:scale-110 p-2 rounded-lg hover:bg-slate-800 mb-3"
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        )}
        
        {/* Cute lion mascot */}
        <div className="flex flex-col items-center">
          <div className="transform hover:scale-110 transition-all duration-300">
            <CuteLionMascot size="small" variant="mascot" />
          </div>
          {isExpanded && (
            <p className="text-xs text-slate-500 mt-2 text-center animate-fade-in">Keep roaring! 🦁</p>
          )}
        </div>
      </div>
    </div>
  )
}