import "dotenv/config";
import bcrypt from "bcryptjs";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

process.chdir(fileURLToPath(new URL(".", import.meta.url)));

const require = createRequire(import.meta.url);
const prismaPkg = require("@prisma/client");
const {
  PrismaClient,
  ProjectHealth,
  ProjectMemberRole,
  ProjectStatus,
  TaskPriority,
  TaskStatusCategory,
  UserRoleType,
  WorkflowMode,
  KpiDirection,
  KpiCalculationType,
  KpiFrequency,
  KpiAssignmentStatus,
  KpiCheckInConfidence,
  KpiTrafficLight,
  NotificationChannel,
  NotificationStatus,
  NotificationType,
  AutomationActionType,
  AutomationExecutionStatus,
  AutomationTriggerType
} = prismaPkg;

const prisma = new PrismaClient();

async function main() {
  const defaultPassword = await bcrypt.hash("Taskflow123!", 10);

  await prisma.okrCheckIn.deleteMany();
  await prisma.automationExecution.deleteMany();
  await prisma.automationRule.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.userNotificationPreference.deleteMany();
  if (prisma.projectDocumentRevision) {
    await prisma.projectDocumentRevision.deleteMany();
  }
  if (prisma.projectDocument) {
    await prisma.projectDocument.deleteMany();
  }
  if (prisma.reportExport) {
    await prisma.reportExport.deleteMany();
  }
  if (prisma.scheduledReport) {
    await prisma.scheduledReport.deleteMany();
  }
  await prisma.keyResult.deleteMany();
  await prisma.objective.deleteMany();
  await prisma.okrPeriod.deleteMany();
  await prisma.reviewEntry.deleteMany();
  await prisma.reviewCycle.deleteMany();
  await prisma.kpiCheckIn.deleteMany();
  await prisma.kpiAssignment.deleteMany();
  await prisma.kpi.deleteMany();
  await prisma.kpiCategory.deleteMany();
  await prisma.timeLog.deleteMany();
  await prisma.taskComment.deleteMany();
  if (prisma.taskAttachment) {
    await prisma.taskAttachment.deleteMany();
  }
  await prisma.taskDependency.deleteMany();
  await prisma.task.deleteMany();
  if (prisma.taskTemplate) {
    await prisma.taskTemplate.deleteMany();
  }
  await prisma.taskStatus.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.userRole.deleteMany();
  await prisma.user.deleteMany();
  await prisma.department.deleteMany();
  await prisma.organization.deleteMany();

  const organization = await prisma.organization.create({
    data: {
      name: "TaskFlow KPI Demo",
      slug: "taskflow-kpi-demo",
      timezone: "Asia/Ho_Chi_Minh",
      locale: "vi",
      plan: "enterprise-trial"
    }
  });

  const departments = await Promise.all([
    prisma.department.create({
      data: { orgId: organization.id, name: "Product", code: "PROD", description: "Product strategy and delivery" }
    }),
    prisma.department.create({
      data: { orgId: organization.id, name: "Engineering", code: "ENG", description: "Platform and application delivery" }
    }),
    prisma.department.create({
      data: { orgId: organization.id, name: "People", code: "HR", description: "Performance and people operations" }
    }),
    prisma.department.create({
      data: { orgId: organization.id, name: "Operations", code: "OPS", description: "Execution and workflow enablement" }
    })
  ]);

  const byCode = Object.fromEntries(departments.map((item) => [item.code, item]));

  const users = await Promise.all([
    prisma.user.create({
      data: {
        orgId: organization.id,
        departmentId: byCode.OPS.id,
        email: "minh.anh@taskflow.local",
        passwordHash: defaultPassword,
        fullName: "Minh Anh",
        displayName: "Minh Anh",
        position: "Org Admin",
        level: "Manager"
      }
    }),
    prisma.user.create({
      data: {
        orgId: organization.id,
        departmentId: byCode.PROD.id,
        email: "thanh.son@taskflow.local",
        passwordHash: defaultPassword,
        fullName: "Thanh Son",
        displayName: "Thanh Son",
        position: "Product Manager",
        level: "Lead"
      }
    }),
    prisma.user.create({
      data: {
        orgId: organization.id,
        departmentId: byCode.ENG.id,
        email: "ngoc.ha@taskflow.local",
        passwordHash: defaultPassword,
        fullName: "Ngoc Ha",
        displayName: "Ngoc Ha",
        position: "Team Leader",
        level: "Lead"
      }
    }),
    prisma.user.create({
      data: {
        orgId: organization.id,
        departmentId: byCode.ENG.id,
        email: "le.quan@taskflow.local",
        passwordHash: defaultPassword,
        fullName: "Le Quan",
        displayName: "Le Quan",
        position: "Frontend Engineer",
        level: "Senior"
      }
    }),
    prisma.user.create({
      data: {
        orgId: organization.id,
        departmentId: byCode.HR.id,
        email: "yen.nhi@taskflow.local",
        passwordHash: defaultPassword,
        fullName: "Yen Nhi",
        displayName: "Yen Nhi",
        position: "HR Manager",
        level: "Manager"
      }
    })
  ]);

  const [minhAnh, thanhSon, ngocHa, leQuan, yenNhi] = users;

  await prisma.userRole.createMany({
    data: [
      { userId: minhAnh.id, role: UserRoleType.ORG_ADMIN, scope: "org", scopeId: organization.id },
      { userId: thanhSon.id, role: UserRoleType.MANAGER, scope: "department", scopeId: byCode.PROD.id },
      { userId: ngocHa.id, role: UserRoleType.LEADER, scope: "department", scopeId: byCode.ENG.id },
      { userId: leQuan.id, role: UserRoleType.EMPLOYEE, scope: "org", scopeId: organization.id },
      { userId: yenNhi.id, role: UserRoleType.HR_MANAGER, scope: "department", scopeId: byCode.HR.id }
    ]
  });

  const projects = await Promise.all([
    prisma.project.create({
      data: {
        orgId: organization.id,
        departmentId: byCode.PROD.id,
        name: "TaskFlow KPI MVP",
        description: "Phase 1 task management delivery on top of Next.js and Prisma.",
        color: "#0d6b63",
        ownerId: thanhSon.id,
        status: ProjectStatus.ACTIVE,
        workflowMode: WorkflowMode.KANBAN,
        health: ProjectHealth.ON_TRACK,
        progress: 72,
        objective: "Ra mat Phase 1 task management voi dashboard, list, board va my tasks."
      }
    }),
    prisma.project.create({
      data: {
        orgId: organization.id,
        departmentId: byCode.HR.id,
        name: "KPI Rollout Q3",
        description: "KPI setup and approval workflow for organization rollout.",
        color: "#ef8f45",
        ownerId: yenNhi.id,
        status: ProjectStatus.ACTIVE,
        workflowMode: WorkflowMode.WATERFALL,
        health: ProjectHealth.AT_RISK,
        progress: 41,
        objective: "Chuan hoa KPI categories va approval flow cho toan cong ty."
      }
    }),
    prisma.project.create({
      data: {
        orgId: organization.id,
        departmentId: byCode.OPS.id,
        name: "Sales Ops Automation",
        description: "Automation recipes and SLA tracking for operational teams.",
        color: "#3f7db2",
        ownerId: minhAnh.id,
        status: ProjectStatus.ACTIVE,
        workflowMode: WorkflowMode.KANBAN,
        health: ProjectHealth.ON_TRACK,
        progress: 56,
        objective: "Tu dong nhac viec SLA va tong hop weekly workload."
      }
    })
  ]);

  for (const project of projects) {
    await prisma.projectMember.createMany({
      data: [
        { projectId: project.id, userId: project.ownerId, role: ProjectMemberRole.OWNER },
        { projectId: project.id, userId: ngocHa.id, role: ProjectMemberRole.ADMIN },
        { projectId: project.id, userId: leQuan.id, role: ProjectMemberRole.MEMBER }
      ]
    });

    await prisma.taskStatus.createMany({
      data: [
        { projectId: project.id, name: "Backlog", color: "#3f7db2", category: TaskStatusCategory.TODO, orderIndex: 0, isDefault: true },
        { projectId: project.id, name: "In Progress", color: "#ef8f45", category: TaskStatusCategory.IN_PROGRESS, orderIndex: 1 },
        { projectId: project.id, name: "Review", color: "#c58c2b", category: TaskStatusCategory.REVIEW, orderIndex: 2 },
        { projectId: project.id, name: "Done", color: "#3b8f63", category: TaskStatusCategory.DONE, orderIndex: 3, isDone: true }
      ]
    });
  }

  const mvpProject = projects[0];
  const statuses = await prisma.taskStatus.findMany({
    where: { projectId: mvpProject.id },
    orderBy: { orderIndex: "asc" }
  });
  const statusByName = Object.fromEntries(statuses.map((item) => [item.name, item]));

  const templates = await Promise.all([
    prisma.taskTemplate.create({
      data: {
        orgId: organization.id,
        projectId: mvpProject.id,
        createdById: thanhSon.id,
        defaultAssigneeId: leQuan.id,
        title: "Feature delivery template",
        description: "Template cho feature task co analysis, implementation va QA checklist.",
        priority: TaskPriority.HIGH,
        estimateHours: 12,
        tags: JSON.stringify(["Feature", "Delivery"]),
        customFieldTemplate: JSON.stringify([
          { key: "SLA", value: "48h" },
          { key: "Channel", value: "Web" }
        ]),
        checklistTemplate: JSON.stringify(["Scope clear", "Implement", "QA pass"]),
        recurringPattern: null
      }
    }),
    prisma.taskTemplate.create({
      data: {
        orgId: organization.id,
        projectId: mvpProject.id,
        createdById: minhAnh.id,
        defaultAssigneeId: ngocHa.id,
        title: "Weekly ops review",
        description: "Template recurring cho review workload va overdue risks.",
        priority: TaskPriority.NORMAL,
        estimateHours: 3,
        tags: JSON.stringify(["Ops", "Recurring"]),
        customFieldTemplate: JSON.stringify([
          { key: "Cadence", value: "Weekly" }
        ]),
        checklistTemplate: JSON.stringify(["Collect backlog", "Review blockers", "Send digest"]),
        recurringPattern: "WEEKLY:MON"
      }
    })
  ]);

  const [featureTemplate, opsTemplate] = templates;

  const task1 = await prisma.task.create({
    data: {
      orgId: organization.id,
      projectId: mvpProject.id,
      statusId: statusByName.Done.id,
      title: "Thiet ke navigation shell cho web app",
      description: "Dung sidebar, topbar va route framing cho dashboard, projects, my tasks va calendar.",
      priority: TaskPriority.HIGH,
      assigneeId: ngocHa.id,
      reporterId: thanhSon.id,
      estimateHours: 10,
      actualHours: 9,
      progress: 100,
      checklistDone: 6,
      checklistTotal: 6,
      tags: JSON.stringify(["Foundation", "UI"]),
      customFields: JSON.stringify([{ key: "Module", value: "Shell" }])
    }
  });

  const task2 = await prisma.task.create({
    data: {
      orgId: organization.id,
      projectId: mvpProject.id,
      statusId: statusByName["In Progress"].id,
      title: "Task list voi filter va priority tags",
      description: "Tao list view voi filter theo status, priority, assignee va search title/code.",
      priority: TaskPriority.URGENT,
      assigneeId: leQuan.id,
      reporterId: thanhSon.id,
      sourceTemplateId: featureTemplate.id,
      estimateHours: 16,
      actualHours: 11,
      progress: 68,
      checklistDone: 4,
      checklistTotal: 6,
      tags: JSON.stringify(["MVP", "List View"]),
      customFields: JSON.stringify([
        { key: "SLA", value: "24h" },
        { key: "Surface", value: "List View" }
      ])
    }
  });

  const task3 = await prisma.task.create({
    data: {
      orgId: organization.id,
      projectId: mvpProject.id,
      statusId: statusByName.Review.id,
      title: "Kanban board cho project workspace",
      description: "Hien thi task theo status board de truong nhom thay bottleneck ngay trong ngay.",
      priority: TaskPriority.HIGH,
      assigneeId: ngocHa.id,
      reporterId: thanhSon.id,
      estimateHours: 12,
      actualHours: 8,
      progress: 84,
      checklistDone: 5,
      checklistTotal: 6,
      tags: JSON.stringify(["Board", "Collaboration"]),
      customFields: JSON.stringify([{ key: "View", value: "Kanban" }])
    }
  });

  const task4 = await prisma.task.create({
    data: {
      orgId: organization.id,
      projectId: mvpProject.id,
      statusId: statusByName.Backlog.id,
      title: "My Tasks dashboard theo owner",
      description: "Tong hop task ca nhan, overdue, focus list va planned work cho tuan toi.",
      priority: TaskPriority.NORMAL,
      assigneeId: leQuan.id,
      reporterId: thanhSon.id,
      sourceTemplateId: opsTemplate.id,
      estimateHours: 14,
      actualHours: 0,
      progress: 0,
      checklistDone: 0,
      checklistTotal: 5,
      tags: JSON.stringify(["My Tasks", "Dashboard"]),
      customFields: JSON.stringify([{ key: "Audience", value: "IC" }]),
      recurring: true,
      recurringPattern: "WEEKLY:MON"
    }
  });

  const task2Subtask = await prisma.task.create({
    data: {
      orgId: organization.id,
      projectId: mvpProject.id,
      parentTaskId: task2.id,
      statusId: statusByName["In Progress"].id,
      title: "Quick filter chip state",
      description: "Cap nhat selected states, badge counts va clear-all flow cho quick filters.",
      priority: TaskPriority.NORMAL,
      assigneeId: leQuan.id,
      reporterId: thanhSon.id,
      estimateHours: 4,
      actualHours: 2,
      progress: 55,
      checklistDone: 1,
      checklistTotal: 2,
      tags: JSON.stringify(["Subtask", "Filter"]),
      customFields: JSON.stringify([{ key: "Focus", value: "Quick filters" }])
    }
  });

  await prisma.taskDependency.createMany({
    data: [
      { taskId: task2.id, dependsOnTaskId: task1.id },
      { taskId: task3.id, dependsOnTaskId: task1.id },
      { taskId: task4.id, dependsOnTaskId: task2.id },
      { taskId: task4.id, dependsOnTaskId: task3.id }
    ]
  });

  await prisma.taskChecklistItem.createMany({
    data: [
      { taskId: task1.id, title: "Sidebar layout", isDone: true, orderIndex: 0 },
      { taskId: task1.id, title: "Topbar actions", isDone: true, orderIndex: 1 },
      { taskId: task1.id, title: "Responsive shell", isDone: true, orderIndex: 2 },
      { taskId: task2.id, title: "Search by title/code", isDone: true, orderIndex: 0 },
      { taskId: task2.id, title: "Priority filters", isDone: true, orderIndex: 1 },
      { taskId: task2.id, title: "Assignee filters", isDone: true, orderIndex: 2 },
      { taskId: task2.id, title: "Responsive polish", isDone: false, orderIndex: 3 },
      { taskId: task3.id, title: "Column summary", isDone: true, orderIndex: 0 },
      { taskId: task3.id, title: "WIP count", isDone: true, orderIndex: 1 },
      { taskId: task4.id, title: "Overdue section", isDone: false, orderIndex: 0 },
      { taskId: task4.id, title: "Focus mode", isDone: false, orderIndex: 1 },
      { taskId: task2Subtask.id, title: "State handling", isDone: true, orderIndex: 0 },
      { taskId: task2Subtask.id, title: "Badge sync", isDone: false, orderIndex: 1 }
    ]
  });

  await prisma.taskComment.createMany({
    data: [
      { taskId: task2.id, userId: ngocHa.id, content: "@Le Quan them quick filters cho overdue va blocked nhe." },
      { taskId: task2.id, userId: leQuan.id, content: "Da co search theo title va task code, dang chinh responsive." },
      { taskId: task3.id, userId: thanhSon.id, content: "Board column nen show WIP count de nhin workload." }
    ]
  });

  await prisma.timeLog.createMany({
    data: [
      { taskId: task2.id, userId: leQuan.id, hours: 4, loggedDate: new Date("2026-05-29") },
      { taskId: task2.id, userId: leQuan.id, hours: 3, loggedDate: new Date("2026-05-30") },
      { taskId: task3.id, userId: ngocHa.id, hours: 5, loggedDate: new Date("2026-05-30") }
    ]
  });

  await prisma.taskAttachment.createMany({
    data: [
      {
        taskId: task2.id,
        uploadedById: leQuan.id,
        kind: "FILE",
        name: "task-filter-wireframe.pdf",
        url: "https://files.taskflow.local/task-filter-wireframe.pdf",
        mimeType: "application/pdf",
        sizeBytes: 842000
      },
      {
        taskId: task2.id,
        uploadedById: ngocHa.id,
        kind: "LINK",
        name: "Reference backlog filter spec",
        url: "https://docs.taskflow.local/specs/task-filtering",
        mimeType: "text/uri-list"
      },
      {
        taskId: task3.id,
        uploadedById: thanhSon.id,
        kind: "IMAGE",
        name: "kanban-column-notes.png",
        url: "https://files.taskflow.local/kanban-column-notes.png",
        mimeType: "image/png",
        sizeBytes: 245000
      }
    ]
  });

  const deliveryCategory = await prisma.kpiCategory.create({
    data: {
      orgId: organization.id,
      name: "Delivery",
      color: "#0d6b63"
    }
  });

  const adoptionCategory = await prisma.kpiCategory.create({
    data: {
      orgId: organization.id,
      name: "People Performance",
      color: "#ef8f45"
    }
  });

  const releaseKpi = await prisma.kpi.create({
    data: {
      orgId: organization.id,
      categoryId: deliveryCategory.id,
      name: "On-time sprint delivery",
      description: "Ti le cong viec sprint hoan thanh dung han.",
      unit: "%",
      unitSymbol: "%",
      direction: KpiDirection.HIGHER,
      calculationType: KpiCalculationType.TASK_COUNT,
      updateFrequency: KpiFrequency.WEEKLY,
      ownerId: thanhSon.id,
      departmentId: byCode.PROD.id,
      weight: 35
    }
  });

  const reviewKpi = await prisma.kpi.create({
    data: {
      orgId: organization.id,
      categoryId: adoptionCategory.id,
      name: "KPI check-in completion",
      description: "Ty le nhan vien hoan tat check-in KPI theo chu ky.",
      unit: "%",
      unitSymbol: "%",
      direction: KpiDirection.HIGHER,
      calculationType: KpiCalculationType.MANUAL,
      updateFrequency: KpiFrequency.MONTHLY,
      ownerId: yenNhi.id,
      departmentId: byCode.HR.id,
      weight: 25
    }
  });

  const assignments = await prisma.kpiAssignment.createManyAndReturn({
    data: [
      {
        kpiId: releaseKpi.id,
        ownerId: leQuan.id,
        approverId: ngocHa.id,
        periodLabel: "2026-W23",
        targetValue: 90,
        currentValue: 76,
        score: 84,
        weight: 35,
        status: KpiAssignmentStatus.ACTIVE,
        lastCheckInAt: new Date("2026-05-30")
      },
      {
        kpiId: reviewKpi.id,
        ownerId: yenNhi.id,
        approverId: minhAnh.id,
        periodLabel: "2026-Q3",
        targetValue: 95,
        currentValue: 41,
        score: 43,
        weight: 25,
        status: KpiAssignmentStatus.PENDING_APPROVAL
      }
    ]
  });

  await prisma.kpiCheckIn.createMany({
    data: [
      {
        assignmentId: assignments[0].id,
        userId: leQuan.id,
        value: 72,
        progress: 80,
        confidence: KpiCheckInConfidence.HIGH,
        note: "Da hoan thanh phan lon list/filter, can chot responsive va edge cases.",
        trafficLight: KpiTrafficLight.YELLOW,
        scoreSnapshot: 80,
        createdAt: new Date("2026-05-23")
      },
      {
        assignmentId: assignments[0].id,
        userId: leQuan.id,
        value: 76,
        progress: 84,
        confidence: KpiCheckInConfidence.HIGH,
        note: "Tien do on, can merge kanban va timeline de dat target tuan.",
        trafficLight: KpiTrafficLight.YELLOW,
        scoreSnapshot: 84,
        createdAt: new Date("2026-05-30")
      },
      {
        assignmentId: assignments[1].id,
        userId: yenNhi.id,
        value: 41,
        progress: 43,
        confidence: KpiCheckInConfidence.MEDIUM,
        note: "Dang cho feedback de chot approval flow truoc khi rollout.",
        trafficLight: KpiTrafficLight.RED,
        scoreSnapshot: 43,
        createdAt: new Date("2026-05-28")
      }
    ]
  });

  const okrPeriod = await prisma.okrPeriod.create({
    data: {
      orgId: organization.id,
      name: "Q3 2026",
      type: "QUARTERLY",
      startDate: new Date("2026-07-01"),
      endDate: new Date("2026-09-30")
    }
  });

  const companyObjective = await prisma.objective.create({
    data: {
      orgId: organization.id,
      periodId: okrPeriod.id,
      ownerId: minhAnh.id,
      approverId: minhAnh.id,
      title: "Ra mat TaskFlow KPI phase rollout on dinh cho toan cong ty",
      description: "Ket hop task execution, KPI va OKR trong mot workspace van hanh thong nhat.",
      status: "ACTIVE",
      progress: 62,
      health: "YELLOW"
    }
  });

  const productObjective = await prisma.objective.create({
    data: {
      orgId: organization.id,
      periodId: okrPeriod.id,
      parentId: companyObjective.id,
      ownerId: thanhSon.id,
      approverId: minhAnh.id,
      departmentId: byCode.PROD.id,
      title: "Hoan thien web app MVP va workflow performance core",
      description: "Deliver task management, KPI check-in va OKR tracking trong cung mot release.",
      status: "ACTIVE",
      progress: 68,
      health: "YELLOW"
    }
  });

  const kr1 = await prisma.keyResult.create({
    data: {
      objectiveId: companyObjective.id,
      title: "80% team adoption cho workflow task + KPI trong pilot group",
      description: "Do bang tan suat su dung hang tuan cua nhom pilot.",
      targetValue: 80,
      currentValue: 64,
      unit: "%",
      progress: 80,
      health: "YELLOW",
      linkedKpiId: reviewKpi.id
    }
  });

  const kr2 = await prisma.keyResult.create({
    data: {
      objectiveId: productObjective.id,
      title: "Hoan thanh 100% core modules cho release demo",
      description: "Task, KPI, OKR, auth va reporting base phai thao tac duoc.",
      targetValue: 100,
      currentValue: 72,
      unit: "%",
      progress: 72,
      health: "YELLOW",
      linkedKpiId: releaseKpi.id
    }
  });

  await prisma.task.update({
    where: { id: task2.id },
    data: { keyResultId: kr2.id }
  });
  await prisma.task.update({
    where: { id: task3.id },
    data: { keyResultId: kr2.id }
  });

  await prisma.okrCheckIn.createMany({
    data: [
      {
        keyResultId: kr1.id,
        userId: yenNhi.id,
        value: 58,
        progress: 73,
        confidence: "MEDIUM",
        note: "Pilot adoption tang deu, can nhac them check-in weekly.",
        health: "YELLOW",
        createdAt: new Date("2026-07-12")
      },
      {
        keyResultId: kr1.id,
        userId: yenNhi.id,
        value: 64,
        progress: 80,
        confidence: "HIGH",
        note: "Sau training va digest notification, adoption da tang ro.",
        health: "YELLOW",
        createdAt: new Date("2026-07-19")
      },
      {
        keyResultId: kr2.id,
        userId: thanhSon.id,
        value: 72,
        progress: 72,
        confidence: "HIGH",
        note: "Task, KPI va auth da on; dang day tiep OKR va review cycle.",
        health: "YELLOW",
        createdAt: new Date("2026-07-20")
      }
    ]
  });

  const reviewCycle = await prisma.reviewCycle.create({
    data: {
      orgId: organization.id,
      name: "Q3 2026 Performance Review",
      type: "QUARTERLY",
      status: "ACTIVE",
      startDate: new Date("2026-09-20"),
      endDate: new Date("2026-10-05"),
      reviewTypes: JSON.stringify(["SELF", "MANAGER", "PEER"])
    }
  });

  await prisma.reviewEntry.createMany({
    data: [
      {
        cycleId: reviewCycle.id,
        revieweeId: leQuan.id,
        reviewerId: leQuan.id,
        type: "SELF",
        status: "SUBMITTED",
        rating: 4.2,
        answers: JSON.stringify([
          { question: "Tu danh gia ket qua ky nay", answer: "Hoan thanh duoc task + KPI + OKR foundations." },
          { question: "Can cai thien gi", answer: "Can tang toc testing va reporting automation." }
        ]),
        achievements: "Xay dung xong fullstack foundation cho task, KPI va OKR.",
        nextGoals: "Hoan thien review cycle, reporting va permission.",
        kpiScoreSnapshot: 84,
        okrScoreSnapshot: 72,
        reviewScore: 84,
        performanceScore: 81.2,
        bonusMultiplier: 1.2,
        bonusAmount: 2160,
        submittedAt: new Date("2026-09-23")
      },
      {
        cycleId: reviewCycle.id,
        revieweeId: leQuan.id,
        reviewerId: ngocHa.id,
        type: "MANAGER",
        status: "PENDING",
        kpiScoreSnapshot: 84,
        okrScoreSnapshot: 72,
        performanceScore: 0
      },
      {
        cycleId: reviewCycle.id,
        revieweeId: leQuan.id,
        reviewerId: thanhSon.id,
        type: "PEER",
        status: "SUBMITTED",
        rating: 4.0,
        answers: JSON.stringify([
          { question: "Teamwork", answer: "Phan hoi nhanh va chap nhan feedback tot." },
          { question: "Communication", answer: "Giao tiep ro rang, cap nhat deu." }
        ]),
        kpiScoreSnapshot: 84,
        okrScoreSnapshot: 72,
        reviewScore: 80,
        performanceScore: 79,
        bonusMultiplier: 1.2,
        bonusAmount: 2160,
        submittedAt: new Date("2026-09-24")
      }
    ]
  });

  const rolloutDoc = await prisma.projectDocument.create({
    data: {
      orgId: organization.id,
      projectId: mvpProject.id,
      linkedTaskId: task4.id,
      ownerId: thanhSon.id,
      title: "MVP rollout note",
      summary: "Tong hop release scope, checklist demo va canh bao rollout.",
      content:
        "## Scope\n- Dashboard\n- Projects\n- My Tasks\n- KPI/OKR/Reviews\n\n## Risks\n- Can bo sung attachments va docs collaboration.\n\n## Action items\n- Chot onboarding flow.",
      status: "PUBLISHED",
      version: 2
    }
  });

  const doc2 = await prisma.projectDocument.create({
    data: {
      orgId: organization.id,
      projectId: mvpProject.id,
      ownerId: ngocHa.id,
      title: "Engineering handoff",
      summary: "Checklist ky thuat cho QA va pre-demo verification.",
      content:
        "## QA checklist\n- Test task status flow\n- Test KPI approval\n- Test notifications\n\n## Notes\n- Verify seed data before demo.",
      status: "DRAFT",
      version: 1
    }
  });

  await prisma.projectDocumentRevision.createMany({
    data: [
      {
        documentId: rolloutDoc.id,
        editedById: thanhSon.id,
        version: 1,
        title: "MVP rollout note",
        summary: "Ban dau cho rollout scope",
        content:
          "## Scope\n- Dashboard\n- Projects\n- My Tasks\n\n## Risks\n- KPI flow dang tiep tuc.",
        createdAt: new Date("2026-05-28T06:00:00.000Z")
      },
      {
        documentId: rolloutDoc.id,
        editedById: minhAnh.id,
        version: 2,
        title: "MVP rollout note",
        summary: "Tong hop release scope, checklist demo va canh bao rollout.",
        content:
          "## Scope\n- Dashboard\n- Projects\n- My Tasks\n- KPI/OKR/Reviews\n\n## Risks\n- Can bo sung attachments va docs collaboration.\n\n## Action items\n- Chot onboarding flow.",
        createdAt: new Date("2026-05-30T09:30:00.000Z")
      },
      {
        documentId: doc2.id,
        editedById: ngocHa.id,
        version: 1,
        title: "Engineering handoff",
        summary: "Checklist ky thuat cho QA va pre-demo verification.",
        content:
          "## QA checklist\n- Test task status flow\n- Test KPI approval\n- Test notifications\n\n## Notes\n- Verify seed data before demo.",
        createdAt: new Date("2026-05-31T02:00:00.000Z")
      }
    ]
  });

  await prisma.userNotificationPreference.createMany({
    data: [
      {
        userId: minhAnh.id,
        inAppEnabled: true,
        emailEnabled: true,
        pushEnabled: false,
        digestEnabled: true,
        taskAssigned: true,
        taskStatusChanged: true,
        kpiAlerts: true,
        reviewReminders: true,
        weeklySummary: true,
        quietHoursStart: "22:00",
        quietHoursEnd: "07:00",
        webhookUrl: "https://hooks.slack.local/taskflow-admin"
      },
      {
        userId: ngocHa.id,
        inAppEnabled: true,
        emailEnabled: true,
        pushEnabled: true,
        digestEnabled: true,
        taskAssigned: true,
        taskStatusChanged: true,
        kpiAlerts: true,
        reviewReminders: true,
        weeklySummary: true,
        quietHoursStart: "23:00",
        quietHoursEnd: "06:30"
      },
      {
        userId: leQuan.id,
        inAppEnabled: true,
        emailEnabled: false,
        pushEnabled: true,
        digestEnabled: true,
        taskAssigned: true,
        taskStatusChanged: true,
        kpiAlerts: true,
        reviewReminders: false,
        weeklySummary: true
      },
      {
        userId: yenNhi.id,
        inAppEnabled: true,
        emailEnabled: true,
        pushEnabled: false,
        digestEnabled: true,
        taskAssigned: false,
        taskStatusChanged: false,
        kpiAlerts: true,
        reviewReminders: true,
        weeklySummary: true,
        webhookUrl: "https://hooks.teams.local/hr-ops"
      }
    ]
  });

  const automationRules = await prisma.automationRule.createManyAndReturn({
    data: [
      {
        orgId: organization.id,
        name: "Nhac viec khi task moi duoc giao",
        description: "Khi task duoc tao va co assignee, gui in-app notification cho owner.",
        triggerType: AutomationTriggerType.TASK_CREATED,
        actionType: AutomationActionType.SEND_NOTIFICATION,
        actionConfig: JSON.stringify({
          channel: "IN_APP",
          audience: "task_assignee",
          titleTemplate: "Ban vua duoc giao task moi",
          messageTemplate: "{{taskTitle}} da duoc them vao {{projectName}}."
        }),
        isActive: true,
        isSystem: true,
        runAsUserId: minhAnh.id
      },
      {
        orgId: organization.id,
        name: "Canh bao KPI duoi nguong",
        description: "Neu KPI check-in duoi 60 diem thi gui canh bao cho owner va approver.",
        triggerType: AutomationTriggerType.KPI_BELOW_THRESHOLD,
        conditionConfig: JSON.stringify({
          scoreBelow: 60
        }),
        actionType: AutomationActionType.SEND_NOTIFICATION,
        actionConfig: JSON.stringify({
          channel: "EMAIL",
          audience: "kpi_owner_and_approver",
          titleTemplate: "KPI dang duoi nguong can xu ly",
          messageTemplate: "{{kpiName}} hien co score {{score}} trong ky {{periodLabel}}."
        }),
        isActive: true,
        runAsUserId: yenNhi.id
      },
      {
        orgId: organization.id,
        name: "Cap nhat khi task doi trang thai",
        description: "Khi task doi status thi thong bao cho assignee va reporter trong workspace.",
        triggerType: AutomationTriggerType.TASK_STATUS_CHANGED,
        actionType: AutomationActionType.SEND_NOTIFICATION,
        actionConfig: JSON.stringify({
          channel: "IN_APP",
          audience: "task_assignee_and_reporter",
          titleTemplate: "Task vua thay doi trang thai",
          messageTemplate: "{{taskTitle}} da duoc cap nhat trong {{projectName}}."
        }),
        isActive: true,
        isSystem: true,
        runAsUserId: ngocHa.id
      },
      {
        orgId: organization.id,
        name: "Thong bao review cycle kickoff",
        description: "Khi cycle danh gia bat dau thi nhac tat ca reviewer va reviewee.",
        triggerType: AutomationTriggerType.REVIEW_CYCLE_STARTED,
        actionType: AutomationActionType.CALL_WEBHOOK,
        actionConfig: JSON.stringify({
          channel: "WEBHOOK",
          audience: "review_participants",
          webhookUrl: "https://hooks.zalo.local/review-cycle",
          titleTemplate: "Review cycle bat dau",
          messageTemplate: "{{cycleName}} da duoc publish va cho phep submit."
        }),
        isActive: true,
        runAsUserId: minhAnh.id
      }
    ]
  });

  const [taskAssignedRule, kpiAlertRule, taskStatusRule, reviewKickoffRule] = automationRules;

  await prisma.automationExecution.createMany({
    data: [
      {
        ruleId: taskAssignedRule.id,
        orgId: organization.id,
        status: AutomationExecutionStatus.SUCCESS,
        triggerPayload: JSON.stringify({ taskId: task2.id, trigger: "TASK_CREATED" }),
        resultSummary: "Da gui notification cho Le Quan khi task list view duoc tao.",
        createdAt: new Date("2026-05-30T08:00:00.000Z")
      },
      {
        ruleId: kpiAlertRule.id,
        orgId: organization.id,
        status: AutomationExecutionStatus.SUCCESS,
        triggerPayload: JSON.stringify({ assignmentId: assignments[1].id, score: 43 }),
        resultSummary: "Da tao canh bao KPI cho Yen Nhi va Org Admin.",
        createdAt: new Date("2026-05-28T07:30:00.000Z")
      },
      {
        ruleId: taskStatusRule.id,
        orgId: organization.id,
        status: AutomationExecutionStatus.SUCCESS,
        triggerPayload: JSON.stringify({ taskId: task3.id, status: "REVIEW" }),
        resultSummary: "Da gui cap nhat trang thai task cho owner va assignee.",
        createdAt: new Date("2026-05-30T10:00:00.000Z")
      },
      {
        ruleId: reviewKickoffRule.id,
        orgId: organization.id,
        status: AutomationExecutionStatus.SKIPPED,
        triggerPayload: JSON.stringify({ cycleId: reviewCycle.id }),
        resultSummary: "Webhook mode dang de scaffold, chua goi endpoint that.",
        createdAt: new Date("2026-09-20T01:00:00.000Z")
      }
    ]
  });

  await prisma.notification.createMany({
    data: [
      {
        orgId: organization.id,
        userId: leQuan.id,
        type: NotificationType.TASK_ASSIGNED,
        channel: NotificationChannel.IN_APP,
        status: NotificationStatus.UNREAD,
        title: "Task moi duoc giao",
        message: "Task list voi filter va priority tags vua duoc giao cho ban.",
        entityType: "task",
        entityId: task2.id,
        actionUrl: `/projects/${mvpProject.id}`
      },
      {
        orgId: organization.id,
        userId: ngocHa.id,
        type: NotificationType.TASK_STATUS_CHANGED,
        channel: NotificationChannel.IN_APP,
        status: NotificationStatus.READ,
        title: "Task vao review",
        message: "Kanban board cho project workspace da chuyen sang Review.",
        entityType: "task",
        entityId: task3.id,
        actionUrl: `/projects/${mvpProject.id}`,
        readAt: new Date("2026-05-30T10:30:00.000Z")
      },
      {
        orgId: organization.id,
        userId: yenNhi.id,
        type: NotificationType.KPI_ALERT,
        channel: NotificationChannel.EMAIL,
        status: NotificationStatus.UNREAD,
        title: "KPI rollout dang duoi nguong",
        message: "KPI check-in completion moi dat 43/100 va can manager follow-up.",
        entityType: "kpi-assignment",
        entityId: assignments[1].id,
        actionUrl: "/kpi"
      },
      {
        orgId: organization.id,
        userId: minhAnh.id,
        type: NotificationType.REVIEW_STARTED,
        channel: NotificationChannel.WEBHOOK,
        status: NotificationStatus.READ,
        title: "Review cycle da publish",
        message: "Q3 2026 Performance Review da bat dau va da sync webhook.",
        entityType: "review-cycle",
        entityId: reviewCycle.id,
        actionUrl: "/reviews",
        readAt: new Date("2026-09-20T03:00:00.000Z")
      }
    ]
  });

  if (prisma.reportExport) {
    await prisma.reportExport.createMany({
      data: [
        {
          orgId: organization.id,
          requestedById: minhAnh.id,
          type: "DASHBOARD",
          format: "JSON",
          status: "COMPLETED",
          fileName: "executive-dashboard-q3.json",
          filters: JSON.stringify({ scope: "executive" }),
          content: JSON.stringify({
            totalTasks: 4,
            activeProjects: 3,
            avgKpiScore: 64
          }),
          downloadUrl: "/api/reports/exports/sample-dashboard/download",
          completedAt: new Date("2026-05-31T09:15:00.000Z")
        },
        {
          orgId: organization.id,
          requestedById: yenNhi.id,
          type: "PERFORMANCE",
          format: "CSV",
          status: "COMPLETED",
          fileName: "performance-review-q3.csv",
          filters: JSON.stringify({ cycle: "Q3 2026" }),
          content: "revieweeName,performanceScore,bonusAmount\nLe Quan,81,2160",
          downloadUrl: "/api/reports/exports/sample-performance/download",
          completedAt: new Date("2026-05-31T09:20:00.000Z")
        }
      ]
    });
  }

  if (prisma.scheduledReport) {
    await prisma.scheduledReport.createMany({
      data: [
        {
          orgId: organization.id,
          requestedById: minhAnh.id,
          name: "Executive weekly dashboard",
          type: "DASHBOARD",
          format: "JSON",
          frequency: "WEEKLY",
          dayOfWeek: 1,
          recipientMode: "self",
          filters: JSON.stringify({ scope: "executive" }),
          isActive: true,
          lastRunAt: new Date("2026-05-30T08:00:00.000Z"),
          nextRunAt: new Date("2026-06-01T08:00:00.000Z")
        },
        {
          orgId: organization.id,
          requestedById: yenNhi.id,
          name: "Monthly performance digest",
          type: "PERFORMANCE",
          format: "CSV",
          frequency: "MONTHLY",
          dayOfMonth: 1,
          recipientMode: "department",
          filters: JSON.stringify({ cycle: "Q3 2026" }),
          isActive: true,
          lastRunAt: new Date("2026-05-31T07:15:00.000Z"),
          nextRunAt: new Date("2026-06-01T07:15:00.000Z")
        }
      ]
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
