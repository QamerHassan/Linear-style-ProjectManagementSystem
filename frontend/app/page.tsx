"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/layout/sidebar";
import MainContent from "@/components/layout/main-content";
import TaskDetailPanel from "@/components/panels/task-detail-panel";
import type { Project, Task } from "@/types/index";
import { useStore } from "@/lib/store";
import {
  createProject,
  createTask,
  deleteTaskApi,
  getProjectTasks,
  getTeamProjects,
  updateTaskApi,
} from "@/lib/api";

export default function Page() {
  const router = useRouter();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [animateIn, setAnimateIn] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const user = useStore((state) => state.user);
  const isAuthenticated = useStore((state) => state.isAuthenticated);
  const projects = useStore((state) => state.projects);
  const tasks = useStore((state) => state.tasks);
  const setProjects = useStore((state) => state.setProjects);
  const setTasks = useStore((state) => state.setTasks);
  const addProject = useStore((state) => state.addProject);
  const addTask = useStore((state) => state.addTask);
  const updateTask = useStore((state) => state.updateTask);
  const deleteTask = useStore((state) => state.deleteTask);
  const logout = useStore((state) => state.logout);

  const [currentProjectId, setCurrentProjectId] = useState<string | null>(
    projects.length > 0 ? projects[0].id : null
  );

  // Check authentication
  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth");
    }
  }, [isAuthenticated, router]);

  // Load projects on mount
  useEffect(() => {
    if (!user) return;

    const loadProjects = async () => {
      try {
        const apiProjects = await getTeamProjects(user.teamId);

        const mapped: Project[] = apiProjects.map((p) => ({
          id: String(p.id),
          name: p.name ?? "Untitled project",
          description: p.description ?? "",
          color: "#5e6ad2",
          archived: p.status === "Archived",
          createdAt: new Date(),
          teamMembers: [],
        }));

        setProjects(mapped);

        // If we don't have a current project yet (e.g. fresh login),
        // automatically select the first project and load its tasks
        if (mapped.length > 0 && !currentProjectId) {
          const firstProjectId = mapped[0].id;
          setCurrentProjectId(firstProjectId);
          await loadTasksForProject(firstProjectId);
        }

        setApiError(null);
      } catch (e) {
        console.error("Failed to load projects", e);
        setApiError(
          e instanceof Error ? e.message : "Unable to load projects from API."
        );
      }
    };

    loadProjects();
  }, [user]);

  // Page animation
  useEffect(() => {
    setTimeout(() => setAnimateIn(true), 100);
  }, []);

  // Current project
  const currentProject = useMemo(() => {
    return projects.find((p) => p.id === currentProjectId) || null;
  }, [projects, currentProjectId]);

  // Helper: load tasks for a given project from API
  const loadTasksForProject = async (projectId: string) => {
    try {
      const apiTasks = await getProjectTasks(Number(projectId));

      const mapped: Task[] = apiTasks.map((t) => ({
        id: String(t.id),
        title: t.title ?? "",
        description: t.description ?? "",
        status: (t.status?.toLowerCase() as Task["status"]) || "todo",
        priority: (t.priority?.toLowerCase() as Task["priority"]) || "medium",
        projectId: projectId,
        assigneeId: t.assigneeId ? String(t.assigneeId) : undefined,
        deadline: t.dueDate ? new Date(t.dueDate) : undefined,
        createdAt: new Date(t.createdAt),
        comments: [],
        timeTracked: 0,
      }));

      setTasks(mapped);
      setApiError(null);
    } catch (e) {
      console.error("Failed to load tasks", e);
      setApiError(
        e instanceof Error ? e.message : "Unable to load tasks for this project."
      );
    }
  };

  // Select project
  const selectProject = async (projectId: string) => {
    setCurrentProjectId(projectId);
    setSelectedTask(null);
    await loadTasksForProject(projectId);
  };

  // Create project
  const handleCreateProject = async (
    name: string,
    description: string,
    color: string
  ) => {
    if (!user) {
      console.error("No user found");
      setApiError("User not authenticated");
      return;
    }

    try {
      const apiProject = await createProject({
        teamId: user.teamId,
        name,
        description,
      });

      const newProject: Project = {
        id: String(apiProject.id),
        name: apiProject.name ?? name,
        description: apiProject.description ?? description,
        color,
        archived: apiProject.status === "Archived",
        createdAt: new Date(),
        teamMembers: [],
      };

      addProject(newProject);
      setCurrentProjectId(newProject.id);
      setApiError(null);
    } catch (e) {
      console.error("Failed to create project - Full error:", e);
      setApiError(e instanceof Error ? e.message : "Unable to create project via API.");
      alert(`Error creating project: ${apiError}`);
    }
  };

  // Create task (updated to include createdById)
  const handleCreateTask = async (
    title: string,
    description: string,
    priority: "low" | "medium" | "high"
  ) => {
    if (!currentProject || !user) return;

    try {
      const apiTask = await createTask({
        projectId: Number(currentProject.id),
        title,
        description,
        priority,
        createdById: user.id, // Pass current user ID
      });

      const newTask: Task = {
        id: String(apiTask.id),
        title: apiTask.title ?? title,
        description: apiTask.description ?? description,
        status: (apiTask.status?.toLowerCase() as Task["status"]) || "todo",
        priority: (apiTask.priority?.toLowerCase() as Task["priority"]) || priority,
        projectId: currentProject.id,
        assigneeId: apiTask.assigneeId ? String(apiTask.assigneeId) : undefined,
        deadline: apiTask.dueDate ? new Date(apiTask.dueDate) : undefined,
        createdAt: new Date(apiTask.createdAt),
        comments: [],
        timeTracked: 0,
      };

      addTask(newTask);
      setApiError(null);
    } catch (e) {
      console.error("Failed to create task", e);
      setApiError(
        e instanceof Error ? e.message : "Unable to create task via API."
      );
    }
  };

  // Update task
  const handleUpdateTask = async (taskId: string, updates: Partial<Task>) => {
    const existing = tasks.find((t) => t.id === taskId);
    if (!existing) return;

    updateTask(taskId, updates);

    try {
      const apiUpdates: any = {};

      if (updates.title !== undefined) apiUpdates.title = updates.title;
      if (updates.description !== undefined) apiUpdates.description = updates.description;
      if (updates.status !== undefined) apiUpdates.status = updates.status;
      if (updates.priority !== undefined) apiUpdates.priority = updates.priority;

      if (updates.assigneeId !== undefined) {
        apiUpdates.assigneeId = updates.assigneeId ? Number(updates.assigneeId) : null;
      }

      if (updates.deadline !== undefined) {
        apiUpdates.dueDate = updates.deadline ? updates.deadline.toISOString() : null;
      }

      await updateTaskApi({
        taskId: Number(taskId),
        updates: apiUpdates,
      });

      setApiError(null);
    } catch (e) {
      console.error("Failed to update task", e);
      setApiError(
        e instanceof Error ? e.message : "Unable to update task via API."
      );
    }
  };

  // Delete task
  const handleDeleteTask = async (taskId: string) => {
    deleteTask(taskId);

    try {
      await deleteTaskApi(Number(taskId));
      setApiError(null);
    } catch (e) {
      console.error("Failed to delete task", e);
      setApiError(
        e instanceof Error ? e.message : "Unable to delete task via API."
      );
    }
  };

  // Logout handler
  const handleLogout = () => {
    logout();
    router.push("/auth");
  };

  // Tasks of current project
  const projectTasks = useMemo(() => {
    return currentProject
      ? tasks.filter((t) => t.projectId === currentProject.id)
      : [];
  }, [currentProject, tasks]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-300">
        Redirecting to login...
      </div>
    );
  }

  return (
    <div
      className={`flex h-screen bg-slate-950 transition-opacity duration-700 ${
        animateIn ? "opacity-100" : "opacity-0"
      }`}
    >
      <Sidebar
        projects={projects}
        currentProject={currentProject}
        onSelectProject={selectProject}
        onCreateProject={handleCreateProject}
        onLogout={handleLogout}
        user={user}
      />

      <MainContent
        currentProject={currentProject}
        tasks={projectTasks}
        onSelectTask={setSelectedTask}
        onCreateTask={handleCreateTask}
        onUpdateTask={handleUpdateTask}
        onDeleteTask={handleDeleteTask}
        apiError={apiError}
      />

      {selectedTask && (
        <TaskDetailPanel
          task={selectedTask}
          teamMembers={currentProject?.teamMembers || []}
          onClose={() => setSelectedTask(null)}
          onUpdate={handleUpdateTask}
        />
      )}
    </div>
  );
}
