// frontend/lib/store.ts
import { create } from "zustand";
import type { User, Project, Task, TeamMember } from "@/types/store";

interface StoreState {
  user: User | null;
  isAuthenticated: boolean;

  setUser: (user: User | null) => void;
  logout: () => void;

  projects: Project[];
  setProjects: (projects: Project[]) => void;
  addProject: (project: Project) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;

  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;

  teamMembers: TeamMember[];
  setTeamMembers: (members: TeamMember[]) => void;
  addTeamMember: (member: TeamMember) => void;
  removeTeamMember: (id: number) => void;
}

export const useStore = create<StoreState>((set) => ({
  user: null,
  isAuthenticated: false,

  setUser: (user) => {
    set({ user, isAuthenticated: !!user });
    if (typeof window !== "undefined") {
      if (user?.token) {
        // @ts-ignore
        window.__AUTH_TOKEN__ = user.token;
        localStorage.setItem("authToken", user.token);
        localStorage.setItem("user", JSON.stringify(user));
      } else {
        // @ts-ignore
        window.__AUTH_TOKEN__ = null;
        localStorage.removeItem("authToken");
        localStorage.removeItem("user");
      }
    }
  },

  logout: () => {
    set({ user: null, isAuthenticated: false, projects: [], tasks: [], teamMembers: [] });
    if (typeof window !== "undefined") {
      // @ts-ignore
      window.__AUTH_TOKEN__ = null;
      localStorage.clear();
    }
  },

  projects: [],
  setProjects: (projects) => set({ projects }),
  addProject: (project) => set((state) => ({ projects: [...state.projects, project] })),
  updateProject: (id, updates) =>
    set((state) => ({
      projects: state.projects.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    })),
  deleteProject: (id) =>
    set((state) => ({
      projects: state.projects.filter((p) => p.id !== id),
      tasks: state.tasks.filter((t) => t.projectId !== id),
    })),

  tasks: [],
  setTasks: (tasks) => set({ tasks }),
  addTask: (task) => set((state) => ({ tasks: [...state.tasks, task] })),
  updateTask: (id, updates) =>
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    })),
  deleteTask: (id) => set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })),

  teamMembers: [],
  setTeamMembers: (members) => set({ teamMembers: members }),
  addTeamMember: (member) => set((state) => ({ teamMembers: [...state.teamMembers, member] })),
  removeTeamMember: (id) => set((state) => ({ teamMembers: state.teamMembers.filter((m) => m.id !== id) })),
}));
