"use client";

import { useState, useEffect } from "react";
import type { Task } from "@/types";

export function useTasks(projectId: string) { // ✅ string
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:5021/api/tasks?projectId=${projectId}`);
      if (!res.ok) throw new Error("Failed to fetch tasks");
      const data: Task[] = await res.json();
      setTasks(data);
    } catch (err: any) {
      setError(err?.message || "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const createTask = async (task: Omit<Task, "id" | "createdAt" | "comments" | "timeTracked">) => {
    try {
      const res = await fetch("http://localhost:5021/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(task),
      });
      if (!res.ok) throw new Error("Failed to create task");
      const newTask: Task = await res.json();
      setTasks((prev) => [...prev, newTask]);
    } catch (err: any) {
      console.error(err);
    }
  };

  const updateTask = async (taskId: string, updates: Partial<Task>) => { // ✅ string
    try {
      const res = await fetch(`http://localhost:5021/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error("Failed to update task");
      const updated: Task = await res.json();
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t))); // ✅ string comparison
    } catch (err: any) {
      console.error(err);
    }
  };

  const deleteTask = async (taskId: string) => { // ✅ string
    try {
      const res = await fetch(`http://localhost:5021/api/tasks/${taskId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete task");
      setTasks((prev) => prev.filter((t) => t.id !== taskId)); // ✅ string comparison
    } catch (err: any) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [projectId]);

  return { tasks, loading, error, createTask, updateTask, deleteTask, fetchTasks };
}
