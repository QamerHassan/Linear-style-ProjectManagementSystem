// frontend/types/index.ts

export interface User {
  id: number; // numeric
  email: string;
  name: string;
  teamId: number;
  teamName: string;
  token: string;
  role: string;
  avatar: string;
}

export interface TeamMember {
  id: number; // numeric
  name: string;
  email: string;
  role: string;
  avatar: string;
}

export interface Project {
  id: string; // string ID
  name: string;
  description: string;
  color: string;
  archived: boolean;
  createdAt: Date;
  teamMembers: TeamMember[];
}

export interface Comment {
  id: string; // string ID
  text: string;
  authorId: string; // string ID
  authorName: string;
  createdAt: Date;
}

export interface Task {
  id: string; // string ID
  title: string;
  description: string;
  status: "todo" | "in-progress" | "done" | "cancelled";
  priority: "low" | "medium" | "high" | "urgent";
  projectId: string; // string ID
  assigneeId?: string; // string ID
  deadline?: Date;
  createdAt: Date;
  comments: Comment[];
  timeTracked: number;
}
