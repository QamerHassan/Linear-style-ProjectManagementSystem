"use client"

import { useState, useEffect } from "react"
import TaskBoard from "@/components/features/task-board"
import SearchBar from "@/components/features/search-bar"
import CreateTaskModal from "@/components/modals/create-task-modal"
import type { Project, Task } from "@/types/index"
import CuteLionMascot from "@/components/ui/cute-lion-mascot"

interface MainContentProps {
  currentProject: Project | null
  tasks: Task[]
  onSelectTask: (task: Task) => void
  onCreateTask: (title: string, description: string, priority: "low" | "medium" | "high") => void
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void
  onDeleteTask: (taskId: string) => void
  apiError: string | null
}

export default function MainContent({
  currentProject,
  tasks,
  onSelectTask,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
  apiError,
}: MainContentProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [filterPriority, setFilterPriority] = useState<string | null>(null)
  const [animateHeader, setAnimateHeader] = useState(false)

  useEffect(() => {
    setAnimateHeader(false)
    setTimeout(() => setAnimateHeader(true), 100)
  }, [currentProject])

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesPriority = !filterPriority || task.priority === filterPriority
    return matchesSearch && matchesPriority
  })

  const handleCreateTask = (title: string, description: string, priority: "low" | "medium" | "high") => {
    if (!currentProject) {
      alert("Please select a project first");
      return;
    }
    onCreateTask(title, description, priority);
    setShowCreateModal(false);
  }

  return (
    <div className="flex-1 flex flex-col h-screen relative overflow-hidden bg-gradient-to-br from-slate-950 to-slate-900">
      {/* Animated background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/20 via-transparent to-purple-950/20 animate-pulse-glow" />

      {/* Header */}
      <div className={`relative z-10 px-8 py-4 border-b border-slate-700/50 bg-slate-950/50 backdrop-blur-sm transition-all duration-500 ${
        animateHeader ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
      }`}>
        <div className="flex items-center justify-between">
          <div>
            {currentProject ? (
              <div className="animate-slide-down opacity-0">
                <h1 className="text-2xl font-bold text-white">{currentProject.name}</h1>
                <p className="text-sm text-slate-400">{currentProject.description}</p>
              </div>
            ) : (
              <h1 className="text-2xl font-bold text-white animate-fade-in">Select a Project</h1>
            )}
          </div>

          {currentProject && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-lg font-medium transition-all duration-300 transform hover:scale-105 hover:shadow-lg animate-scale-in opacity-0 stagger-1"
            >
              + New Task
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 flex-1 overflow-hidden flex flex-col">
        {currentProject ? (
          <>
            {apiError && (
              <div className="mx-8 my-3 rounded-lg bg-red-500/10 border border-red-500/40 text-red-200 text-sm px-4 py-3 animate-slide-down">
                {apiError}
              </div>
            )}
            {/* Search and filters */}
            <div className="px-8 py-4 flex gap-4 items-center border-b border-slate-700/50 bg-slate-950/30 backdrop-blur-sm animate-slide-down opacity-0 stagger-2">
              <SearchBar value={searchQuery} onChange={setSearchQuery} />
              <div className="flex gap-2">
                {["high", "medium", "low"].map((priority, index) => (
                  <button
                    key={priority}
                    onClick={() => setFilterPriority(filterPriority === priority ? null : priority)}
                    className={`px-3 py-1 rounded-lg text-sm font-medium transition-all duration-300 transform hover:scale-105 animate-scale-in opacity-0 ${
                      filterPriority === priority
                        ? "bg-indigo-600 text-white scale-105"
                        : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                    }`}
                    style={{ animationDelay: `${0.3 + index * 0.1}s` }}
                  >
                    {priority.charAt(0).toUpperCase() + priority.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Task board */}
            <div className="flex-1 overflow-auto">
              <TaskBoard
                tasks={filteredTasks}
                onSelectTask={onSelectTask}
                onUpdateTask={onUpdateTask}
                onDeleteTask={onDeleteTask}
                onCreateTask={() => setShowCreateModal(true)}
              />
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 animate-fade-in">
            <div className="animate-bounce-slow mb-4">
              <CuteLionMascot size="large" variant="mascot" />
            </div>
            <p className="text-lg mb-2 animate-slide-up opacity-0">No project selected</p>
            <p className="text-sm animate-slide-up opacity-0 stagger-1">Choose a project from the sidebar to get started</p>
          </div>
        )}
      </div>

      {/* Cute lion mascot on the right */}
      <div className="absolute right-4 bottom-4 z-20 opacity-20 hover:opacity-50 transition-all duration-500 pointer-events-none transform hover:scale-110">
        <CuteLionMascot size="medium" variant="mascot" />
      </div>

      {showCreateModal && (
        <CreateTaskModal 
          onClose={() => setShowCreateModal(false)} 
          onCreate={handleCreateTask}
        />
      )}
    </div>
  )
}