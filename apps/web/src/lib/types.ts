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

export interface ChecklistItem {
  id: string;
  title: string;
  isDone: boolean;
}

export interface CustomFieldValue {
  key: string;
  value: string;
}

export interface TimeLogEntry {
  id: string;
  userId: string;
  hours: number;
  description: string;
  loggedDate: string;
}

export interface TaskAttachment {
  id: string;
  name: string;
  kind: "FILE" | "IMAGE" | "LINK";
  url: string;
  mimeType: string;
  sizeBytes: number;
  uploadedById: string;
  createdAt: string;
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
  parentTaskId?: string;
  recurringPattern?: string;
  sourceTemplateId?: string;
  sourceTemplateName?: string;
  customFields: CustomFieldValue[];
  checklistDone: number;
  checklistTotal: number;
  recurring: boolean;
  checklistItems: ChecklistItem[];
  subtasks: {
    id: string;
    code: string;
    title: string;
    status: TaskStatus;
    progress: number;
    assigneeId: string;
  }[];
  comments: Comment[];
  attachments: TaskAttachment[];
  timeLogs: TimeLogEntry[];
  activities: Activity[];
}

export interface TaskTemplate {
  id: string;
  projectId: string;
  title: string;
  description: string;
  defaultAssigneeId: string;
  priority: Priority;
  estimateHours: number;
  tags: string[];
  recurringPattern: string;
  checklistItems: string[];
  customFields: CustomFieldValue[];
  createdById: string;
  createdAt: string;
}

export interface ProjectDocument {
  id: string;
  projectId: string;
  linkedTaskId: string;
  ownerId: string;
  title: string;
  summary: string;
  content: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  version: number;
  createdAt: string;
  updatedAt: string;
  revisions: {
    id: string;
    version: number;
    title: string;
    summary: string;
    content: string;
    editedById: string;
    createdAt: string;
  }[];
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
