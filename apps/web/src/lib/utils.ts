import { format, parseISO } from "date-fns";
import { currentUser, projects, tasks, users } from "@/lib/mock-data";
import type { Locale, Priority, Project, Task, TaskStatus, User } from "@/lib/types";
import { vi } from "@/lib/i18n/vi";
import { en } from "@/lib/i18n/en";
import type { I18nKey } from "@/lib/i18n/vi";

export const dictionaries: Record<Locale, Record<string, string>> = {
  vi: {
    dashboard: "Dashboard",
    projects: "Dự án",
    myTasks: "Việc của tôi",
    calendar: "Lịch",
    analytics: "Phân tích",
    organization: "Tổ chức",
    kpi: "KPI",
    okr: "OKR",
    reviews: "Đánh giá",
    reports: "Báo cáo",
    searchHub: "Tìm kiếm",
    notifications: "Thông báo",
    automations: "Automation",
    settings: "Cài đặt",
    search: "Tìm task, mã hoặc assignee",
    onTrack: "Đúng tiến độ",
    atRisk: "Có rủi ro",
    offTrack: "Lệch tiến độ",
    timeline: "Timeline",
    list: "Danh sách",
    board: "Kanban",
    filters: "Bộ lọc",
    focusWeek: "Trọng tâm tuần này"
  },
  en: {
    dashboard: "Dashboard",
    projects: "Projects",
    myTasks: "My tasks",
    calendar: "Calendar",
    analytics: "Analytics",
    organization: "Organization",
    kpi: "KPI",
    okr: "OKR",
    reviews: "Reviews",
    reports: "Reports",
    searchHub: "Search",
    notifications: "Notifications",
    automations: "Automations",
    settings: "Settings",
    search: "Search by task, code or assignee",
    onTrack: "On track",
    atRisk: "At risk",
    offTrack: "Off track",
    timeline: "Timeline",
    list: "List",
    board: "Kanban",
    filters: "Filters",
    focusWeek: "Focus this week"
  }
};

const i18nDict = { vi, en } as const;

export function t(locale: Locale, key: string) {
  return dictionaries[locale][key] ?? key;
}

export function t2(key: I18nKey, locale: "vi" | "en" = "vi"): string {
  return i18nDict[locale][key] ?? key;
}

export function formatDate(value: string) {
  return format(parseISO(value), "dd/MM");
}

export function getUser(userId: string): User | undefined {
  return users.find((user) => user.id === userId);
}

export function getProject(projectId: string): Project | undefined {
  return projects.find((project) => project.id === projectId);
}

export function getTasksByProject(projectId: string) {
  return tasks.filter((task) => task.projectId === projectId);
}

export function getTask(taskId: string) {
  return tasks.find((task) => task.id === taskId);
}

export function getTasksByStatus(projectId: string, status: TaskStatus) {
  return tasks.filter((task) => task.projectId === projectId && task.status === status);
}

export function getMyTasks() {
  return tasks.filter((task) => task.assigneeId === currentUser.id);
}

export function getPriorityTone(priority: Priority) {
  switch (priority) {
    case "Urgent":
      return { label: "Urgent", color: "var(--danger)" };
    case "High":
      return { label: "High", color: "var(--accent)" };
    case "Normal":
      return { label: "Normal", color: "var(--info)" };
    case "Low":
      return { label: "Low", color: "var(--success)" };
  }
}

export function getStatusTone(status: TaskStatus) {
  switch (status) {
    case "Backlog":
      return "rgba(63, 125, 178, 0.12)";
    case "In Progress":
      return "rgba(239, 143, 69, 0.14)";
    case "Review":
      return "rgba(197, 140, 43, 0.14)";
    case "Done":
      return "rgba(59, 143, 99, 0.14)";
  }
}

export function countTasks(status?: TaskStatus) {
  return status ? tasks.filter((task) => task.status === status).length : tasks.length;
}

export function sumEstimateHours(taskList: Task[]) {
  return taskList.reduce((sum, task) => sum + task.estimateHours, 0);
}

export function sumActualHours(taskList: Task[]) {
  return taskList.reduce((sum, task) => sum + task.actualHours, 0);
}
