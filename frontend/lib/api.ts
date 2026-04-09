// lib/api.ts

function getApiBaseUrl() {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }

  if (typeof window !== "undefined") {
    const { protocol, hostname } = window.location;
    const fallbackPort = protocol === "https:" ? "5001" : "5021";
    return `${protocol}//${hostname}:${fallbackPort}`;
  }

  return "http://localhost:5021";
}

// Helper function to generate project key from name
function generateProjectKey(name: string): string {
  const cleaned = name
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .substring(0, 5);

  const suffix = Math.random().toString(36).substring(2, 5).toUpperCase();

  return cleaned || "PROJ" + suffix;
}

export interface AuthResponse {
  id: number;
  email: string;
  firstName: string | null;
  lastName: string | null;
  token: string;
  teamId: number;
  teamName: string | null;
}

// ✅ SINGLE SOURCE OF TRUTH FOR TOKEN
function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  
  // Get from localStorage (primary source)
  const token = localStorage.getItem("token");
  
  // Sync with window.__AUTH_TOKEN__
  if (token) {
    window.__AUTH_TOKEN__ = token;
  }
  
  return token;
}

// ✅ SAVE TOKEN TO BOTH PLACES
export function setAuthToken(token: string | null) {
  if (typeof window === "undefined") return;
  
  if (token) {
    localStorage.setItem("token", token);
    window.__AUTH_TOKEN__ = token;
  } else {
    localStorage.removeItem("token");
    window.__AUTH_TOKEN__ = null;
  }
}

// Generic request wrapper
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const API_BASE_URL = getApiBaseUrl();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> || {}),
  };

  // ✅ USE SINGLE TOKEN SOURCE
  const token = getAuthToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let res: Response;

  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch (error) {
    console.error("API request failed:", error);
    throw new Error(
      "Unable to reach the API. Make sure backend is running and URL is correct."
    );
  }

  if (!res.ok) {
    if (res.status === 401) {
      if (typeof window !== "undefined") {
        // ✅ CLEAR BOTH TOKEN SOURCES
        setAuthToken(null);
        window.location.href = "/auth";
      }
      throw new Error("Unauthorized - please login again");
    }

    let errorMessage = res.statusText;
    try {
      const errorBody = await res.json();
      if (errorBody?.message) errorMessage = errorBody.message;
    } catch {}

    throw new Error(errorMessage);
  }

  // Some endpoints (e.g. DELETE) return 204 No Content
  if (res.status === 204) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return undefined as any as T;
  }

  // Safely handle empty bodies
  const text = await res.text();
  if (!text) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return undefined as any as T;
  }

  return JSON.parse(text) as T;
}

//
// AUTH
//
export async function registerUser(params: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  teamName: string;
}): Promise<AuthResponse> {
  const response = await request<AuthResponse>("/api/Auth/register", {
    method: "POST",
    body: JSON.stringify(params),
  });
  
  // ✅ SAVE TOKEN AFTER SUCCESSFUL REGISTRATION
  if (response.token) {
    setAuthToken(response.token);
  }
  
  return response;
}

export async function loginUser(params: { email: string; password: string }): Promise<AuthResponse> {
  const response = await request<AuthResponse>("/api/Auth/login", {
    method: "POST",
    body: JSON.stringify(params),
  });
  
  // ✅ SAVE TOKEN AFTER SUCCESSFUL LOGIN
  if (response.token) {
    setAuthToken(response.token);
  }
  
  return response;
}

// ✅ LOGOUT FUNCTION
export function logout() {
  setAuthToken(null);
  if (typeof window !== "undefined") {
    window.location.href = "/auth";
  }
}

//
// PROJECTS
//
export interface ProjectDto {
  id: number;
  name: string | null;
  description: string | null;
  key: string | null;
  status: string | null;
  taskCount: number;
}

export async function getTeamProjects(teamId: number): Promise<ProjectDto[]> {
  return request<ProjectDto[]>(`/api/Projects/teams/${teamId}`, { method: "GET" });
}

export async function createProject(params: {
  teamId: number;
  name: string;
  description?: string;
  key?: string;
}): Promise<ProjectDto> {
  const projectKey = params.key || generateProjectKey(params.name);

  return request<ProjectDto>(`/api/Projects/teams/${params.teamId}`, {
    method: "POST",
    body: JSON.stringify({
      name: params.name,
      description: params.description || "",
      key: projectKey,
    }),
  });
}

//
// TASKS
//
export interface TaskDto {
  id: number;
  title: string | null;
  description: string | null;
  status: string | null;
  priority: string | null;
  assigneeId?: number | null;
  dueDate?: string | null;
  createdById?: number;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export async function getProjectTasks(projectId: number): Promise<TaskDto[]> {
  return request<TaskDto[]>(`/api/Tasks/projects/${projectId}`, { method: "GET" });
}

export async function createTask(params: {
  projectId: number;
  title: string;
  description?: string;
  priority: string;
  assigneeId?: number | null;
  dueDate?: string | null;
  createdById?: number;
}): Promise<TaskDto> {
  return request<TaskDto>("/api/Tasks", {
    method: "POST",
    body: JSON.stringify({
      projectId: params.projectId,
      title: params.title,
      description: params.description || "",
      priority: params.priority || "medium",
      assigneeId: params.assigneeId ?? null,
      dueDate: params.dueDate ?? null,
      createdById: params.createdById,
    }),
  });
}

export async function updateTaskApi(params: {
  taskId: number;
  updates: Partial<TaskDto>;
}): Promise<TaskDto> {
  return request<TaskDto>(`/api/Tasks/${params.taskId}`, {
    method: "PUT",
    body: JSON.stringify(params.updates),
  });
}

export async function deleteTaskApi(taskId: number): Promise<void> {
  await request<void>(`/api/Tasks/${taskId}`, { method: "DELETE" });
}

//
// TEAMS
//
export interface UserSummary {
  id: number;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  avatar: string | null;
}

export interface TeamDto {
  id: number;
  name: string | null;
  description: string | null;
  owner: UserSummary | null;
  members: UserSummary[];
}

export async function getCurrentTeam(): Promise<TeamDto> {
  return request<TeamDto>("/api/Teams/current", { method: "GET" });
}

export async function addTeamMember(params: { teamId: number; email: string; role?: string }): Promise<TeamDto> {
  return request<TeamDto>(`/api/Teams/${params.teamId}/members`, {
    method: "POST",
    body: JSON.stringify({ email: params.email, role: params.role ?? "Member" }),
  });
}

export async function removeTeamMember(params: { teamId: number; userId: number }): Promise<void> {
  await request<void>(`/api/Teams/${params.teamId}/members/${params.userId}`, { method: "DELETE" });
}

//
// TIME ENTRIES
//
export interface TimeEntry {
  id: number;
  workTaskId: number;
  userId: number;
  startTime: string;
  endTime?: string | null;
  hours: number;
  date: string;
}

export interface TimeSummary {
  taskId: number;
  totalHours: number;
}

export async function startTimeEntry(taskId: number): Promise<TimeEntry> {
  return request<TimeEntry>("/api/TimeEntries/start", {
    method: "POST",
    body: JSON.stringify({ taskId }),
  });
}

export async function stopTimeEntry(taskId: number): Promise<TimeEntry> {
  return request<TimeEntry>("/api/TimeEntries/stop", {
    method: "POST",
    body: JSON.stringify({ taskId }),
  });
}

export async function getTaskTimeTotal(taskId: number): Promise<TimeSummary> {
  return request<TimeSummary>(`/api/TimeEntries/tasks/${taskId}/total`, {
    method: "GET",
  });
}

//
// REPORTS
//
export interface ProjectTimeSummary {
  projectId: number;
  totalHours: number;
  tasks: { taskId: number; title: string; totalHours: number }[];
  users: { userId: number; totalHours: number }[];
}

export async function getProjectTimeSummary(projectId: number): Promise<ProjectTimeSummary> {
  return request<ProjectTimeSummary>(`/api/Reports/projects/${projectId}/time-summary`, {
    method: "GET",
  });
}

//
// COMMENTS
//

export interface CommentApiDto {
  id: number;
  content: string;
  createdAt: string;
  user: {
    id: number;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    avatar: string | null;
  } | null;
}

export async function addCommentApi(params: {
  taskId: number;
  content: string;
}): Promise<CommentApiDto> {
  return request<CommentApiDto>("/api/Comments", {
    method: "POST",
    body: JSON.stringify({
      taskId: params.taskId,
      content: params.content,
    }),
  });
}

// Global window extension
declare global {
  interface Window {
    __AUTH_TOKEN__: string | null;
  }
}