export type Locale = "vi" | "en";

export type Priority = "Urgent" | "High" | "Normal" | "Low";
export type TaskStatus = "Backlog" | "In Progress" | "Review" | "Done";

export interface User {
  id: string;
  name: string;
  role: string;
  department: string;
  permissions?: string[];
}

export interface Comment {
  id: string;
  authorId: string;
  content: string;
  createdAt: string;
}

export interface TimeLogEntry {
  id: string;
  userId: string;
  hours: number;
  description: string;
  loggedDate: string;
}

export interface Activity {
  id: string;
  actorId: string;
  content: string;
  createdAt: string;
}

export interface Task {
  id: string;
  code: string;
  title: string;
  description: string;
  assigneeId: string;
  reporterId: string;
  projectId: string;
  status: TaskStatus;
  priority: Priority;
  tags: string[];
  startDate: string;
  dueDate: string;
  estimateHours: number;
  actualHours: number;
  progress: number;
  dependencies: string[];
  checklistDone: number;
  checklistTotal: number;
  recurring: boolean;
  comments: Comment[];
  timeLogs: TimeLogEntry[];
  activities: Activity[];
}

export interface Project {
  id: string;
  name: string;
  department: string;
  ownerId: string;
  objective: string;
  progress: number;
  health: "On track" | "At risk" | "Off track";
  dueDate: string;
  statuses: TaskStatus[];
}
