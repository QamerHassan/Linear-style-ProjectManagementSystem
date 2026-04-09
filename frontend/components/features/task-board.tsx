"use client"

import { useState } from "react"
import TaskCard from "@/components/cards/task-card"
import type { Task } from "@/types/index"

interface TaskBoardProps {
  tasks: Task[]
  onSelectTask: (task: Task) => void
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void
  onDeleteTask: (taskId: string) => void
  onCreateTask: () => void
}

export default function TaskBoard({
  tasks,
  onSelectTask,
  onUpdateTask,
  onDeleteTask,
  onCreateTask,
}: TaskBoardProps) {
  const [draggedTask, setDraggedTask] = useState<Task | null>(null)
  const [draggedOver, setDraggedOver] = useState<string | null>(null)

  const statuses = ["todo", "in-progress", "done"] as const
  const statusLabels: Record<(typeof statuses)[number], string> = {
    todo: "To Do",
    "in-progress": "In Progress",
    done: "Done",
  }

  const statusColors = {
    todo: "bg-slate-400",
    "in-progress": "bg-blue-400",
    done: "bg-green-400",
  }

  const tasksByStatus = statuses.map((status) => ({
    status,
    label: statusLabels[status],
    tasks: tasks.filter((t) => t.status === status),
  }))

  const handleDragStart = (task: Task) => setDraggedTask(task)

  const handleDragOver = (e: React.DragEvent, status: string) => {
    e.preventDefault()
    setDraggedOver(status)
  }

  const handleDragLeave = () => setDraggedOver(null)

  const handleDrop = (status: (typeof statuses)[number]) => {
    if (draggedTask) {
      onUpdateTask(String(draggedTask.id), { status }) // ✅ FIXED: convert number → string
      setDraggedTask(null)
      setDraggedOver(null)
    }
  }

  return (
    <div className="p-8 h-full">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full">
        {tasksByStatus.map(({ status, label, tasks: columnTasks }, columnIndex) => (
          <div
            key={status}
            onDragOver={(e) => handleDragOver(e, status)}
            onDragLeave={handleDragLeave}
            onDrop={() => handleDrop(status)}
            className={`flex flex-col bg-slate-900/30 border rounded-lg p-4 space-y-3 transition-all duration-300 animate-slide-up opacity-0 ${
              draggedOver === status ? "border-indigo-500 bg-indigo-500/10 scale-105" : "border-slate-700/30"
            }`}
            style={{ animationDelay: `${columnIndex * 0.1}s` }}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-white flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${statusColors[status]} animate-pulse`} />
                {label}
              </h3>

              <span className="text-xs bg-slate-700 text-slate-300 px-2 py-1 rounded transition-all duration-300 hover:scale-110">
                {columnTasks.length}
              </span>
            </div>

            <button
              onClick={onCreateTask}
              className="w-full px-3 py-2 bg-indigo-600/20 hover:bg-indigo-600/40 border border-indigo-500/30 hover:border-indigo-500/50 rounded-lg text-indigo-300 text-sm font-medium transition-all duration-300 transform hover:scale-105"
            >
              + Add Task
            </button>

            <div className="flex-1 space-y-2 overflow-y-auto">
              {columnTasks.map((task, index) => (
                <div
                  key={task.id}
                  draggable
                  onDragStart={() => handleDragStart(task)}
                  className="cursor-grab active:cursor-grabbing animate-slide-down opacity-0"
                  style={{ animationDelay: `${0.2 + columnIndex * 0.1 + index * 0.05}s` }}
                >
                  <TaskCard task={task} onSelect={onSelectTask} onDelete={onDeleteTask} />
                </div>
              ))}
            </div>

            {columnTasks.length === 0 && (
              <div className="flex-1 flex items-center justify-center text-slate-500 text-sm animate-fade-in">
                No tasks
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
