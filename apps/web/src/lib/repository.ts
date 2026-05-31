import {
  AttachmentKind,
  AutomationActionType,
  AutomationExecutionStatus,
  AutomationTriggerType,
  KpiAssignmentStatus,
  KpiCheckInConfidence,
  KpiDirection,
  KpiTrafficLight,
  NotificationChannel,
  NotificationStatus,
  NotificationType,
  ProjectHealth,
  ReportExportFormat,
  ReportExportStatus,
  ReportExportType,
  ScheduledReportFrequency,
  TaskDependencyType,
  TaskPriority,
  TaskStatusCategory,
  UserRoleType
} from "@prisma/client";
import { getCurrentUserRecord } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { enqueueBackgroundJob, isQueueConfigured } from "@/lib/queue";
import type {
  CustomFieldValue,
  Locale,
  Priority,
  Project,
  ProjectDocument,
  Task,
  TaskStatus,
  TaskTemplate,
  User
} from "@/lib/types";

type DashboardData = {
  currentUser: User;
  projects: Project[];
  tasks: Task[];
  users: User[];
  kpiSummary: {
    activeAssignments: number;
    averageScore: number;
    pendingApprovals: number;
  };
};

type KpiOverview = {
  currentUser: User;
  categories: {
    id: string;
    name: string;
    color: string | null;
  }[];
  kpis: {
    id: string;
    name: string;
    description: string | null;
    categoryName: string | null;
    departmentName: string | null;
    updateFrequency: string;
    calculationType: string;
    unit: string | null;
  }[];
  assignments: {
    id: string;
    kpiId: string;
    kpiName: string;
    status: string;
    owner: User;
    approver: User | null;
    periodLabel: string;
    targetValue: number;
    currentValue: number;
    score: number;
    weight: number;
    trafficLight: "RED" | "YELLOW" | "GREEN";
    latestNote: string;
    checkIns: {
      id: string;
      value: number;
      progress: number;
      confidence: string;
      note: string;
      trafficLight: string;
      scoreSnapshot: number;
      createdAt: string;
      userId: string;
    }[];
  }[];
  users: User[];
};

type OkrOverview = {
  currentUser: User;
  periods: {
    id: string;
    name: string;
    type: string;
    startDate: string;
    endDate: string;
  }[];
  objectives: {
    id: string;
    title: string;
    description: string;
    status: string;
    progress: number;
    health: "RED" | "YELLOW" | "GREEN";
    owner: User;
    approver: User | null;
    parentId: string | null;
    periodName: string;
    departmentName: string;
    keyResults: {
      id: string;
      title: string;
      description: string;
      targetValue: number;
      currentValue: number;
      unit: string;
      progress: number;
      health: "RED" | "YELLOW" | "GREEN";
      linkedKpiId: string | null;
      linkedKpiName: string | null;
      checkIns: {
        id: string;
        value: number;
        progress: number;
        confidence: string;
        note: string;
        health: string;
        createdAt: string;
        userId: string;
      }[];
      linkedTasks: {
        id: string;
        title: string;
      }[];
    }[];
  }[];
  users: User[];
};

type ReviewOverview = {
  currentUser: User;
  cycles: {
    id: string;
    name: string;
    type: string;
    status: string;
    startDate: string;
    endDate: string;
    reviewTypes: string[];
  }[];
  entries: {
    id: string;
    cycleId: string;
    cycleName: string;
    reviewee: User;
    reviewer: User;
    type: string;
    status: string;
    rating: number;
    achievements: string;
    nextGoals: string;
    kpiScoreSnapshot: number;
    okrScoreSnapshot: number;
    reviewScore: number;
    performanceScore: number;
    bonusMultiplier: number;
    bonusAmount: number;
    answers: { question: string; answer: string }[];
  }[];
  users: User[];
};

type ReportsOverview = {
  currentUser: User;
  dashboard: {
    totalTasks: number;
    completedTasks: number;
    activeProjects: number;
    avgKpiScore: number;
    avgOkrProgress: number;
    avgPerformanceScore: number;
  };
  workload: {
    userId: string;
    userName: string;
    openTasks: number;
    estimateHours: number;
    actualHours: number;
  }[];
  projectHealth: {
    projectId: string;
    name: string;
    progress: number;
    health: string;
  }[];
  kpiReport: {
    ownerName: string;
    assignmentCount: number;
    avgScore: number;
  }[];
  okrReport: {
    ownerName: string;
    objectiveCount: number;
    avgProgress: number;
  }[];
  performanceReport: {
    revieweeName: string;
    performanceScore: number;
    bonusAmount: number;
    cycleName: string;
  }[];
  exports: {
    id: string;
    type: string;
    format: string;
    status: string;
    fileName: string;
    createdAt: string;
    completedAt: string | null;
    requestedByName: string;
  }[];
  scheduledReports: {
    id: string;
    name: string;
    type: string;
    format: string;
    frequency: string;
    recipientMode: string;
    isActive: boolean;
    nextRunAt: string | null;
    lastRunAt: string | null;
  }[];
};

type SearchOverview = {
  currentUser: User;
  query: string;
  counts: {
    projects: number;
    tasks: number;
    documents: number;
    kpis: number;
    objectives: number;
    users: number;
  };
  projects: {
    id: string;
    name: string;
    objective: string;
  }[];
  tasks: {
    id: string;
    title: string;
    code: string;
    projectId: string;
    status: string;
  }[];
  documents: {
    id: string;
    title: string;
    projectId: string;
    status: string;
  }[];
  kpis: {
    id: string;
    name: string;
    updateFrequency: string;
  }[];
  objectives: {
    id: string;
    title: string;
    status: string;
  }[];
  users: {
    id: string;
    name: string;
    department: string;
  }[];
};

type NotificationOverview = {
  currentUser: User;
  unreadCount: number;
  notifications: {
    id: string;
    type: string;
    channel: string;
    status: string;
    title: string;
    message: string;
    entityType: string;
    entityId: string;
    actionUrl: string;
    createdAt: string;
    readAt: string | null;
  }[];
  preference: {
    inAppEnabled: boolean;
    emailEnabled: boolean;
    pushEnabled: boolean;
    digestEnabled: boolean;
    taskAssigned: boolean;
    taskStatusChanged: boolean;
    kpiAlerts: boolean;
    reviewReminders: boolean;
    weeklySummary: boolean;
    quietHoursStart: string;
    quietHoursEnd: string;
    webhookUrl: string;
  };
};

type AutomationOverview = {
  currentUser: User;
  rules: {
    id: string;
    name: string;
    description: string;
    triggerType: string;
    actionType: string;
    isActive: boolean;
    isSystem: boolean;
    cronExpression: string;
    lastRunAt: string | null;
    runAsUserName: string;
    conditionSummary: string;
    actionSummary: string;
  }[];
  executions: {
    id: string;
    ruleId: string;
    ruleName: string;
    status: string;
    resultSummary: string;
    errorMessage: string;
    createdAt: string;
  }[];
  users: User[];
};

function mapRole(position?: string | null, level?: string | null) {
  return [position, level].filter(Boolean).join(" · ") || "Employee";
}

function mapUser(user: {
  id: string;
  fullName: string;
  position: string | null;
  level: string | null;
  department?: { name: string } | null;
  roles?: { role: UserRoleType }[];
}) {
  const permissions = derivePermissions(user.roles?.map((item) => item.role) ?? []);
  return {
    id: user.id,
    name: user.fullName,
    role: mapRole(user.position, user.level),
    department: user.department?.name ?? "General",
    permissions
  } satisfies User;
}

function derivePermissions(roles: UserRoleType[]) {
  const set = new Set<string>();
  for (const role of roles) {
    if (role === "SUPER_ADMIN" || role === "ORG_ADMIN") {
      set.add("org.manage");
      set.add("department.manage");
      set.add("user.manage");
      set.add("review.manage");
      set.add("salary.view");
      set.add("automation.manage");
      set.add("notification.manage");
    }
    if (role === "HR_MANAGER") {
      set.add("user.manage");
      set.add("review.manage");
      set.add("salary.view");
      set.add("notification.manage");
    }
    if (role === "MANAGER" || role === "LEADER" || role === "DIRECTOR") {
      set.add("team.manage");
      set.add("review.approve");
      set.add("automation.manage");
    }
  }
  return [...set];
}

function mapPriority(priority: TaskPriority): Priority {
  switch (priority) {
    case "URGENT":
      return "Urgent";
    case "HIGH":
      return "High";
    case "LOW":
      return "Low";
    default:
      return "Normal";
  }
}

function mapStatus(name: string): TaskStatus {
  if (name === "Backlog" || name === "In Progress" || name === "Review" || name === "Done") {
    return name;
  }
  return "Backlog";
}

function mapHealth(health: ProjectHealth): Project["health"] {
  switch (health) {
    case "AT_RISK":
      return "At risk";
    case "OFF_TRACK":
      return "Off track";
    default:
      return "On track";
  }
}

function safeParseArray(value?: string | null) {
  if (!value) {
    return [] as string[];
  }
  try {
    return JSON.parse(value) as string[];
  } catch {
    return [];
  }
}

function safeParseJson<T>(value: string | null | undefined, fallback: T): T {
  if (!value) {
    return fallback;
  }
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function parseCustomFields(value: string | null | undefined) {
  const pairs = safeParseJson<CustomFieldValue[]>(value, []);
  return pairs
    .filter((item) => item && typeof item.key === "string" && typeof item.value === "string")
    .map((item) => ({
      key: item.key.trim(),
      value: item.value.trim()
    }))
    .filter((item) => item.key.length > 0);
}

function serializeCustomFields(fields: CustomFieldValue[]) {
  return JSON.stringify(
    fields
      .map((item) => ({
        key: item.key.trim(),
        value: item.value.trim()
      }))
      .filter((item) => item.key.length > 0)
  );
}

function parseChecklistTemplate(value: string | null | undefined) {
  const items = safeParseJson<string[]>(value, []);
  return items.map((item) => item.trim()).filter(Boolean);
}

function escapeCsvValue(value: string | number) {
  const stringValue = String(value ?? "");
  if (stringValue.includes(",") || stringValue.includes("\"") || stringValue.includes("\n")) {
    return `"${stringValue.replaceAll("\"", "\"\"")}"`;
  }
  return stringValue;
}

function toCsv(rows: Record<string, string | number>[]) {
  if (rows.length === 0) {
    return "";
  }

  const headers = Object.keys(rows[0]);
  const lines = [
    headers.join(","),
    ...rows.map((row) => headers.map((header) => escapeCsvValue(row[header] ?? "")).join(","))
  ];
  return lines.join("\n");
}

function computeNextRunDate(
  frequency: ScheduledReportFrequency,
  dayOfWeek?: number | null,
  dayOfMonth?: number | null
) {
  const now = new Date();
  const next = new Date(now);

  if (frequency === "DAILY") {
    next.setDate(now.getDate() + 1);
    next.setHours(8, 0, 0, 0);
    return next;
  }

  if (frequency === "WEEKLY") {
    const currentDay = now.getDay();
    const targetDay = dayOfWeek ?? 1;
    const delta = (targetDay - currentDay + 7) % 7 || 7;
    next.setDate(now.getDate() + delta);
    next.setHours(8, 0, 0, 0);
    return next;
  }

  next.setMonth(now.getMonth() + 1, dayOfMonth ?? 1);
  next.setHours(8, 0, 0, 0);
  return next;
}

function summarizeAutomationCondition(conditionConfig: string | null | undefined) {
  const config = safeParseJson<Record<string, string | number | boolean>>(conditionConfig, {});
  const parts = Object.entries(config).map(([key, value]) => `${key}: ${String(value)}`);
  return parts.length > 0 ? parts.join(" · ") : "No extra condition";
}

function summarizeAutomationAction(actionConfig: string) {
  const config = safeParseJson<Record<string, string | number | boolean>>(actionConfig, {});
  const audience = typeof config.audience === "string" ? config.audience : "default audience";
  const channel = typeof config.channel === "string" ? config.channel : "system";
  return `${channel} -> ${audience}`;
}

async function ensureNotificationPreference(userId: string) {
  const existing = await prisma.userNotificationPreference.findUnique({
    where: { userId }
  });

  if (existing) {
    return existing;
  }

  return prisma.userNotificationPreference.create({
    data: { userId }
  });
}

async function createNotificationEvent(input: {
  orgId: string;
  userId: string;
  type: NotificationType;
  channel?: NotificationChannel;
  title: string;
  message: string;
  entityType?: string;
  entityId?: string;
  actionUrl?: string;
  metadata?: Record<string, unknown>;
}) {
  const preference = await ensureNotificationPreference(input.userId);
  const channel = input.channel ?? NotificationChannel.IN_APP;

  if (channel === NotificationChannel.IN_APP && !preference.inAppEnabled) {
    return null;
  }
  if (channel === NotificationChannel.EMAIL && !preference.emailEnabled) {
    return null;
  }
  if (channel === NotificationChannel.PUSH && !preference.pushEnabled) {
    return null;
  }

  if (input.type === NotificationType.TASK_ASSIGNED && !preference.taskAssigned) {
    return null;
  }
  if (input.type === NotificationType.TASK_STATUS_CHANGED && !preference.taskStatusChanged) {
    return null;
  }
  if (input.type === NotificationType.KPI_ALERT && !preference.kpiAlerts) {
    return null;
  }
  if (input.type === NotificationType.REVIEW_STARTED && !preference.reviewReminders) {
    return null;
  }
  if (input.type === NotificationType.SYSTEM_DIGEST && !preference.digestEnabled) {
    return null;
  }

  return prisma.notification.create({
    data: {
      orgId: input.orgId,
      userId: input.userId,
      type: input.type,
      channel,
      title: input.title,
      message: input.message,
      entityType: input.entityType,
      entityId: input.entityId,
      actionUrl: input.actionUrl,
      metadata: input.metadata ? JSON.stringify(input.metadata) : null
    }
  });
}

async function resolveAutomationAudienceUserIds(
  audience: string,
  payload: Record<string, unknown>
) {
  const ids = new Set<string>();

  if (audience === "task_assignee" && typeof payload.assigneeId === "string") {
    ids.add(payload.assigneeId);
  }
  if (audience === "task_reporter" && typeof payload.reporterId === "string") {
    ids.add(payload.reporterId);
  }
  if (audience === "task_assignee_and_reporter") {
    if (typeof payload.assigneeId === "string") ids.add(payload.assigneeId);
    if (typeof payload.reporterId === "string") ids.add(payload.reporterId);
  }
  if (audience === "kpi_owner_and_approver") {
    if (typeof payload.ownerId === "string") ids.add(payload.ownerId);
    if (typeof payload.approverId === "string") ids.add(payload.approverId);
  }
  if (audience === "review_participants" && Array.isArray(payload.participantIds)) {
    for (const id of payload.participantIds) {
      if (typeof id === "string") ids.add(id);
    }
  }
  if (audience === "explicit" && Array.isArray(payload.userIds)) {
    for (const id of payload.userIds) {
      if (typeof id === "string") ids.add(id);
    }
  }

  return [...ids];
}

function matchesAutomationCondition(
  conditionConfig: string | null | undefined,
  payload: Record<string, unknown>
) {
  const config = safeParseJson<Record<string, number | string | boolean>>(conditionConfig, {});

  if (typeof config.scoreBelow === "number") {
    const score = typeof payload.score === "number" ? payload.score : 0;
    if (!(score < config.scoreBelow)) {
      return false;
    }
  }

  if (typeof config.statusCategory === "string") {
    if (payload.statusCategory !== config.statusCategory) {
      return false;
    }
  }

  return true;
}

async function executeAutomationRule(
  rule: {
    id: string;
    orgId: string;
    name: string;
    actionType: AutomationActionType;
    actionConfig: string;
  },
  payload: Record<string, unknown>
) {
  const actionConfig = safeParseJson<Record<string, string | number | boolean>>(rule.actionConfig, {});
  const audience = typeof actionConfig.audience === "string" ? actionConfig.audience : "explicit";
  const userIds = await resolveAutomationAudienceUserIds(audience, payload);
  const titleTemplate =
    typeof actionConfig.titleTemplate === "string" ? actionConfig.titleTemplate : rule.name;
  const messageTemplate =
    typeof actionConfig.messageTemplate === "string"
      ? actionConfig.messageTemplate
      : "Automation rule was executed.";

  const replaceTokens = (template: string) =>
    template
      .replaceAll("{{taskTitle}}", String(payload.taskTitle ?? "Task"))
      .replaceAll("{{projectName}}", String(payload.projectName ?? "Project"))
      .replaceAll("{{kpiName}}", String(payload.kpiName ?? "KPI"))
      .replaceAll("{{score}}", String(payload.score ?? "0"))
      .replaceAll("{{periodLabel}}", String(payload.periodLabel ?? "current period"))
      .replaceAll("{{cycleName}}", String(payload.cycleName ?? "review cycle"));

  if (
    rule.actionType === AutomationActionType.SEND_NOTIFICATION ||
    rule.actionType === AutomationActionType.SEND_EMAIL ||
    rule.actionType === AutomationActionType.CALL_WEBHOOK
  ) {
    const channel =
      rule.actionType === AutomationActionType.SEND_EMAIL
        ? NotificationChannel.EMAIL
        : rule.actionType === AutomationActionType.CALL_WEBHOOK
          ? NotificationChannel.WEBHOOK
          : NotificationChannel.IN_APP;

    for (const userId of userIds) {
      await createNotificationEvent({
        orgId: rule.orgId,
        userId,
        type:
          typeof payload.statusCategory === "string"
            ? NotificationType.TASK_STATUS_CHANGED
            : typeof payload.assigneeId === "string" && typeof payload.taskId === "string"
              ? NotificationType.TASK_ASSIGNED
              : typeof payload.cycleId === "string"
            ? NotificationType.REVIEW_STARTED
            : typeof payload.assignmentId === "string"
              ? NotificationType.KPI_ALERT
              : NotificationType.AUTOMATION_RUN,
        channel,
        title: replaceTokens(titleTemplate),
        message: replaceTokens(messageTemplate),
        entityType: typeof payload.entityType === "string" ? payload.entityType : undefined,
        entityId: typeof payload.entityId === "string" ? payload.entityId : undefined,
        actionUrl: typeof payload.actionUrl === "string" ? payload.actionUrl : undefined,
        metadata: payload
      });
    }

    return `Sent ${channel} event to ${userIds.length} recipient(s).`;
  }

  if (rule.actionType === AutomationActionType.CHANGE_TASK_STATUS && typeof payload.taskId === "string") {
    const statusName = typeof actionConfig.statusName === "string" ? actionConfig.statusName : "Review";
    const status = await prisma.taskStatus.findFirst({
      where: {
        projectId: String(payload.projectId ?? ""),
        name: statusName
      }
    });

    if (status) {
      await prisma.task.update({
        where: { id: payload.taskId },
        data: { statusId: status.id }
      });
      return `Moved task to ${status.name}.`;
    }
  }

  return "No operation executed.";
}

export async function processAutomationTrigger(input: {
  orgId: string;
  triggerType: AutomationTriggerType | string;
  payload: Record<string, unknown>;
}) {
  const rules = await prisma.automationRule.findMany({
    where: {
      orgId: input.orgId,
      triggerType: input.triggerType as AutomationTriggerType,
      isActive: true
    }
  });

  for (const rule of rules) {
    if (!matchesAutomationCondition(rule.conditionConfig, input.payload)) {
      await prisma.automationExecution.create({
        data: {
          ruleId: rule.id,
          orgId: input.orgId,
          status: AutomationExecutionStatus.SKIPPED,
          triggerPayload: JSON.stringify(input.payload),
          resultSummary: "Condition did not match."
        }
      });
      continue;
    }

    try {
      const resultSummary = await executeAutomationRule(rule, input.payload);
      await prisma.automationExecution.create({
        data: {
          ruleId: rule.id,
          orgId: input.orgId,
          status: AutomationExecutionStatus.SUCCESS,
          triggerPayload: JSON.stringify(input.payload),
          resultSummary
        }
      });
      await prisma.automationRule.update({
        where: { id: rule.id },
        data: { lastRunAt: new Date() }
      });
    } catch (error) {
      await prisma.automationExecution.create({
        data: {
          ruleId: rule.id,
          orgId: input.orgId,
          status: AutomationExecutionStatus.FAILED,
          triggerPayload: JSON.stringify(input.payload),
          resultSummary: "Automation failed.",
          errorMessage: error instanceof Error ? error.message : "Unknown automation error"
        }
      });
    }
  }
}

async function dispatchAutomationTrigger(input: {
  orgId: string;
  triggerType: AutomationTriggerType;
  payload: Record<string, unknown>;
}) {
  if (isQueueConfigured()) {
    await enqueueBackgroundJob("automation-trigger", {
      orgId: input.orgId,
      triggerType: input.triggerType,
      payload: input.payload
    });
    return;
  }

  await processAutomationTrigger(input);
}

function computeScore(
  currentValue: number,
  targetValue: number,
  direction: KpiDirection
) {
  if (targetValue <= 0) {
    return 0;
  }

  if (direction === "LOWER") {
    return Math.max(0, Math.min(100, Math.round((targetValue / Math.max(currentValue, 0.0001)) * 100)));
  }

  return Math.max(0, Math.min(100, Math.round((currentValue / targetValue) * 100)));
}

function computeTrafficLight(score: number): "RED" | "YELLOW" | "GREEN" {
  if (score >= 85) {
    return "GREEN";
  }
  if (score >= 60) {
    return "YELLOW";
  }
  return "RED";
}

export async function ensureSeeded() {
  const orgCount = await prisma.organization.count();
  if (orgCount === 0) {
    throw new Error("Database is empty. Run `npm run db:push` and `npm run db:seed` in the workspace root.");
  }
}

export async function getCurrentUser() {
  await ensureSeeded();

  const user = await getCurrentUserRecord();

  if (!user) {
    throw new Error("No active session. Please log in.");
  }

  return mapUser(user);
}

export async function getCurrentUserSafe() {
  await ensureSeeded();
  const user = await getCurrentUserRecord();
  return user ? mapUser(user) : null;
}

export async function getLoginUsers() {
  await ensureSeeded();

  const users = await prisma.user.findMany({
    include: { department: true, roles: true },
    orderBy: { fullName: "asc" }
  });

  return users.map((user) => ({
    id: user.id,
    email: user.email,
    name: user.fullName,
    department: user.department?.name ?? "General",
    role: mapRole(user.position, user.level)
  }));
}

export async function getUsers() {
  await ensureSeeded();

  const users = await prisma.user.findMany({
    include: { department: true, roles: true },
    orderBy: { fullName: "asc" }
  });

  return users.map(mapUser);
}

export async function getProjects() {
  await ensureSeeded();

  const projects = await prisma.project.findMany({
    include: {
      department: true,
      owner: { include: { department: true } },
      statuses: { orderBy: { orderIndex: "asc" } }
    },
    orderBy: { createdAt: "asc" }
  });

  return projects.map((project) => ({
    id: project.id,
    name: project.name,
    department: project.department?.name ?? "General",
    ownerId: project.ownerId,
    objective: project.objective ?? project.description ?? "",
    progress: project.progress,
    health: mapHealth(project.health),
    dueDate: project.endDate?.toISOString().slice(0, 10) ?? new Date().toISOString().slice(0, 10),
    statuses: project.statuses.map((status) => mapStatus(status.name))
  })) satisfies Project[];
}

export async function getProjectById(projectId: string) {
  const projects = await getProjects();
  return projects.find((project) => project.id === projectId);
}

export async function getProjectDocuments(projectId: string) {
  await ensureSeeded();

  const documents = await prisma.projectDocument.findMany({
    where: { projectId },
    include: {
      revisions: {
        orderBy: { version: "desc" }
      }
    },
    orderBy: { updatedAt: "desc" }
  });

  return documents.map((document) => ({
    id: document.id,
    projectId: document.projectId,
    linkedTaskId: document.linkedTaskId ?? "",
    ownerId: document.ownerId,
    title: document.title,
    summary: document.summary ?? "",
    content: document.content,
    status: document.status,
    version: document.version,
    createdAt: document.createdAt.toISOString(),
    updatedAt: document.updatedAt.toISOString(),
    revisions: document.revisions.map((revision) => ({
      id: revision.id,
      version: revision.version,
      title: revision.title,
      summary: revision.summary ?? "",
      content: revision.content,
      editedById: revision.editedById,
      createdAt: revision.createdAt.toISOString()
    }))
  })) satisfies ProjectDocument[];
}

export async function getTasks(projectId?: string) {
  await ensureSeeded();

  const tasks = await prisma.task.findMany({
    where: projectId ? { projectId } : undefined,
    include: {
      assignee: { include: { department: true } },
      reporter: { include: { department: true } },
      status: true,
      comments: {
        include: { user: { include: { department: true } } },
        orderBy: { createdAt: "asc" }
      },
      checklistItems: {
        orderBy: { orderIndex: "asc" }
      },
      attachments: {
        orderBy: { createdAt: "desc" }
      },
      outgoingDependencies: true,
      subtasks: {
        include: {
          status: true
        },
        orderBy: { createdAt: "asc" }
      },
      sourceTemplate: true,
      timeLogs: {
        orderBy: { loggedDate: "desc" }
      }
    },
    orderBy: { createdAt: "asc" }
  });

  return tasks.map((task) => ({
    id: task.id,
    code: task.id.slice(-6).toUpperCase(),
    title: task.title,
    description: task.description ?? "",
    assigneeId: task.assigneeId ?? "",
    reporterId: task.reporterId,
    projectId: task.projectId,
    status: mapStatus(task.status.name),
    priority: mapPriority(task.priority),
    tags: safeParseArray(task.tags),
    startDate: task.startDate?.toISOString().slice(0, 10) ?? new Date().toISOString().slice(0, 10),
    dueDate: task.dueDate?.toISOString().slice(0, 10) ?? new Date().toISOString().slice(0, 10),
    estimateHours: task.estimateHours ?? 0,
    actualHours: task.actualHours ?? 0,
    progress: task.progress,
    dependencies: task.outgoingDependencies.map((item) => item.dependsOnTaskId),
    parentTaskId: task.parentTaskId ?? undefined,
    recurringPattern: task.recurringPattern ?? undefined,
    sourceTemplateId: task.sourceTemplateId ?? undefined,
    sourceTemplateName: task.sourceTemplate?.title ?? undefined,
    customFields: parseCustomFields(task.customFields),
    checklistDone: task.checklistItems.filter((item) => item.isDone).length,
    checklistTotal: task.checklistItems.length,
    recurring: task.recurring,
    checklistItems: task.checklistItems.map((item) => ({
      id: item.id,
      title: item.title,
      isDone: item.isDone
    })),
    subtasks: task.subtasks.map((item) => ({
      id: item.id,
      code: item.id.slice(-6).toUpperCase(),
      title: item.title,
      status: mapStatus(item.status.name),
      progress: item.progress,
      assigneeId: item.assigneeId ?? ""
    })),
    comments: task.comments.map((comment) => ({
      id: comment.id,
      authorId: comment.userId,
      content: comment.content,
      createdAt: comment.createdAt.toISOString()
    })),
    attachments: task.attachments.map((attachment) => ({
      id: attachment.id,
      name: attachment.name,
      kind: attachment.kind,
      url: attachment.url,
      mimeType: attachment.mimeType ?? "",
      sizeBytes: attachment.sizeBytes ?? 0,
      uploadedById: attachment.uploadedById,
      createdAt: attachment.createdAt.toISOString()
    })),
    timeLogs: task.timeLogs.map((entry) => ({
      id: entry.id,
      userId: entry.userId,
      hours: entry.hours,
      description: entry.description ?? "",
      loggedDate: entry.loggedDate.toISOString()
    })),
    activities: [
      {
        id: `${task.id}-updated`,
        actorId: task.reporterId,
        content: `Last updated ${task.updatedAt.toISOString().slice(0, 10)}`,
        createdAt: task.updatedAt.toISOString()
      }
    ]
  })) satisfies Task[];
}

export async function getTaskTemplates(projectId: string) {
  await ensureSeeded();

  const templates = await prisma.taskTemplate.findMany({
    where: { projectId },
    orderBy: { createdAt: "desc" }
  });

  return templates.map((template) => ({
    id: template.id,
    projectId: template.projectId,
    title: template.title,
    description: template.description ?? "",
    defaultAssigneeId: template.defaultAssigneeId ?? "",
    priority: mapPriority(template.priority),
    estimateHours: template.estimateHours ?? 0,
    tags: safeParseArray(template.tags),
    recurringPattern: template.recurringPattern ?? "",
    checklistItems: parseChecklistTemplate(template.checklistTemplate),
    customFields: parseCustomFields(template.customFieldTemplate),
    createdById: template.createdById,
    createdAt: template.createdAt.toISOString()
  })) satisfies TaskTemplate[];
}

export async function getDashboardData(): Promise<DashboardData> {
  const [currentUser, projects, tasks, users, assignmentAgg] = await Promise.all([
    getCurrentUser(),
    getProjects(),
    getTasks(),
    getUsers(),
    prisma.kpiAssignment.findMany()
  ]);

  const activeAssignments = assignmentAgg.filter((item) => item.status === "ACTIVE").length;
  const pendingApprovals = assignmentAgg.filter((item) => item.status === "PENDING_APPROVAL").length;
  const averageScore =
    assignmentAgg.length === 0
      ? 0
      : Math.round(assignmentAgg.reduce((sum, item) => sum + item.score, 0) / assignmentAgg.length);

  return {
    currentUser,
    projects,
    tasks,
    users,
    kpiSummary: {
      activeAssignments,
      averageScore,
      pendingApprovals
    }
  };
}

export async function getTaskStatusOptions(projectId: string) {
  await ensureSeeded();

  const statuses = await prisma.taskStatus.findMany({
    where: { projectId },
    orderBy: { orderIndex: "asc" }
  });

  return statuses.map((status) => ({
    id: status.id,
    name: mapStatus(status.name),
    color: status.color,
    category: status.category
  }));
}

export async function getOrganizationOverview() {
  await ensureSeeded();

  const [currentUser, organization, departments, users, projectCount, taskCount] = await Promise.all([
    getCurrentUser(),
    prisma.organization.findFirst(),
    prisma.department.findMany({ orderBy: { name: "asc" } }),
    prisma.user.findMany({ include: { department: true, roles: true }, orderBy: { fullName: "asc" } }),
    prisma.project.count(),
    prisma.task.count()
  ]);

  return {
    currentUser,
    organization,
    departments,
    users: users.map(mapUser),
    projectCount,
    taskCount
  };
}

export async function assertPermission(permission: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser.permissions?.includes(permission)) {
    throw new Error(`Missing permission: ${permission}`);
  }
  return currentUser;
}

export async function updateOrganizationSettings(input: {
  name: string;
  timezone: string;
  locale: string;
}) {
  await assertPermission("org.manage");
  const organization = await prisma.organization.findFirstOrThrow();
  await prisma.organization.update({
    where: { id: organization.id },
    data: {
      name: input.name,
      timezone: input.timezone,
      locale: input.locale
    }
  });
}

export async function createDepartment(input: {
  name: string;
  code: string;
  description: string;
  headUserId?: string;
}) {
  const currentUser = await assertPermission("department.manage");
  const rawUser = await prisma.user.findUniqueOrThrow({ where: { id: currentUser.id } });

  await prisma.department.create({
    data: {
      orgId: rawUser.orgId,
      name: input.name,
      code: input.code,
      description: input.description,
      headUserId: input.headUserId || null
    }
  });
}

export async function updateUserProfile(input: {
  userId: string;
  fullName: string;
  position: string;
  level: string;
  departmentId?: string;
  managerId?: string;
}) {
  await assertPermission("user.manage");
  await prisma.user.update({
    where: { id: input.userId },
    data: {
      fullName: input.fullName,
      position: input.position,
      level: input.level,
      departmentId: input.departmentId || null,
      managerId: input.managerId || null
    }
  });
}

export async function getKpiOverview() {
  await ensureSeeded();

  const [currentUser, categories, kpis, assignments, users] = await Promise.all([
    getCurrentUser(),
    prisma.kpiCategory.findMany({ orderBy: { name: "asc" } }),
    prisma.kpi.findMany({
      include: {
        owner: { include: { department: true } },
        department: true,
        category: true
      },
      orderBy: { createdAt: "asc" }
    }),
    prisma.kpiAssignment.findMany({
      include: {
        kpi: {
          include: {
            category: true
          }
        },
        owner: { include: { department: true } },
        approver: { include: { department: true } },
        checkIns: {
          orderBy: { createdAt: "desc" }
        }
      },
      orderBy: { createdAt: "asc" }
    }),
    getUsers()
  ]);

  return {
    currentUser,
    categories: categories.map((category) => ({
      id: category.id,
      name: category.name,
      color: category.color
    })),
    kpis: kpis.map((kpi) => ({
      id: kpi.id,
      name: kpi.name,
      description: kpi.description,
      categoryName: kpi.category?.name ?? null,
      departmentName: kpi.department?.name ?? null,
      updateFrequency: kpi.updateFrequency,
      calculationType: kpi.calculationType,
      unit: kpi.unitSymbol ?? kpi.unit ?? null
    })),
    assignments: assignments.map((assignment) => {
      const latest = assignment.checkIns[0];
      const trafficLight = latest?.trafficLight ?? computeTrafficLight(assignment.score);
      return {
        id: assignment.id,
        kpiId: assignment.kpiId,
        kpiName: assignment.kpi.name,
        status: assignment.status,
        owner: mapUser(assignment.owner),
        approver: assignment.approver ? mapUser(assignment.approver) : null,
        periodLabel: assignment.periodLabel,
        targetValue: assignment.targetValue,
        currentValue: assignment.currentValue,
        score: assignment.score,
        weight: assignment.weight,
        trafficLight,
        latestNote: latest?.note ?? "",
        checkIns: assignment.checkIns.map((checkIn) => ({
          id: checkIn.id,
          value: checkIn.value,
          progress: checkIn.progress,
          confidence: checkIn.confidence,
          note: checkIn.note ?? "",
          trafficLight: checkIn.trafficLight,
          scoreSnapshot: checkIn.scoreSnapshot,
          createdAt: checkIn.createdAt.toISOString(),
          userId: checkIn.userId
        }))
      };
    }),
    users
  } satisfies KpiOverview;
}

export async function createProject(input: {
  name: string;
  departmentName: string;
  objective: string;
  ownerId: string;
}) {
  await ensureSeeded();

  const currentUser = await prisma.user.findUniqueOrThrow({ where: { id: input.ownerId } });
  const department = await prisma.department.findFirst({
    where: { name: input.departmentName, orgId: currentUser.orgId }
  });

  const project = await prisma.project.create({
    data: {
      orgId: currentUser.orgId,
      departmentId: department?.id,
      name: input.name,
      objective: input.objective,
      description: input.objective,
      ownerId: input.ownerId,
      health: "ON_TRACK",
      progress: 0
    }
  });

  await prisma.projectMember.create({
    data: {
      projectId: project.id,
      userId: input.ownerId,
      role: "OWNER"
    }
  });

  await prisma.taskStatus.createMany({
    data: [
      { projectId: project.id, name: "Backlog", color: "#3f7db2", category: TaskStatusCategory.TODO, orderIndex: 0, isDefault: true },
      { projectId: project.id, name: "In Progress", color: "#ef8f45", category: TaskStatusCategory.IN_PROGRESS, orderIndex: 1 },
      { projectId: project.id, name: "Review", color: "#c58c2b", category: TaskStatusCategory.REVIEW, orderIndex: 2 },
      { projectId: project.id, name: "Done", color: "#3b8f63", category: TaskStatusCategory.DONE, orderIndex: 3, isDone: true }
    ]
  });

  return project.id;
}

export async function createTask(input: {
  projectId: string;
  title: string;
  description: string;
  assigneeId: string;
  priority: Priority;
  estimateHours: number;
  parentTaskId?: string;
  tags?: string[];
  customFields?: CustomFieldValue[];
  recurringPattern?: string;
  checklistItems?: string[];
  templateId?: string;
}) {
  await ensureSeeded();

  const project = await prisma.project.findUniqueOrThrow({
    where: { id: input.projectId },
    include: { statuses: { orderBy: { orderIndex: "asc" } } }
  });

  const defaultStatus = project.statuses.find((status) => status.isDefault) ?? project.statuses[0];
  const template = input.templateId
    ? await prisma.taskTemplate.findUnique({
        where: { id: input.templateId }
      })
    : null;

  const assigneeId = input.assigneeId || template?.defaultAssigneeId || project.ownerId;
  const assignee = await prisma.user.findUniqueOrThrow({ where: { id: assigneeId } });

  const priorityMap: Record<Priority, TaskPriority> = {
    Urgent: "URGENT",
    High: "HIGH",
    Normal: "NORMAL",
    Low: "LOW"
  };

  const tags = input.tags && input.tags.length > 0 ? input.tags : safeParseArray(template?.tags);
  const customFields =
    input.customFields && input.customFields.length > 0
      ? input.customFields
      : parseCustomFields(template?.customFieldTemplate);
  const checklistItems =
    input.checklistItems && input.checklistItems.length > 0
      ? input.checklistItems
      : parseChecklistTemplate(template?.checklistTemplate);
  const recurringPattern = input.recurringPattern || template?.recurringPattern || "";
  const priority = template ? mapPriority(template.priority) : input.priority;
  const estimateHours = input.estimateHours > 0 ? input.estimateHours : template?.estimateHours ?? 0;
  const description = input.description || template?.description || "";
  const title = input.title || template?.title || "Untitled task";

  const createdTask = await prisma.task.create({
    data: {
      orgId: project.orgId,
      projectId: project.id,
      parentTaskId: input.parentTaskId || null,
      statusId: defaultStatus.id,
      title,
      description,
      assigneeId: assignee.id,
      reporterId: project.ownerId,
      priority: priorityMap[priority],
      estimateHours,
      tags: JSON.stringify(tags),
      customFields: serializeCustomFields(customFields),
      progress: 0,
      checklistDone: 0,
      checklistTotal: checklistItems.length,
      recurring: Boolean(recurringPattern),
      recurringPattern: recurringPattern || null,
      sourceTemplateId: template?.id ?? null,
      checklistItems: checklistItems.length
        ? {
            create: checklistItems.map((item, index) => ({
              title: item,
              orderIndex: index
            }))
          }
        : undefined
    }
  });

  await dispatchAutomationTrigger({
    orgId: project.orgId,
    triggerType: AutomationTriggerType.TASK_CREATED,
    payload: {
      taskId: createdTask.id,
      taskTitle: createdTask.title,
      projectId: project.id,
      projectName: project.name,
      assigneeId: assignee.id,
      reporterId: project.ownerId,
      entityType: "task",
      entityId: createdTask.id,
      actionUrl: `/projects/${project.id}`
    }
  });

  return createdTask.id;
}

export async function createTaskTemplate(input: {
  projectId: string;
  createdById: string;
  title: string;
  description: string;
  defaultAssigneeId?: string;
  priority: Priority;
  estimateHours: number;
  tags: string[];
  customFields: CustomFieldValue[];
  recurringPattern?: string;
  checklistItems: string[];
}) {
  await ensureSeeded();

  const project = await prisma.project.findUniqueOrThrow({
    where: { id: input.projectId }
  });

  await prisma.taskTemplate.create({
    data: {
      orgId: project.orgId,
      projectId: input.projectId,
      createdById: input.createdById,
      defaultAssigneeId: input.defaultAssigneeId || null,
      title: input.title,
      description: input.description,
      priority: {
        Urgent: "URGENT",
        High: "HIGH",
        Normal: "NORMAL",
        Low: "LOW"
      }[input.priority] as TaskPriority,
      estimateHours: input.estimateHours,
      tags: JSON.stringify(input.tags),
      customFieldTemplate: serializeCustomFields(input.customFields),
      checklistTemplate: JSON.stringify(input.checklistItems),
      recurringPattern: input.recurringPattern || null
    }
  });
}

export async function updateTaskStatus(taskId: string, statusId: string) {
  await ensureSeeded();

  const task = await prisma.task.findUniqueOrThrow({
    where: { id: taskId },
    include: {
      project: true
    }
  });
  const status = await prisma.taskStatus.findUniqueOrThrow({ where: { id: statusId } });
  await prisma.task.update({
    where: { id: taskId },
    data: {
      statusId,
      progress: status.category === TaskStatusCategory.DONE ? 100 : undefined,
      completedAt: status.category === TaskStatusCategory.DONE ? new Date() : null
    }
  });

  await dispatchAutomationTrigger({
    orgId: task.orgId,
    triggerType: AutomationTriggerType.TASK_STATUS_CHANGED,
    payload: {
      taskId: task.id,
      taskTitle: task.title,
      projectId: task.projectId,
      projectName: task.project.name,
      assigneeId: task.assigneeId,
      reporterId: task.reporterId,
      statusId,
      statusCategory: status.category,
      entityType: "task",
      entityId: task.id,
      actionUrl: `/projects/${task.projectId}`
    }
  });

  if (status.category === TaskStatusCategory.DONE) {
    await dispatchAutomationTrigger({
      orgId: task.orgId,
      triggerType: AutomationTriggerType.TASK_COMPLETED,
      payload: {
        taskId: task.id,
        taskTitle: task.title,
        projectId: task.projectId,
        projectName: task.project.name,
        assigneeId: task.assigneeId,
        reporterId: task.reporterId,
        statusCategory: status.category,
        entityType: "task",
        entityId: task.id,
        actionUrl: `/projects/${task.projectId}`
      }
    });
  }
}

async function refreshTaskChecklistSummary(taskId: string) {
  const [doneCount, totalCount] = await Promise.all([
    prisma.taskChecklistItem.count({
      where: {
        taskId,
        isDone: true
      }
    }),
    prisma.taskChecklistItem.count({
      where: { taskId }
    })
  ]);

  await prisma.task.update({
    where: { id: taskId },
    data: {
      checklistDone: doneCount,
      checklistTotal: totalCount
    }
  });
}

export async function addTaskChecklistItem(input: {
  taskId: string;
  title: string;
}) {
  await ensureSeeded();

  const maxOrder = await prisma.taskChecklistItem.aggregate({
    where: { taskId: input.taskId },
    _max: { orderIndex: true }
  });

  await prisma.taskChecklistItem.create({
    data: {
      taskId: input.taskId,
      title: input.title,
      orderIndex: (maxOrder._max.orderIndex ?? -1) + 1
    }
  });

  await refreshTaskChecklistSummary(input.taskId);
}

export async function toggleTaskChecklistItem(input: {
  taskId: string;
  itemId: string;
}) {
  await ensureSeeded();

  const item = await prisma.taskChecklistItem.findUniqueOrThrow({
    where: { id: input.itemId }
  });

  if (item.taskId !== input.taskId) {
    throw new Error("Checklist item does not belong to this task.");
  }

  await prisma.taskChecklistItem.update({
    where: { id: input.itemId },
    data: {
      isDone: !item.isDone
    }
  });

  await refreshTaskChecklistSummary(input.taskId);
}

export async function bulkUpdateTasks(input: {
  taskIds: string[];
  statusId?: string;
  assigneeId?: string;
  priority?: Priority;
}) {
  await ensureSeeded();

  const taskIds = [...new Set(input.taskIds.filter(Boolean))];
  if (taskIds.length === 0) {
    return 0;
  }

  if (input.statusId) {
    for (const taskId of taskIds) {
      await updateTaskStatus(taskId, input.statusId);
    }
  }

  const data: {
    assigneeId?: string;
    priority?: TaskPriority;
  } = {};

  if (input.assigneeId) {
    data.assigneeId = input.assigneeId;
  }

  if (input.priority) {
    data.priority =
      {
        Urgent: "URGENT",
        High: "HIGH",
        Normal: "NORMAL",
        Low: "LOW"
      }[input.priority] as TaskPriority;
  }

  if (Object.keys(data).length > 0) {
    await prisma.task.updateMany({
      where: {
        id: {
          in: taskIds
        }
      },
      data
    });
  }

  return taskIds.length;
}

export async function addTaskComment(input: {
  taskId: string;
  content: string;
  authorId: string;
}) {
  await ensureSeeded();

  await prisma.taskComment.create({
    data: {
      taskId: input.taskId,
      userId: input.authorId,
      content: input.content
    }
  });
}

export async function addTaskAttachment(input: {
  taskId: string;
  uploadedById: string;
  name: string;
  kind: "FILE" | "IMAGE" | "LINK";
  url: string;
  mimeType?: string;
  sizeBytes?: number;
}) {
  await ensureSeeded();

  const task = await prisma.task.findUniqueOrThrow({
    where: { id: input.taskId }
  });

  await prisma.taskAttachment.create({
    data: {
      taskId: input.taskId,
      uploadedById: input.uploadedById,
      name: input.name,
      kind: input.kind as AttachmentKind,
      url: input.url,
      mimeType: input.mimeType || null,
      sizeBytes: input.sizeBytes || null
    }
  });

  await createNotificationEvent({
    orgId: task.orgId,
    userId: task.reporterId,
    type: NotificationType.AUTOMATION_RUN,
    title: "Attachment moi vua duoc them",
    message: `${input.name} vua duoc them vao task.`,
    entityType: "task",
    entityId: task.id,
    actionUrl: `/projects/${task.projectId}`
  });
}

export async function addTaskTimeLog(input: {
  taskId: string;
  userId: string;
  hours: number;
  description: string;
  loggedDate: string;
}) {
  await ensureSeeded();

  await prisma.timeLog.create({
    data: {
      taskId: input.taskId,
      userId: input.userId,
      hours: input.hours,
      description: input.description,
      loggedDate: new Date(input.loggedDate)
    }
  });

  const aggregate = await prisma.timeLog.aggregate({
    where: { taskId: input.taskId },
    _sum: { hours: true }
  });

  await prisma.task.update({
    where: { id: input.taskId },
    data: {
      actualHours: aggregate._sum.hours ?? 0
    }
  });
}

export async function addTaskDependency(input: {
  taskId: string;
  dependsOnTaskId: string;
}) {
  await ensureSeeded();

  if (input.taskId === input.dependsOnTaskId) {
    return;
  }

  const existing = await prisma.taskDependency.findFirst({
    where: {
      taskId: input.taskId,
      dependsOnTaskId: input.dependsOnTaskId
    }
  });

  if (existing) {
    return;
  }

  await prisma.taskDependency.create({
    data: {
      taskId: input.taskId,
      dependsOnTaskId: input.dependsOnTaskId,
      type: TaskDependencyType.BLOCKED_BY
    }
  });
}

export async function createProjectDocument(input: {
  projectId: string;
  ownerId: string;
  linkedTaskId?: string;
  title: string;
  summary: string;
  content: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
}) {
  await ensureSeeded();

  const project = await prisma.project.findUniqueOrThrow({
    where: { id: input.projectId }
  });

  const document = await prisma.projectDocument.create({
    data: {
      orgId: project.orgId,
      projectId: input.projectId,
      ownerId: input.ownerId,
      linkedTaskId: input.linkedTaskId || null,
      title: input.title,
      summary: input.summary,
      content: input.content,
      status: input.status
    }
  });

  await prisma.projectDocumentRevision.create({
    data: {
      documentId: document.id,
      editedById: input.ownerId,
      version: 1,
      title: input.title,
      summary: input.summary,
      content: input.content
    }
  });
}

export async function updateProjectDocument(input: {
  documentId: string;
  editedById: string;
  linkedTaskId?: string;
  title: string;
  summary: string;
  content: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
}) {
  await ensureSeeded();

  const current = await prisma.projectDocument.findUniqueOrThrow({
    where: { id: input.documentId }
  });
  const nextVersion = current.version + 1;

  await prisma.projectDocument.update({
    where: { id: input.documentId },
    data: {
      linkedTaskId: input.linkedTaskId || null,
      title: input.title,
      summary: input.summary,
      content: input.content,
      status: input.status,
      version: nextVersion
    }
  });

  await prisma.projectDocumentRevision.create({
    data: {
      documentId: input.documentId,
      editedById: input.editedById,
      version: nextVersion,
      title: input.title,
      summary: input.summary,
      content: input.content
    }
  });
}

export async function getDictionary(locale: Locale = "vi") {
  return locale;
}

export async function getOkrOverview() {
  await ensureSeeded();

  const [currentUser, periods, objectives, users] = await Promise.all([
    getCurrentUser(),
    prisma.okrPeriod.findMany({
      orderBy: { startDate: "asc" }
    }),
    prisma.objective.findMany({
      include: {
        owner: { include: { department: true } },
        approver: { include: { department: true } },
        department: true,
        period: true,
        keyResults: {
          include: {
            linkedKpi: true,
            checkIns: {
              orderBy: { createdAt: "desc" }
            },
            tasks: true
          }
        }
      },
      orderBy: { createdAt: "asc" }
    }),
    getUsers()
  ]);

  return {
    currentUser,
    periods: periods.map((period) => ({
      id: period.id,
      name: period.name,
      type: period.type,
      startDate: period.startDate.toISOString(),
      endDate: period.endDate.toISOString()
    })),
    objectives: objectives.map((objective) => ({
      id: objective.id,
      title: objective.title,
      description: objective.description ?? "",
      status: objective.status,
      progress: objective.progress,
      health: objective.health,
      owner: mapUser(objective.owner),
      approver: objective.approver ? mapUser(objective.approver) : null,
      parentId: objective.parentId,
      periodName: objective.period.name,
      departmentName: objective.department?.name ?? "Organization",
      keyResults: objective.keyResults.map((kr) => ({
        id: kr.id,
        title: kr.title,
        description: kr.description ?? "",
        targetValue: kr.targetValue,
        currentValue: kr.currentValue,
        unit: kr.unit ?? "",
        progress: kr.progress,
        health: kr.health,
        linkedKpiId: kr.linkedKpiId,
        linkedKpiName: kr.linkedKpi?.name ?? null,
        checkIns: kr.checkIns.map((checkIn) => ({
          id: checkIn.id,
          value: checkIn.value,
          progress: checkIn.progress,
          confidence: checkIn.confidence,
          note: checkIn.note ?? "",
          health: checkIn.health,
          createdAt: checkIn.createdAt.toISOString(),
          userId: checkIn.userId
        })),
        linkedTasks: kr.tasks.map((task) => ({
          id: task.id,
          title: task.title
        }))
      }))
    })),
    users
  } satisfies OkrOverview;
}

export async function createObjective(input: {
  periodId: string;
  ownerId: string;
  approverId: string;
  departmentId?: string;
  parentId?: string;
  title: string;
  description: string;
}) {
  await ensureSeeded();
  const owner = await prisma.user.findUniqueOrThrow({ where: { id: input.ownerId } });

  await prisma.objective.create({
    data: {
      orgId: owner.orgId,
      periodId: input.periodId,
      ownerId: input.ownerId,
      approverId: input.approverId,
      departmentId: input.departmentId || null,
      parentId: input.parentId || null,
      title: input.title,
      description: input.description,
      status: "ACTIVE",
      progress: 0,
      health: "YELLOW"
    }
  });
}

export async function createKeyResult(input: {
  objectiveId: string;
  title: string;
  description: string;
  targetValue: number;
  unit: string;
  linkedKpiId?: string;
}) {
  await ensureSeeded();

  await prisma.keyResult.create({
    data: {
      objectiveId: input.objectiveId,
      title: input.title,
      description: input.description,
      targetValue: input.targetValue,
      currentValue: 0,
      unit: input.unit,
      progress: 0,
      health: "YELLOW",
      linkedKpiId: input.linkedKpiId || null
    }
  });
}

export async function submitOkrCheckIn(input: {
  keyResultId: string;
  userId: string;
  value: number;
  note: string;
  confidence: "LOW" | "MEDIUM" | "HIGH";
}) {
  await ensureSeeded();

  const keyResult = await prisma.keyResult.findUniqueOrThrow({
    where: { id: input.keyResultId },
    include: { objective: true }
  });

  const progress = Math.max(0, Math.min(100, Math.round((input.value / Math.max(keyResult.targetValue, 1)) * 100)));
  const health = computeTrafficLight(progress);

  await prisma.okrCheckIn.create({
    data: {
      keyResultId: input.keyResultId,
      userId: input.userId,
      value: input.value,
      progress,
      confidence: input.confidence,
      note: input.note,
      health
    }
  });

  await prisma.keyResult.update({
    where: { id: input.keyResultId },
    data: {
      currentValue: input.value,
      progress,
      health
    }
  });

  const keyResults = await prisma.keyResult.findMany({
    where: { objectiveId: keyResult.objectiveId }
  });
  const objectiveProgress =
    keyResults.length === 0
      ? 0
      : Math.round(keyResults.reduce((sum, item) => sum + item.progress, 0) / keyResults.length);

  await prisma.objective.update({
    where: { id: keyResult.objectiveId },
    data: {
      progress: objectiveProgress,
      health: computeTrafficLight(objectiveProgress)
    }
  });
}

function computeBonusMultiplier(performanceScore: number) {
  if (performanceScore >= 90) return 1.5;
  if (performanceScore >= 75) return 1.2;
  if (performanceScore >= 60) return 1.0;
  if (performanceScore >= 45) return 0.7;
  return 0;
}

async function getUserKpiScore(userId: string) {
  const assignments = await prisma.kpiAssignment.findMany({
    where: { ownerId: userId }
  });
  if (assignments.length === 0) return 0;
  return Math.round(assignments.reduce((sum, item) => sum + item.score, 0) / assignments.length);
}

async function getUserOkrScore(userId: string) {
  const objectives = await prisma.objective.findMany({
    where: { ownerId: userId }
  });
  if (objectives.length === 0) return 0;
  return Math.round(objectives.reduce((sum, item) => sum + item.progress, 0) / objectives.length);
}

export async function getReviewOverview() {
  await ensureSeeded();

  const [currentUser, cycles, entries, users] = await Promise.all([
    getCurrentUser(),
    prisma.reviewCycle.findMany({
      orderBy: { startDate: "asc" }
    }),
    prisma.reviewEntry.findMany({
      include: {
        cycle: true,
        reviewee: { include: { department: true } },
        reviewer: { include: { department: true } }
      },
      orderBy: { createdAt: "asc" }
    }),
    getUsers()
  ]);

  return {
    currentUser,
    cycles: cycles.map((cycle) => ({
      id: cycle.id,
      name: cycle.name,
      type: cycle.type,
      status: cycle.status,
      startDate: cycle.startDate.toISOString(),
      endDate: cycle.endDate.toISOString(),
      reviewTypes: safeParseJson<string[]>(cycle.reviewTypes, [])
    })),
    entries: entries.map((entry) => ({
      id: entry.id,
      cycleId: entry.cycleId,
      cycleName: entry.cycle.name,
      reviewee: mapUser(entry.reviewee),
      reviewer: mapUser(entry.reviewer),
      type: entry.type,
      status: entry.status,
      rating: entry.rating ?? 0,
      achievements: entry.achievements ?? "",
      nextGoals: entry.nextGoals ?? "",
      kpiScoreSnapshot: entry.kpiScoreSnapshot,
      okrScoreSnapshot: entry.okrScoreSnapshot,
      reviewScore: entry.reviewScore,
      performanceScore: entry.performanceScore,
      bonusMultiplier: entry.bonusMultiplier,
      bonusAmount: entry.bonusAmount,
      answers: safeParseJson<{ question: string; answer: string }[]>(entry.answers, [])
    })),
    users
  } satisfies ReviewOverview;
}

export async function createReviewCycle(input: {
  name: string;
  type: "QUARTERLY" | "SEMI_ANNUAL" | "ANNUAL";
  startDate: string;
  endDate: string;
  reviewTypes: string[];
}) {
  await ensureSeeded();
  const currentUser = await getCurrentUserRecord();
  if (!currentUser) {
    throw new Error("No active session.");
  }

  const cycle = await prisma.reviewCycle.create({
    data: {
      orgId: currentUser.orgId,
      name: input.name,
      type: input.type,
      status: "ACTIVE",
      startDate: new Date(input.startDate),
      endDate: new Date(input.endDate),
      reviewTypes: JSON.stringify(input.reviewTypes)
    }
  });

  const users = await prisma.user.findMany({
    where: { orgId: currentUser.orgId, status: "active" }
  });

  for (const user of users) {
    const kpiScore = await getUserKpiScore(user.id);
    const okrScore = await getUserOkrScore(user.id);

    if (input.reviewTypes.includes("SELF")) {
      await prisma.reviewEntry.create({
        data: {
          cycleId: cycle.id,
          revieweeId: user.id,
          reviewerId: user.id,
          type: "SELF",
          kpiScoreSnapshot: kpiScore,
          okrScoreSnapshot: okrScore
        }
      });
    }

    if (input.reviewTypes.includes("MANAGER") && user.managerId) {
      await prisma.reviewEntry.create({
        data: {
          cycleId: cycle.id,
          revieweeId: user.id,
          reviewerId: user.managerId,
          type: "MANAGER",
          kpiScoreSnapshot: kpiScore,
          okrScoreSnapshot: okrScore
        }
      });
    }
  }

  await dispatchAutomationTrigger({
    orgId: currentUser.orgId,
    triggerType: AutomationTriggerType.REVIEW_CYCLE_STARTED,
    payload: {
      cycleId: cycle.id,
      cycleName: cycle.name,
      participantIds: users
        .map((user) => [user.id, user.managerId].filter(Boolean))
        .flat(),
      entityType: "review-cycle",
      entityId: cycle.id,
      actionUrl: "/reviews"
    }
  });
}

export async function submitReviewEntry(input: {
  entryId: string;
  rating: number;
  achievements: string;
  nextGoals: string;
  answers: { question: string; answer: string }[];
}) {
  await ensureSeeded();

  const entry = await prisma.reviewEntry.findUniqueOrThrow({
    where: { id: input.entryId },
    include: {
      reviewee: true
    }
  });

  const reviewScore = Math.max(0, Math.min(100, Math.round((input.rating / 5) * 100)));
  const performanceScore = Math.round(
    entry.kpiScoreSnapshot * 0.5 +
      entry.okrScoreSnapshot * 0.3 +
      reviewScore * 0.2
  );
  const bonusMultiplier = computeBonusMultiplier(performanceScore);
  const baseSalary = entry.reviewee.baseSalary ?? 0;
  const bonusAmount = Math.round(baseSalary * bonusMultiplier * 0.1);

  await prisma.reviewEntry.update({
    where: { id: input.entryId },
    data: {
      status: "SUBMITTED",
      rating: input.rating,
      answers: JSON.stringify(input.answers),
      achievements: input.achievements,
      nextGoals: input.nextGoals,
      reviewScore,
      performanceScore,
      bonusMultiplier,
      bonusAmount,
      submittedAt: new Date()
    }
  });
}

export async function acknowledgeReviewEntry(entryId: string) {
  await ensureSeeded();

  await prisma.reviewEntry.update({
    where: { id: entryId },
    data: {
      status: "ACKNOWLEDGED",
      acknowledgedAt: new Date()
    }
  });
}

export async function getNotificationOverview() {
  await ensureSeeded();

  const currentUser = await getCurrentUser();
  const [preference, notifications] = await Promise.all([
    ensureNotificationPreference(currentUser.id),
    prisma.notification.findMany({
      where: { userId: currentUser.id },
      orderBy: { createdAt: "desc" },
      take: 24
    })
  ]);

  return {
    currentUser,
    unreadCount: notifications.filter((item) => item.status === NotificationStatus.UNREAD).length,
    notifications: notifications.map((item) => ({
      id: item.id,
      type: item.type,
      channel: item.channel,
      status: item.status,
      title: item.title,
      message: item.message,
      entityType: item.entityType ?? "",
      entityId: item.entityId ?? "",
      actionUrl: item.actionUrl ?? "",
      createdAt: item.createdAt.toISOString(),
      readAt: item.readAt?.toISOString() ?? null
    })),
    preference: {
      inAppEnabled: preference.inAppEnabled,
      emailEnabled: preference.emailEnabled,
      pushEnabled: preference.pushEnabled,
      digestEnabled: preference.digestEnabled,
      taskAssigned: preference.taskAssigned,
      taskStatusChanged: preference.taskStatusChanged,
      kpiAlerts: preference.kpiAlerts,
      reviewReminders: preference.reviewReminders,
      weeklySummary: preference.weeklySummary,
      quietHoursStart: preference.quietHoursStart ?? "",
      quietHoursEnd: preference.quietHoursEnd ?? "",
      webhookUrl: preference.webhookUrl ?? ""
    }
  } satisfies NotificationOverview;
}

export async function markNotificationRead(notificationId: string) {
  await ensureSeeded();
  const currentUser = await getCurrentUser();

  await prisma.notification.updateMany({
    where: {
      id: notificationId,
      userId: currentUser.id
    },
    data: {
      status: NotificationStatus.READ,
      readAt: new Date()
    }
  });
}

export async function updateNotificationPreference(input: {
  inAppEnabled: boolean;
  emailEnabled: boolean;
  pushEnabled: boolean;
  digestEnabled: boolean;
  taskAssigned: boolean;
  taskStatusChanged: boolean;
  kpiAlerts: boolean;
  reviewReminders: boolean;
  weeklySummary: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  webhookUrl: string;
}) {
  await ensureSeeded();
  const currentUser = await getCurrentUser();

  await prisma.userNotificationPreference.upsert({
    where: { userId: currentUser.id },
    update: {
      inAppEnabled: input.inAppEnabled,
      emailEnabled: input.emailEnabled,
      pushEnabled: input.pushEnabled,
      digestEnabled: input.digestEnabled,
      taskAssigned: input.taskAssigned,
      taskStatusChanged: input.taskStatusChanged,
      kpiAlerts: input.kpiAlerts,
      reviewReminders: input.reviewReminders,
      weeklySummary: input.weeklySummary,
      quietHoursStart: input.quietHoursStart || null,
      quietHoursEnd: input.quietHoursEnd || null,
      webhookUrl: input.webhookUrl || null
    },
    create: {
      userId: currentUser.id,
      inAppEnabled: input.inAppEnabled,
      emailEnabled: input.emailEnabled,
      pushEnabled: input.pushEnabled,
      digestEnabled: input.digestEnabled,
      taskAssigned: input.taskAssigned,
      taskStatusChanged: input.taskStatusChanged,
      kpiAlerts: input.kpiAlerts,
      reviewReminders: input.reviewReminders,
      weeklySummary: input.weeklySummary,
      quietHoursStart: input.quietHoursStart || null,
      quietHoursEnd: input.quietHoursEnd || null,
      webhookUrl: input.webhookUrl || null
    }
  });
}

export async function getAutomationOverview() {
  await ensureSeeded();
  const currentUser = await getCurrentUser();

  if (!currentUser.permissions?.includes("automation.manage")) {
    return {
      currentUser,
      rules: [],
      executions: [],
      users: []
    } satisfies AutomationOverview;
  }

  const [rules, executions, users] = await Promise.all([
    prisma.automationRule.findMany({
      include: {
        runAsUser: {
          include: {
            department: true,
            roles: true
          }
        }
      },
      orderBy: { createdAt: "asc" }
    }),
    prisma.automationExecution.findMany({
      include: {
        rule: true
      },
      orderBy: { createdAt: "desc" },
      take: 20
    }),
    getUsers()
  ]);

  return {
    currentUser,
    rules: rules.map((rule) => ({
      id: rule.id,
      name: rule.name,
      description: rule.description ?? "",
      triggerType: rule.triggerType,
      actionType: rule.actionType,
      isActive: rule.isActive,
      isSystem: rule.isSystem,
      cronExpression: rule.cronExpression ?? "",
      lastRunAt: rule.lastRunAt?.toISOString() ?? null,
      runAsUserName: rule.runAsUser ? mapUser(rule.runAsUser).name : "System",
      conditionSummary: summarizeAutomationCondition(rule.conditionConfig),
      actionSummary: summarizeAutomationAction(rule.actionConfig)
    })),
    executions: executions.map((execution) => ({
      id: execution.id,
      ruleId: execution.ruleId,
      ruleName: execution.rule.name,
      status: execution.status,
      resultSummary: execution.resultSummary ?? "",
      errorMessage: execution.errorMessage ?? "",
      createdAt: execution.createdAt.toISOString()
    })),
    users
  } satisfies AutomationOverview;
}

export async function createAutomationRule(input: {
  name: string;
  description: string;
  triggerType: keyof typeof AutomationTriggerType;
  actionType: keyof typeof AutomationActionType;
  audience: string;
  titleTemplate: string;
  messageTemplate: string;
  conditionField?: string;
  conditionValue?: string;
  runAsUserId?: string;
  cronExpression?: string;
}) {
  const currentUser = await assertPermission("automation.manage");
  const rawCurrentUser = await prisma.user.findUniqueOrThrow({
    where: { id: currentUser.id }
  });

  const conditionConfig =
    input.conditionField && input.conditionValue
      ? JSON.stringify({
          [input.conditionField]:
            Number(input.conditionValue) || input.conditionValue
        })
      : null;

  await prisma.automationRule.create({
    data: {
      orgId: rawCurrentUser.orgId,
      name: input.name,
      description: input.description,
      triggerType: input.triggerType,
      actionType: input.actionType,
      conditionConfig,
      actionConfig: JSON.stringify({
        audience: input.audience,
        channel:
          input.actionType === "SEND_EMAIL"
            ? "EMAIL"
            : input.actionType === "CALL_WEBHOOK"
              ? "WEBHOOK"
              : "IN_APP",
        titleTemplate: input.titleTemplate,
        messageTemplate: input.messageTemplate
      }),
      runAsUserId: input.runAsUserId || rawCurrentUser.id,
      cronExpression: input.cronExpression || null
    }
  });
}

export async function toggleAutomationRule(ruleId: string) {
  await assertPermission("automation.manage");
  const rule = await prisma.automationRule.findUniqueOrThrow({
    where: { id: ruleId }
  });

  await prisma.automationRule.update({
    where: { id: ruleId },
    data: {
      isActive: !rule.isActive
    }
  });
}

export async function runAutomationRuleManually(ruleId: string) {
  const currentUser = await assertPermission("automation.manage");
  const rawCurrentUser = await prisma.user.findUniqueOrThrow({
    where: { id: currentUser.id }
  });
  const rule = await prisma.automationRule.findUniqueOrThrow({
    where: { id: ruleId }
  });

  const payload = {
    taskId: "manual-preview",
    taskTitle: "Manual automation preview",
    projectId: "manual-project",
    projectName: "Manual preview",
    assigneeId: currentUser.id,
    reporterId: currentUser.id,
    assignmentId: "manual-assignment",
    kpiName: "Manual KPI preview",
    score: 45,
    periodLabel: "Preview",
    ownerId: currentUser.id,
    approverId: currentUser.id,
    cycleId: "manual-cycle",
    cycleName: "Manual review preview",
    participantIds: [currentUser.id],
    entityType: "automation-rule",
    entityId: ruleId,
    actionUrl: "/automations"
  };

  try {
    if (!matchesAutomationCondition(rule.conditionConfig, payload)) {
      await prisma.automationExecution.create({
        data: {
          ruleId: rule.id,
          orgId: rawCurrentUser.orgId,
          status: AutomationExecutionStatus.SKIPPED,
          triggerPayload: JSON.stringify(payload),
          resultSummary: "Manual preview skipped because condition did not match."
        }
      });
      return;
    }

    const resultSummary = await executeAutomationRule(rule, payload);
    await prisma.automationExecution.create({
      data: {
        ruleId: rule.id,
        orgId: rawCurrentUser.orgId,
        status: AutomationExecutionStatus.SUCCESS,
        triggerPayload: JSON.stringify(payload),
        resultSummary
      }
    });
    await prisma.automationRule.update({
      where: { id: rule.id },
      data: { lastRunAt: new Date() }
    });
  } catch (error) {
    await prisma.automationExecution.create({
      data: {
        ruleId: rule.id,
        orgId: rawCurrentUser.orgId,
        status: AutomationExecutionStatus.FAILED,
        triggerPayload: JSON.stringify(payload),
        resultSummary: "Manual preview failed.",
        errorMessage: error instanceof Error ? error.message : "Unknown automation error"
      }
    });
  }
}

export async function getSearchOverview(query: string) {
  await ensureSeeded();
  const currentUser = await getCurrentUser();
  const term = query.trim();

  if (!term) {
    return {
      currentUser,
      query: "",
      counts: {
        projects: 0,
        tasks: 0,
        documents: 0,
        kpis: 0,
        objectives: 0,
        users: 0
      },
      projects: [],
      tasks: [],
      documents: [],
      kpis: [],
      objectives: [],
      users: []
    } satisfies SearchOverview;
  }

  const [projects, tasks, documents, kpis, objectives, users] = await Promise.all([
    prisma.project.findMany({
      where: {
        OR: [
          { name: { contains: term } },
          { objective: { contains: term } },
          { description: { contains: term } }
        ]
      },
      take: 8
    }),
    prisma.task.findMany({
      where: {
        OR: [{ title: { contains: term } }, { description: { contains: term } }]
      },
      include: { status: true },
      take: 10
    }),
    prisma.projectDocument.findMany({
      where: {
        OR: [{ title: { contains: term } }, { summary: { contains: term } }, { content: { contains: term } }]
      },
      take: 8
    }),
    prisma.kpi.findMany({
      where: {
        OR: [{ name: { contains: term } }, { description: { contains: term } }]
      },
      take: 8
    }),
    prisma.objective.findMany({
      where: {
        OR: [{ title: { contains: term } }, { description: { contains: term } }]
      },
      take: 8
    }),
    prisma.user.findMany({
      where: {
        OR: [{ fullName: { contains: term } }, { email: { contains: term } }, { position: { contains: term } }]
      },
      include: { department: true },
      take: 8
    })
  ]);

  return {
    currentUser,
    query: term,
    counts: {
      projects: projects.length,
      tasks: tasks.length,
      documents: documents.length,
      kpis: kpis.length,
      objectives: objectives.length,
      users: users.length
    },
    projects: projects.map((project) => ({
      id: project.id,
      name: project.name,
      objective: project.objective ?? project.description ?? ""
    })),
    tasks: tasks.map((task) => ({
      id: task.id,
      title: task.title,
      code: task.id.slice(-6).toUpperCase(),
      projectId: task.projectId,
      status: task.status.name
    })),
    documents: documents.map((document) => ({
      id: document.id,
      title: document.title,
      projectId: document.projectId,
      status: document.status
    })),
    kpis: kpis.map((kpi) => ({
      id: kpi.id,
      name: kpi.name,
      updateFrequency: kpi.updateFrequency
    })),
    objectives: objectives.map((objective) => ({
      id: objective.id,
      title: objective.title,
      status: objective.status
    })),
    users: users.map((user) => ({
      id: user.id,
      name: user.fullName,
      department: user.department?.name ?? "General"
    }))
  } satisfies SearchOverview;
}

export async function getReportsOverview() {
  await ensureSeeded();

  const [currentUser, tasks, projects, kpiAssignments, objectives, reviewEntries, users, exports, scheduledReports] = await Promise.all([
    getCurrentUser(),
    prisma.task.findMany({
      include: {
        assignee: true
      }
    }),
    prisma.project.findMany(),
    prisma.kpiAssignment.findMany({
      include: {
        owner: true
      }
    }),
    prisma.objective.findMany({
      include: {
        owner: true
      }
    }),
    prisma.reviewEntry.findMany({
      include: {
        reviewee: true,
        cycle: true
      }
    }),
    prisma.user.findMany(),
    prisma.reportExport.findMany({
      include: {
        requestedBy: true
      },
      orderBy: { createdAt: "desc" },
      take: 10
    }),
    prisma.scheduledReport.findMany({
      orderBy: { createdAt: "desc" },
      take: 10
    })
  ]);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((task) => task.progress >= 100).length;
  const activeProjects = projects.filter((project) => project.status === "ACTIVE").length;
  const avgKpiScore =
    kpiAssignments.length === 0
      ? 0
      : Math.round(kpiAssignments.reduce((sum, item) => sum + item.score, 0) / kpiAssignments.length);
  const avgOkrProgress =
    objectives.length === 0
      ? 0
      : Math.round(objectives.reduce((sum, item) => sum + item.progress, 0) / objectives.length);
  const avgPerformanceScore =
    reviewEntries.filter((entry) => entry.performanceScore > 0).length === 0
      ? 0
      : Math.round(
          reviewEntries
            .filter((entry) => entry.performanceScore > 0)
            .reduce((sum, item) => sum + item.performanceScore, 0) /
            reviewEntries.filter((entry) => entry.performanceScore > 0).length
        );

  const workload = users.map((user) => {
    const userTasks = tasks.filter((task) => task.assigneeId === user.id);
    return {
      userId: user.id,
      userName: user.fullName,
      openTasks: userTasks.filter((task) => task.progress < 100).length,
      estimateHours: userTasks.reduce((sum, task) => sum + (task.estimateHours ?? 0), 0),
      actualHours: userTasks.reduce((sum, task) => sum + (task.actualHours ?? 0), 0)
    };
  });

  const projectHealth = projects.map((project) => ({
    projectId: project.id,
    name: project.name,
    progress: project.progress,
    health: project.health
  }));

  const kpiOwnerMap = new Map<string, { ownerName: string; assignmentCount: number; totalScore: number }>();
  for (const assignment of kpiAssignments) {
    const key = assignment.ownerId;
    const current = kpiOwnerMap.get(key) ?? {
      ownerName: assignment.owner.fullName,
      assignmentCount: 0,
      totalScore: 0
    };
    current.assignmentCount += 1;
    current.totalScore += assignment.score;
    kpiOwnerMap.set(key, current);
  }

  const okrOwnerMap = new Map<string, { ownerName: string; objectiveCount: number; totalProgress: number }>();
  for (const objective of objectives) {
    const key = objective.ownerId;
    const current = okrOwnerMap.get(key) ?? {
      ownerName: objective.owner.fullName,
      objectiveCount: 0,
      totalProgress: 0
    };
    current.objectiveCount += 1;
    current.totalProgress += objective.progress;
    okrOwnerMap.set(key, current);
  }

  return {
    currentUser,
    dashboard: {
      totalTasks,
      completedTasks,
      activeProjects,
      avgKpiScore,
      avgOkrProgress,
      avgPerformanceScore
    },
    workload,
    projectHealth,
    kpiReport: [...kpiOwnerMap.values()].map((item) => ({
      ownerName: item.ownerName,
      assignmentCount: item.assignmentCount,
      avgScore: Math.round(item.totalScore / Math.max(item.assignmentCount, 1))
    })),
    okrReport: [...okrOwnerMap.values()].map((item) => ({
      ownerName: item.ownerName,
      objectiveCount: item.objectiveCount,
      avgProgress: Math.round(item.totalProgress / Math.max(item.objectiveCount, 1))
    })),
    performanceReport: reviewEntries
      .filter((entry) => entry.performanceScore > 0)
      .map((entry) => ({
        revieweeName: entry.reviewee.fullName,
        performanceScore: entry.performanceScore,
        bonusAmount: entry.bonusAmount,
        cycleName: entry.cycle.name
      })),
    exports: exports.map((item) => ({
      id: item.id,
      type: item.type,
      format: item.format,
      status: item.status,
      fileName: item.fileName,
      createdAt: item.createdAt.toISOString(),
      completedAt: item.completedAt?.toISOString() ?? null,
      requestedByName: item.requestedBy.fullName
    })),
    scheduledReports: scheduledReports.map((item) => ({
      id: item.id,
      name: item.name,
      type: item.type,
      format: item.format,
      frequency: item.frequency,
      recipientMode: item.recipientMode,
      isActive: item.isActive,
      nextRunAt: item.nextRunAt?.toISOString() ?? null,
      lastRunAt: item.lastRunAt?.toISOString() ?? null
    }))
  } satisfies ReportsOverview;
}

async function getReportSnapshot() {
  const [tasks, projects, kpiAssignments, objectives, reviewEntries, users] = await Promise.all([
    prisma.task.findMany({
      include: {
        assignee: true
      }
    }),
    prisma.project.findMany(),
    prisma.kpiAssignment.findMany({
      include: {
        owner: true
      }
    }),
    prisma.objective.findMany({
      include: {
        owner: true
      }
    }),
    prisma.reviewEntry.findMany({
      include: {
        reviewee: true,
        cycle: true
      }
    }),
    prisma.user.findMany()
  ]);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((task) => task.progress >= 100).length;
  const activeProjects = projects.filter((project) => project.status === "ACTIVE").length;
  const avgKpiScore =
    kpiAssignments.length === 0
      ? 0
      : Math.round(kpiAssignments.reduce((sum, item) => sum + item.score, 0) / kpiAssignments.length);
  const avgOkrProgress =
    objectives.length === 0
      ? 0
      : Math.round(objectives.reduce((sum, item) => sum + item.progress, 0) / objectives.length);
  const avgPerformanceScore =
    reviewEntries.filter((entry) => entry.performanceScore > 0).length === 0
      ? 0
      : Math.round(
          reviewEntries
            .filter((entry) => entry.performanceScore > 0)
            .reduce((sum, item) => sum + item.performanceScore, 0) /
            reviewEntries.filter((entry) => entry.performanceScore > 0).length
        );

  const workload = users.map((user) => {
    const userTasks = tasks.filter((task) => task.assigneeId === user.id);
    return {
      userName: user.fullName,
      openTasks: userTasks.filter((task) => task.progress < 100).length,
      estimateHours: userTasks.reduce((sum, task) => sum + (task.estimateHours ?? 0), 0),
      actualHours: userTasks.reduce((sum, task) => sum + (task.actualHours ?? 0), 0)
    };
  });

  const projectHealth = projects.map((project) => ({
    projectName: project.name,
    progress: project.progress,
    health: project.health
  }));

  const kpiOwnerMap = new Map<string, { ownerName: string; assignmentCount: number; totalScore: number }>();
  for (const assignment of kpiAssignments) {
    const key = assignment.ownerId;
    const current = kpiOwnerMap.get(key) ?? {
      ownerName: assignment.owner.fullName,
      assignmentCount: 0,
      totalScore: 0
    };
    current.assignmentCount += 1;
    current.totalScore += assignment.score;
    kpiOwnerMap.set(key, current);
  }

  const okrOwnerMap = new Map<string, { ownerName: string; objectiveCount: number; totalProgress: number }>();
  for (const objective of objectives) {
    const key = objective.ownerId;
    const current = okrOwnerMap.get(key) ?? {
      ownerName: objective.owner.fullName,
      objectiveCount: 0,
      totalProgress: 0
    };
    current.objectiveCount += 1;
    current.totalProgress += objective.progress;
    okrOwnerMap.set(key, current);
  }

  return {
    dashboard: {
      totalTasks,
      completedTasks,
      activeProjects,
      avgKpiScore,
      avgOkrProgress,
      avgPerformanceScore
    },
    workload,
    projectHealth,
    kpiReport: [...kpiOwnerMap.values()].map((item) => ({
      ownerName: item.ownerName,
      assignmentCount: item.assignmentCount,
      avgScore: Math.round(item.totalScore / Math.max(item.assignmentCount, 1))
    })),
    okrReport: [...okrOwnerMap.values()].map((item) => ({
      ownerName: item.ownerName,
      objectiveCount: item.objectiveCount,
      avgProgress: Math.round(item.totalProgress / Math.max(item.objectiveCount, 1))
    })),
    performanceReport: reviewEntries
      .filter((entry) => entry.performanceScore > 0)
      .map((entry) => ({
        revieweeName: entry.reviewee.fullName,
        performanceScore: entry.performanceScore,
        bonusAmount: entry.bonusAmount,
        cycleName: entry.cycle.name
      }))
  };
}

async function buildReportExportContent(type: keyof typeof ReportExportType, format: keyof typeof ReportExportFormat) {
  const snapshot = await getReportSnapshot();
  let payload: Record<string, string | number>[] | Record<string, unknown>;

  switch (type) {
    case "TASKS":
      payload = snapshot.projectHealth;
      break;
    case "KPI":
      payload = snapshot.kpiReport;
      break;
    case "OKR":
      payload = snapshot.okrReport;
      break;
    case "WORKLOAD":
      payload = snapshot.workload;
      break;
    case "PERFORMANCE":
      payload = snapshot.performanceReport;
      break;
    default:
      payload = {
        dashboard: snapshot.dashboard,
        generatedAt: new Date().toISOString()
      };
  }

  return format === "JSON"
    ? JSON.stringify(payload, null, 2)
    : Array.isArray(payload)
      ? toCsv(payload)
      : toCsv(
          Object.entries(payload).map(([metric, value]) => ({
            metric,
            value: typeof value === "object" ? JSON.stringify(value) : String(value)
          }))
        );
}

export async function processReportExportJob(exportId: string) {
  await ensureSeeded();

  const exportJob = await prisma.reportExport.findUniqueOrThrow({
    where: { id: exportId }
  });

  await prisma.reportExport.update({
    where: { id: exportId },
    data: {
      status: ReportExportStatus.PROCESSING,
      errorMessage: null
    }
  });

  try {
    const content = await buildReportExportContent(
      exportJob.type as keyof typeof ReportExportType,
      exportJob.format as keyof typeof ReportExportFormat
    );

    await prisma.reportExport.update({
      where: { id: exportJob.id },
      data: {
        status: ReportExportStatus.COMPLETED,
        content,
        downloadUrl: `/api/reports/exports/${exportJob.id}/download`,
        completedAt: new Date()
      }
    });
  } catch (error) {
    await prisma.reportExport.update({
      where: { id: exportJob.id },
      data: {
        status: ReportExportStatus.FAILED,
        errorMessage: error instanceof Error ? error.message : "Unknown export error"
      }
    });
    throw error;
  }
}

export async function createReportExport(input: {
  type: keyof typeof ReportExportType;
  format: keyof typeof ReportExportFormat;
  requestedById?: string;
  orgId?: string;
  processInline?: boolean;
}) {
  await ensureSeeded();
  const rawCurrentUser = input.requestedById && input.orgId
    ? {
        id: input.requestedById,
        orgId: input.orgId
      }
    : await getCurrentUserRecord();
  if (!rawCurrentUser) {
    throw new Error("No active session.");
  }

  const exportJob = await prisma.reportExport.create({
    data: {
      orgId: rawCurrentUser.orgId,
      requestedById: rawCurrentUser.id,
      type: input.type,
      format: input.format,
      status: input.processInline || !isQueueConfigured() ? ReportExportStatus.PROCESSING : ReportExportStatus.PENDING,
      fileName: `${input.type.toLowerCase()}-${new Date().toISOString().slice(0, 10)}.${input.format.toLowerCase()}`
    }
  });

  if (input.processInline || !isQueueConfigured()) {
    await processReportExportJob(exportJob.id);
  } else {
    await enqueueBackgroundJob("report-export", {
      exportId: exportJob.id
    });
  }

  const updatedJob = await prisma.reportExport.findUniqueOrThrow({
    where: { id: exportJob.id }
  });

  return {
    exportId: exportJob.id,
    status: updatedJob.status
  };
}

export async function getReportExport(exportId: string) {
  await ensureSeeded();

  const currentUser = await getCurrentUser();
  const exportJob = await prisma.reportExport.findUniqueOrThrow({
    where: { id: exportId },
    include: {
      requestedBy: true
    }
  });

  if (exportJob.requestedById !== currentUser.id && !currentUser.permissions?.includes("salary.view")) {
    throw new Error("You do not have access to this export.");
  }

  return {
    id: exportJob.id,
    type: exportJob.type,
    format: exportJob.format,
    status: exportJob.status,
    fileName: exportJob.fileName,
    content: exportJob.content ?? "",
    downloadUrl: exportJob.downloadUrl ?? "",
    createdAt: exportJob.createdAt.toISOString(),
    completedAt: exportJob.completedAt?.toISOString() ?? null,
    requestedByName: exportJob.requestedBy.fullName
  };
}

export async function createScheduledReport(input: {
  name: string;
  type: keyof typeof ReportExportType;
  format: keyof typeof ReportExportFormat;
  frequency: keyof typeof ScheduledReportFrequency;
  recipientMode: string;
  dayOfWeek?: number;
  dayOfMonth?: number;
}) {
  await ensureSeeded();
  const rawCurrentUser = await getCurrentUserRecord();
  if (!rawCurrentUser) {
    throw new Error("No active session.");
  }

  await prisma.scheduledReport.create({
    data: {
      orgId: rawCurrentUser.orgId,
      requestedById: rawCurrentUser.id,
      name: input.name,
      type: input.type,
      format: input.format,
      frequency: input.frequency,
      recipientMode: input.recipientMode,
      dayOfWeek: input.dayOfWeek ?? null,
      dayOfMonth: input.dayOfMonth ?? null,
      nextRunAt: computeNextRunDate(input.frequency, input.dayOfWeek, input.dayOfMonth)
    }
  });
}

export async function toggleScheduledReport(reportId: string) {
  await ensureSeeded();
  const report = await prisma.scheduledReport.findUniqueOrThrow({
    where: { id: reportId }
  });

  await prisma.scheduledReport.update({
    where: { id: reportId },
    data: {
      isActive: !report.isActive
    }
  });
}

export async function processScheduledReportRun(reportId: string) {
  await ensureSeeded();
  const report = await prisma.scheduledReport.findUniqueOrThrow({
    where: { id: reportId }
  });

  const { exportId } = await createReportExport({
    type: report.type,
    format: report.format,
    requestedById: report.requestedById,
    orgId: report.orgId,
    processInline: true
  });

  const completedExport = await prisma.reportExport.findUniqueOrThrow({
    where: { id: exportId }
  });

  await prisma.scheduledReport.update({
    where: { id: reportId },
    data: {
      lastRunAt: new Date(),
      nextRunAt: computeNextRunDate(report.frequency, report.dayOfWeek, report.dayOfMonth),
      latestExportId: exportId
    }
  });

  await createNotificationEvent({
    orgId: report.orgId,
    userId: report.requestedById,
    type: NotificationType.SYSTEM_DIGEST,
    title: `Scheduled report: ${report.name}`,
    message: `${report.type} export da san sang voi file ${completedExport.fileName}.`,
    entityType: "scheduled-report",
    entityId: report.id,
    actionUrl: `/api/reports/exports/${exportId}/download`
  });

  return exportId;
}

export async function runScheduledReportNow(reportId: string) {
  await ensureSeeded();

  if (isQueueConfigured()) {
    await enqueueBackgroundJob("scheduled-report-run", {
      reportId
    });

    return {
      status: "QUEUED" as const,
      exportId: null
    };
  }

  const exportId = await processScheduledReportRun(reportId);
  return {
    status: "COMPLETED" as const,
    exportId
  };
}

export async function processDigestPreview(userId: string) {
  await ensureSeeded();

  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId }
  });
  const [userTasks, assignments, objectives] = await Promise.all([
    prisma.task.findMany({
      where: { assigneeId: userId },
      include: { project: true, status: true }
    }),
    prisma.kpiAssignment.findMany({
      where: { ownerId: userId }
    }),
    prisma.objective.findMany({
      where: { ownerId: userId }
    })
  ]);

  const openTasks = userTasks.filter((task) => task.progress < 100).length;
  const overdueTasks = userTasks.filter((task) => task.dueDate && task.dueDate < new Date() && task.progress < 100).length;
  const avgKpi =
    assignments.length === 0 ? 0 : Math.round(assignments.reduce((sum, item) => sum + item.score, 0) / assignments.length);
  const avgOkr =
    objectives.length === 0 ? 0 : Math.round(objectives.reduce((sum, item) => sum + item.progress, 0) / objectives.length);

  const message = `Ban co ${openTasks} task dang mo, ${overdueTasks} task qua han, KPI trung binh ${avgKpi}, OKR trung binh ${avgOkr}.`;

  await createNotificationEvent({
    orgId: user.orgId,
    userId,
    type: NotificationType.SYSTEM_DIGEST,
    title: "Digest preview",
    message,
    entityType: "digest",
    entityId: userId,
    actionUrl: "/notifications"
  });

  return {
    openTasks,
    overdueTasks,
    avgKpi,
    avgOkr,
    message
  };
}

export async function sendDigestPreview() {
  await ensureSeeded();
  const rawCurrentUser = await getCurrentUserRecord();
  if (!rawCurrentUser) {
    throw new Error("No active session.");
  }

  if (isQueueConfigured()) {
    await enqueueBackgroundJob("digest-preview", {
      userId: rawCurrentUser.id
    });
    return {
      openTasks: 0,
      overdueTasks: 0,
      avgKpi: 0,
      avgOkr: 0,
      message: "Digest preview da duoc dua vao background queue."
    };
  }

  return processDigestPreview(rawCurrentUser.id);
}

export async function simulateBonusPool(input: {
  multiplier: number;
}) {
  await assertPermission("salary.view");

  const entries = await prisma.reviewEntry.findMany({
    where: {
      performanceScore: {
        gt: 0
      }
    },
    include: {
      reviewee: true,
      cycle: true
    }
  });

  const preview = entries.map((entry) => ({
    revieweeName: entry.reviewee.fullName,
    cycleName: entry.cycle.name,
    baseSalary: entry.reviewee.baseSalary ?? 0,
    currentBonus: entry.bonusAmount,
    simulatedBonus: Math.round((entry.reviewee.baseSalary ?? 0) * entry.bonusMultiplier * input.multiplier * 0.1),
    performanceScore: entry.performanceScore
  }));

  const totalCurrent = preview.reduce((sum, item) => sum + item.currentBonus, 0);
  const totalSimulated = preview.reduce((sum, item) => sum + item.simulatedBonus, 0);

  return {
    multiplier: input.multiplier,
    totalCurrent,
    totalSimulated,
    rows: preview
  };
}

export async function createKpiAssignment(input: {
  kpiId: string;
  ownerId: string;
  approverId: string;
  periodLabel: string;
  targetValue: number;
  weight: number;
}) {
  await ensureSeeded();

  await prisma.kpiAssignment.create({
    data: {
      kpiId: input.kpiId,
      ownerId: input.ownerId,
      approverId: input.approverId,
      periodLabel: input.periodLabel,
      targetValue: input.targetValue,
      currentValue: 0,
      score: 0,
      weight: input.weight,
      status: KpiAssignmentStatus.PENDING_APPROVAL
    }
  });
}

export async function submitKpiCheckIn(input: {
  assignmentId: string;
  userId: string;
  value: number;
  note: string;
  confidence: "LOW" | "MEDIUM" | "HIGH";
}) {
  await ensureSeeded();

  const assignment = await prisma.kpiAssignment.findUniqueOrThrow({
    where: { id: input.assignmentId },
    include: { kpi: true }
  });

  const score = computeScore(input.value, assignment.targetValue, assignment.kpi.direction);
  const trafficLight = computeTrafficLight(score);

  await prisma.kpiCheckIn.create({
    data: {
      assignmentId: input.assignmentId,
      userId: input.userId,
      value: input.value,
      progress: score,
      confidence: input.confidence as KpiCheckInConfidence,
      note: input.note,
      trafficLight: trafficLight as KpiTrafficLight,
      scoreSnapshot: score
    }
  });

  await prisma.kpiAssignment.update({
    where: { id: input.assignmentId },
    data: {
      currentValue: input.value,
      score,
      lastCheckInAt: new Date(),
      status: assignment.status === "PENDING_APPROVAL" ? "PENDING_APPROVAL" : "ACTIVE"
    }
  });

  if (trafficLight === "RED") {
    await dispatchAutomationTrigger({
      orgId: assignment.kpi.orgId,
      triggerType: AutomationTriggerType.KPI_BELOW_THRESHOLD,
      payload: {
        assignmentId: assignment.id,
        kpiName: assignment.kpi.name,
        score,
        periodLabel: assignment.periodLabel,
        ownerId: assignment.ownerId,
        approverId: assignment.approverId,
        entityType: "kpi-assignment",
        entityId: assignment.id,
        actionUrl: "/kpi"
      }
    });
  }
}

export async function approveKpiAssignment(input: {
  assignmentId: string;
  approverId: string;
}) {
  await ensureSeeded();

  const assignment = await prisma.kpiAssignment.findUniqueOrThrow({
    where: { id: input.assignmentId }
  });

  if (assignment.approverId !== input.approverId) {
    throw new Error("Only the assigned approver can approve this KPI assignment.");
  }

  await prisma.kpiAssignment.update({
    where: { id: input.assignmentId },
    data: {
      status: "ACTIVE"
    }
  });
}
