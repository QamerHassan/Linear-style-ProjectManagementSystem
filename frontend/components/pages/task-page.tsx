"use client";

import { useState } from "react";
import type { Task, TeamMember } from "@/types";
import TaskBoard from "../features/task-board";
import CreateTaskModal from "../modals/create-task-modal";
import TaskDetailPanel from "../panels/task-detail-panel";

interface TaskPageProps {
  initialTasks: Task[];
  teamMembers: TeamMember[];
  projectId: string;
}

export default function TaskPage({ initialTasks, teamMembers, projectId }: TaskPageProps) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const handleSelectTask = (task: Task) => setSelectedTask(task);
  const handleCloseDetail = () => setSelectedTask(null);

  const handleUpdateTask = (taskId: string, updates: Partial<Task>) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, ...updates } : t))
    );

    if (selectedTask?.id === taskId) {
      setSelectedTask((prev) => (prev ? { ...prev, ...updates } : prev));
    }
  };

  // ✅ FIXED: Signature matches CreateTaskModal's onCreate prop
  const handleCreateTask = (
    title: string,
    description: string,
    priority: "low" | "medium" | "high"
  ) => {
    const task: Task = {
      id: Date.now().toString(),
      title,
      description,
      priority,
      projectId: projectId,
      status: "todo",
      assigneeId: undefined,
      deadline: undefined,
      createdAt: new Date(),
      comments: [],
      timeTracked: 0,
    };
    setTasks((prev) => [...prev, task]);
  };

  return (
    <div className="relative h-screen flex overflow-hidden">
      <TaskBoard
        tasks={tasks}
        onSelectTask={handleSelectTask}
        onUpdateTask={handleUpdateTask}
        onDeleteTask={(id) => setTasks((prev) => prev.filter((t) => t.id !== id))}
        onCreateTask={() => setIsCreateModalOpen(true)}
      />

      {selectedTask && (
        <TaskDetailPanel
          task={selectedTask}
          teamMembers={teamMembers}
          onClose={handleCloseDetail}
          onUpdate={handleUpdateTask}
        />
      )}

      {isCreateModalOpen && (
        <CreateTaskModal
          onClose={() => setIsCreateModalOpen(false)}
          onCreate={handleCreateTask}
        />
      )}
    </div>
  );
}