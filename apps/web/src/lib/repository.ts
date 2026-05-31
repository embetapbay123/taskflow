import {
  KpiAssignmentStatus,
  KpiCheckInConfidence,
  KpiDirection,
  KpiTrafficLight,
  ProjectHealth,
  UserRoleType,
  TaskDependencyType,
  TaskPriority,
  TaskStatusCategory
} from "@prisma/client";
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
    }
    if (role === "HR_MANAGER") {
      set.add("user.manage");
      set.add("review.manage");
      set.add("salary.view");
    }
    if (role === "MANAGER" || role === "LEADER" || role === "DIRECTOR") {
      set.add("team.manage");
      set.add("review.approve");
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

export async function getReportsOverview() {
  await ensureSeeded();

  const [currentUser, tasks, projects, kpiAssignments, objectives, reviewEntries, users] = await Promise.all([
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
      }))
  } satisfies ReportsOverview;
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
