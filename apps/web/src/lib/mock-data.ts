import { addDays, formatISO } from "date-fns";
import type { Project, Task, User } from "@/lib/types";

const today = new Date("2026-05-31T09:00:00");

export const users: User[] = [
  { id: "u1", name: "Minh Anh", role: "Org Admin", department: "Operations" },
  { id: "u2", name: "Thanh Sơn", role: "Product Manager", department: "Product" },
  { id: "u3", name: "Ngọc Hà", role: "Team Leader", department: "Engineering" },
  { id: "u4", name: "Lê Quân", role: "Employee", department: "Engineering" },
  { id: "u5", name: "Yến Nhi", role: "HR Manager", department: "People" }
];

export const projects: Project[] = [
  {
    id: "p1",
    name: "TaskFlow KPI MVP",
    department: "Product",
    ownerId: "u2",
    objective: "Ra mắt Phase 1 task management với dashboard, list, board và my tasks.",
    progress: 72,
    health: "On track",
    dueDate: formatISO(addDays(today, 18), { representation: "date" }),
    statuses: ["Backlog", "In Progress", "Review", "Done"]
  },
  {
    id: "p2",
    name: "KPI Rollout Q3",
    department: "People",
    ownerId: "u5",
    objective: "Chuẩn hóa KPI categories và approval flow cho toàn công ty.",
    progress: 41,
    health: "At risk",
    dueDate: formatISO(addDays(today, 39), { representation: "date" }),
    statuses: ["Backlog", "In Progress", "Review", "Done"]
  },
  {
    id: "p3",
    name: "Sales Ops Automation",
    department: "Operations",
    ownerId: "u1",
    objective: "Tự động nhắc việc SLA và tổng hợp weekly workload theo đội.",
    progress: 56,
    health: "On track",
    dueDate: formatISO(addDays(today, 24), { representation: "date" }),
    statuses: ["Backlog", "In Progress", "Review", "Done"]
  }
];

export const tasks: Task[] = [
  {
    id: "t1",
    code: "TF-101",
    title: "Thiết kế navigation shell cho web app",
    description: "Dựng sidebar, topbar và route framing cho dashboard, projects, my tasks và calendar.",
    assigneeId: "u3",
    reporterId: "u2",
    projectId: "p1",
    status: "Done",
    priority: "High",
    tags: ["Foundation", "UI"],
    startDate: formatISO(addDays(today, -12), { representation: "date" }),
    dueDate: formatISO(addDays(today, -7), { representation: "date" }),
    estimateHours: 10,
    actualHours: 9,
    progress: 100,
    dependencies: [],
    customFields: [{ key: "Module", value: "Shell" }],
    checklistDone: 6,
    checklistTotal: 6,
    recurring: false,
    checklistItems: [
      { id: "cl-1", title: "Sidebar", isDone: true },
      { id: "cl-2", title: "Topbar", isDone: true }
    ],
    subtasks: [],
    comments: [
      { id: "c1", authorId: "u2", content: "Giữ layout đủ mềm để thêm KPI module ở phase sau.", createdAt: formatISO(addDays(today, -11)) }
    ],
    attachments: [],
    timeLogs: [],
    activities: [
      { id: "a1", actorId: "u3", content: "Đã merge layout shell vào branch feature.", createdAt: formatISO(addDays(today, -8)) }
    ]
  },
  {
    id: "t2",
    code: "TF-102",
    title: "Task list với filter và priority tags",
    description: "Tạo list view cho project với filter theo status, priority, assignee và search title/code.",
    assigneeId: "u4",
    reporterId: "u2",
    projectId: "p1",
    status: "In Progress",
    priority: "Urgent",
    tags: ["MVP", "List View"],
    startDate: formatISO(addDays(today, -4), { representation: "date" }),
    dueDate: formatISO(addDays(today, 3), { representation: "date" }),
    estimateHours: 16,
    actualHours: 11,
    progress: 68,
    dependencies: ["t1"],
    customFields: [{ key: "SLA", value: "24h" }],
    checklistDone: 4,
    checklistTotal: 6,
    recurring: false,
    checklistItems: [
      { id: "cl-3", title: "Search", isDone: true },
      { id: "cl-4", title: "Filter chips", isDone: true },
      { id: "cl-5", title: "Responsive polish", isDone: false }
    ],
    subtasks: [
      { id: "t2-1", code: "TF-102A", title: "Quick filter row", status: "In Progress", progress: 60, assigneeId: "u4" }
    ],
    comments: [
      { id: "c2", authorId: "u3", content: "@Lê Quân thêm quick filters cho overdue và blocked nhé.", createdAt: formatISO(addDays(today, -2)) },
      { id: "c3", authorId: "u4", content: "Đã có search theo title và task code, đang chỉnh responsive.", createdAt: formatISO(addDays(today, -1)) }
    ],
    attachments: [],
    timeLogs: [],
    activities: [
      { id: "a2", actorId: "u4", content: "Cập nhật list row để hiển thị assignee, SLA và checklist.", createdAt: formatISO(addDays(today, -1)) }
    ]
  },
  {
    id: "t3",
    code: "TF-103",
    title: "Kanban board cho project workspace",
    description: "Hiển thị task theo status board để trưởng nhóm thấy bottleneck ngay trong ngày.",
    assigneeId: "u3",
    reporterId: "u2",
    projectId: "p1",
    status: "Review",
    priority: "High",
    tags: ["Board", "Collaboration"],
    startDate: formatISO(addDays(today, -5), { representation: "date" }),
    dueDate: formatISO(addDays(today, 1), { representation: "date" }),
    estimateHours: 12,
    actualHours: 8,
    progress: 84,
    dependencies: ["t1"],
    customFields: [{ key: "View", value: "Kanban" }],
    checklistDone: 5,
    checklistTotal: 6,
    recurring: false,
    checklistItems: [
      { id: "cl-6", title: "WIP counter", isDone: true },
      { id: "cl-7", title: "Column summary", isDone: true }
    ],
    subtasks: [],
    comments: [
      { id: "c4", authorId: "u2", content: "Board column nên show WIP count để nhìn workload.", createdAt: formatISO(addDays(today, -3)) }
    ],
    attachments: [],
    timeLogs: [],
    activities: [
      { id: "a3", actorId: "u3", content: "Đã bổ sung review column summary và done throughput.", createdAt: formatISO(addDays(today, -1)) }
    ]
  },
  {
    id: "t4",
    code: "TF-104",
    title: "My Tasks dashboard theo owner",
    description: "Tổng hợp task cá nhân, overdue, focus list và planned work cho tuần tới.",
    assigneeId: "u4",
    reporterId: "u2",
    projectId: "p1",
    status: "Backlog",
    priority: "Normal",
    tags: ["My Tasks", "Dashboard"],
    startDate: formatISO(addDays(today, 1), { representation: "date" }),
    dueDate: formatISO(addDays(today, 6), { representation: "date" }),
    estimateHours: 14,
    actualHours: 0,
    progress: 0,
    dependencies: ["t2", "t3"],
    customFields: [{ key: "Audience", value: "Individual contributors" }],
    checklistDone: 0,
    checklistTotal: 5,
    recurring: false,
    checklistItems: [
      { id: "cl-8", title: "Overdue section", isDone: false },
      { id: "cl-9", title: "Focus mode", isDone: false }
    ],
    subtasks: [],
    comments: [],
    attachments: [],
    timeLogs: [],
    activities: []
  },
  {
    id: "t5",
    code: "HR-210",
    title: "Thiết kế form giao KPI theo chu kỳ",
    description: "Form giao KPI cần có target, unit, weight và approval chain cho manager.",
    assigneeId: "u5",
    reporterId: "u1",
    projectId: "p2",
    status: "In Progress",
    priority: "High",
    tags: ["KPI", "Approval"],
    startDate: formatISO(addDays(today, -3), { representation: "date" }),
    dueDate: formatISO(addDays(today, 7), { representation: "date" }),
    estimateHours: 18,
    actualHours: 6,
    progress: 35,
    dependencies: [],
    customFields: [{ key: "Cycle", value: "Quarterly" }],
    checklistDone: 2,
    checklistTotal: 7,
    recurring: true,
    recurringPattern: "MONTHLY:1",
    checklistItems: [
      { id: "cl-10", title: "Target fields", isDone: true },
      { id: "cl-11", title: "Approval chain", isDone: true },
      { id: "cl-12", title: "Validation rules", isDone: false }
    ],
    subtasks: [],
    comments: [
      { id: "c5", authorId: "u1", content: "Ưu tiên tiếng Việt trước, tiếng Anh bọc bằng dictionary sau.", createdAt: formatISO(addDays(today, -2)) }
    ],
    attachments: [],
    timeLogs: [],
    activities: [
      { id: "a5", actorId: "u5", content: "Chốt cấu trúc form và approval states bản đầu.", createdAt: formatISO(addDays(today, -1)) }
    ]
  },
  {
    id: "t6",
    code: "OPS-311",
    title: "Automation rule nhắc SLA quá hạn",
    description: "Khi task quá hạn 1 ngày mà vẫn chưa Done, gửi nhắc việc vào digest của owner và manager.",
    assigneeId: "u1",
    reporterId: "u3",
    projectId: "p3",
    status: "Review",
    priority: "Normal",
    tags: ["Automation", "SLA"],
    startDate: formatISO(addDays(today, -7), { representation: "date" }),
    dueDate: formatISO(addDays(today, 2), { representation: "date" }),
    estimateHours: 11,
    actualHours: 7,
    progress: 73,
    dependencies: [],
    customFields: [{ key: "Channel", value: "Digest" }],
    checklistDone: 3,
    checklistTotal: 4,
    recurring: true,
    recurringPattern: "DAILY",
    checklistItems: [
      { id: "cl-13", title: "Overdue detection", isDone: true },
      { id: "cl-14", title: "Digest send", isDone: true }
    ],
    subtasks: [],
    comments: [],
    attachments: [],
    timeLogs: [],
    activities: [
      { id: "a6", actorId: "u1", content: "Đã map rule sang in-app notification digest hàng ngày.", createdAt: formatISO(addDays(today, -2)) }
    ]
  }
];

export const currentUser = users[3];
