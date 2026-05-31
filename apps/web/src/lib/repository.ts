import { ProjectHealth, TaskDependencyType, TaskPriority, TaskStatusCategory } from "@prisma/client";
import { getCurrentUserRecord } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { Locale, Priority, Project, Task, TaskStatus, User } from "@/lib/types";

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

function mapRole(position?: string | null, level?: string | null) {
  return [position, level].filter(Boolean).join(" · ") || "Employee";
}

function mapUser(user: {
  id: string;
  fullName: string;
  position: string | null;
  level: string | null;
  department?: { name: string } | null;
}) {
  return {
    id: user.id,
    name: user.fullName,
    role: mapRole(user.position, user.level),
    department: user.department?.name ?? "General"
  } satisfies User;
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
    include: { department: true },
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
    include: { department: true },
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
      outgoingDependencies: true,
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
    checklistDone: task.checklistDone,
    checklistTotal: task.checklistTotal,
    recurring: task.recurring,
    comments: task.comments.map((comment) => ({
      id: comment.id,
      authorId: comment.userId,
      content: comment.content,
      createdAt: comment.createdAt.toISOString()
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

  const [organization, departments, users, projectCount, taskCount] = await Promise.all([
    prisma.organization.findFirst(),
    prisma.department.findMany({ orderBy: { name: "asc" } }),
    prisma.user.findMany({ include: { department: true }, orderBy: { fullName: "asc" } }),
    prisma.project.count(),
    prisma.task.count()
  ]);

  return {
    organization,
    departments,
    users: users.map(mapUser),
    projectCount,
    taskCount
  };
}

export async function getKpiOverview() {
  await ensureSeeded();

  const [categories, kpis, assignments] = await Promise.all([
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
        kpi: true,
        owner: { include: { department: true } },
        approver: { include: { department: true } }
      },
      orderBy: { createdAt: "asc" }
    })
  ]);

  return { categories, kpis, assignments };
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
}) {
  await ensureSeeded();

  const project = await prisma.project.findUniqueOrThrow({
    where: { id: input.projectId },
    include: { statuses: { orderBy: { orderIndex: "asc" } } }
  });

  const defaultStatus = project.statuses.find((status) => status.isDefault) ?? project.statuses[0];
  const assignee = await prisma.user.findUniqueOrThrow({ where: { id: input.assigneeId } });

  const priorityMap: Record<Priority, TaskPriority> = {
    Urgent: "URGENT",
    High: "HIGH",
    Normal: "NORMAL",
    Low: "LOW"
  };

  await prisma.task.create({
    data: {
      orgId: project.orgId,
      projectId: project.id,
      statusId: defaultStatus.id,
      title: input.title,
      description: input.description,
      assigneeId: assignee.id,
      reporterId: project.ownerId,
      priority: priorityMap[input.priority],
      estimateHours: input.estimateHours,
      progress: 0,
      checklistDone: 0,
      checklistTotal: 0
    }
  });
}

export async function updateTaskStatus(taskId: string, statusId: string) {
  await ensureSeeded();

  const status = await prisma.taskStatus.findUniqueOrThrow({ where: { id: statusId } });
  await prisma.task.update({
    where: { id: taskId },
    data: {
      statusId,
      progress: status.category === TaskStatusCategory.DONE ? 100 : undefined,
      completedAt: status.category === TaskStatusCategory.DONE ? new Date() : null
    }
  });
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

export async function getDictionary(locale: Locale = "vi") {
  return locale;
}
