"use client"

import type { Task } from "@/types/index"

interface TaskCardProps {
  task: Task
  onSelect: (task: Task) => void
  onDelete: (taskId: string) => void   // expects string
}

export default function TaskCard({ task, onSelect, onDelete }: TaskCardProps) {
  const priorityColors = {
    high: "bg-red-500/10 border-red-500/30 text-red-400",
    medium: "bg-yellow-500/10 border-yellow-500/30 text-yellow-400",
    low: "bg-green-500/10 border-green-500/30 text-green-400",
    urgent: "bg-purple-500/10 border-purple-500/30 text-purple-400",
  }

  const timeFormatted = task.timeTracked
    ? `${Math.floor(task.timeTracked / 60)}h ${task.timeTracked % 60}m`
    : "0m"

  return (
    <div
      onClick={() => onSelect(task)}
      className="bg-slate-800 border border-slate-700 rounded-lg p-3 cursor-pointer group transition-all duration-300 hover:bg-slate-700/50 hover:border-indigo-500/50 hover:scale-[1.02] hover:shadow-lg hover:shadow-indigo-500/10"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h4 className="font-medium text-white text-sm flex-1 group-hover:text-indigo-400 transition-colors duration-300">
          {task.title}
        </h4>

        <button
          onClick={(e) => {
            e.stopPropagation()
            onDelete(String(task.id))   // ✅ FIX: Convert number → string
          }}
          className="text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all duration-300 transform hover:scale-125 hover:rotate-90"
        >
          ✕
        </button>
      </div>

      <p className="text-xs text-slate-400 mb-3 line-clamp-2">{task.description}</p>

      <div className="flex items-center justify-between flex-wrap gap-2">
        <span
          className={`text-xs px-2 py-1 rounded border transition-all duration-300 ${priorityColors[task.priority]}`}
        >
          {task.priority}
        </span>

        <div className="flex items-center gap-1 text-xs text-slate-400 transition-all duration-300 group-hover:text-indigo-400">
          <span>⏱️</span>
          <span>{timeFormatted}</span>
        </div>
      </div>

      {task.deadline && (
        <div className="mt-2 text-xs text-slate-400 transition-colors duration-300 group-hover:text-slate-300">
          Due: {new Date(task.deadline).toLocaleDateString()}
        </div>
      )}
    </div>
  )
}
