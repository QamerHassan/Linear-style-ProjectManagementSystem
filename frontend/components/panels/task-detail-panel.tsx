"use client";

import { useState } from "react";
import type { Task, TeamMember, Comment } from "@/types";
import TimeTracker from "../features/time-tracker";
import { addCommentApi } from "@/lib/api";

interface TaskDetailPanelProps {
  task: Task;
  teamMembers: TeamMember[];
  onClose: () => void;
  onUpdate: (taskId: string, updates: Partial<Task>) => void; // ✅ string
}

export default function TaskDetailPanel({ task, teamMembers, onClose, onUpdate }: TaskDetailPanelProps) {
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      setIsSubmitting(true);

      // Persist comment to backend
      const created = await addCommentApi({
        taskId: Number(task.id),
        content: newComment.trim(),
      });

      const authorName =
        created.user && (created.user.firstName || created.user.lastName)
          ? `${created.user.firstName ?? ""} ${created.user.lastName ?? ""}`.trim()
          : created.user?.email ?? "Unknown user";

      const newLocalComment: Comment = {
        id: String(created.id),
        text: created.content,
        authorId: created.user ? String(created.user.id) : "0",
        authorName,
        createdAt: new Date(created.createdAt),
      };

      const updatedComments: Comment[] = [...(task.comments || []), newLocalComment];

      onUpdate(task.id, { comments: updatedComments });
      setNewComment("");
    } catch (error: any) {
      console.error("Failed to add comment", error);
      const message = error?.message || "Failed to add comment. Please try again.";
      if (typeof window !== "undefined") {
        alert(message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-96 bg-slate-900 border-l border-slate-700/50 flex flex-col h-screen overflow-hidden animate-slide-in">
      <div className="px-6 py-4 border-b border-slate-700/50 flex items-center justify-between animate-slide-down opacity-0">
        <h2 className="font-bold text-white">Task Details</h2>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-white transition-all duration-300 hover:rotate-90 transform"
        >
          ✕
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <div>
          <label className="text-xs font-semibold text-slate-400 uppercase">Title</label>
          <h3 className="text-lg font-bold text-white mt-2">{task.title}</h3>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-400 uppercase">Description</label>
          <p className="text-sm text-slate-300 mt-2">{task.description}</p>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-400 uppercase">Status</label>
          <select
            value={task.status}
            onChange={(e) => onUpdate(task.id, { status: e.target.value as Task["status"] })}
            className="w-full mt-2 px-3 py-2 bg-slate-800 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-400 uppercase">Priority</label>
          <select
            value={task.priority}
            onChange={(e) => onUpdate(task.id, { priority: e.target.value as Task["priority"] })}
            className="w-full mt-2 px-3 py-2 bg-slate-800 border border-slate-700 rounded text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>

        <TimeTracker
          taskId={task.id} // ✅ already string
          totalTime={task.timeTracked || 0}
          onTimeUpdate={(time) => onUpdate(task.id, { timeTracked: time })}
        />

        <div>
          <form onSubmit={handleAddComment}>
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded text-white resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
              rows={3}
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded font-medium disabled:opacity-50"
            >
              {isSubmitting ? "Adding..." : "Add Comment"}
            </button>
          </form>

          <div className="mt-4 space-y-2">
            {task.comments.map((comment) => (
              <div key={comment.id} className="text-sm text-slate-300">
                <span className="font-semibold text-white">{comment.authorName}: </span>
                {comment.text}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
