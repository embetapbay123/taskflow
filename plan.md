# TaskFlow KPI — Kế Hoạch Hoàn Thiện Project

> **Mục tiêu document này:** Lập kế hoạch cụ thể, theo thứ tự ưu tiên để đưa project từ trạng thái MVP foundation lên một sản phẩm hoàn chỉnh theo TASKFLOW_KPI_MASTER_PLAN.md.
>
> **Ngày lập:** 2026-05-31  
> **Nhánh hiện tại:** `feature/taskflow-nextjs-mvp`

---

## 1. ĐÁNH GIÁ HIỆN TRẠNG

### Đã hoàn thiện (solid)

| Module | Trạng thái | Ghi chú |
|---|---|---|
| Database schema (Prisma) | ✅ Đầy đủ | Tất cả bảng theo plan đã có |
| Auth (login/logout, session) | ✅ Hoạt động | bcrypt, cookie session |
| Project CRUD | ✅ Hoạt động | Custom status workflow, members |
| Task CRUD | ✅ Hoạt động | Subtask, comment, time log, dependency, checklist, attachment |
| KPI system | ✅ Hoạt động | Assignment, approval, check-in, auto-score, traffic light |
| OKR system | ✅ Hoạt động | Objectives, key results, check-in, KPI link, grading |
| Performance Review | ✅ Hoạt động | Cycles, entries, submission, bonus calculation API |
| Reports | ✅ Cơ bản | Dashboard data, export CSV/JSON, scheduled reports |
| Automation rules | ✅ Cơ bản | Schema + API, toggle, run on demand |
| Notifications | ✅ Schema | In-app, multi-channel schema đủ |
| BullMQ worker | ✅ Hoạt động | Queue cấu hình, worker script |

### Còn thiếu — phân loại theo mức độ ảnh hưởng

**CRITICAL (ảnh hưởng UX cốt lõi — không có thì app trông "chưa xong"):**
- Không có chart library → KPI trend, OKR progress chỉ là số và ProgressBar
- Không có drag & drop → Kanban board không thể kéo thả
- Không có rich text editor → Task description/comment là plain textarea
- Không có real-time → Không cập nhật live khi người khác thay đổi
- Không có email sender → Queue hoạt động nhưng không gửi được mail

**IMPORTANT (tính năng quan trọng chưa build UI):**
- Gantt/Timeline view chưa có
- OKR alignment tree visualization chưa có
- KPI heatmap chưa có
- Bulk actions UI cho task chưa có
- Workload view chưa có
- Visual automation builder (If-Then) chưa có
- Org chart visualization chưa có
- Peer review (360°) UI chưa đầy đủ

**NICE-TO-HAVE (Phase 4+ theo master plan):**
- PWA / React Native
- Slack / Zalo / Teams webhook integrations
- Google OAuth SSO
- LDAP / Active Directory
- Calendar sync
- Email digest
- Recurring tasks
- Formula builder cho KPI
- Bonus simulation UI đầy đủ
- Multi-tenant thực sự (hiện tại single-org)

---

## 2. KIẾN TRÚC HIỆN TẠI

```
apps/web/
├── src/
│   ├── app/                   # Next.js App Router
│   │   ├── page.tsx           # Dashboard
│   │   ├── login/page.tsx
│   │   ├── projects/
│   │   │   ├── page.tsx
│   │   │   └── [projectId]/page.tsx
│   │   ├── my-tasks/page.tsx
│   │   ├── calendar/page.tsx
│   │   ├── kpi/page.tsx
│   │   ├── okr/page.tsx
│   │   ├── reviews/page.tsx
│   │   ├── reports/page.tsx
│   │   ├── analytics/page.tsx
│   │   ├── search/page.tsx
│   │   ├── notifications/page.tsx
│   │   ├── automations/page.tsx
│   │   ├── organization/page.tsx
│   │   ├── settings/page.tsx
│   │   ├── actions.ts         # Server Actions
│   │   └── api/               # API routes đầy đủ
│   ├── components/
│   │   ├── app-shell.tsx      # Layout + locale context
│   │   ├── topbar.tsx
│   │   ├── ui.tsx             # Design system primitives
│   │   ├── project-workspace.tsx
│   │   ├── kpi-workspace.tsx
│   │   ├── okr-workspace.tsx
│   │   ├── reviews-workspace.tsx
│   │   ├── reports-workspace.tsx
│   │   ├── automations-workspace.tsx
│   │   ├── notifications-workspace.tsx
│   │   └── organization-workspace.tsx
│   └── lib/
│       ├── auth.ts
│       ├── prisma.ts
│       ├── repository.ts      # Data access layer
│       ├── queue.ts           # BullMQ
│       ├── redis.ts
│       ├── types.ts
│       └── utils.ts           # t() i18n utility
├── prisma/
│   ├── schema.prisma
│   └── seed.mjs
└── scripts/
    └── worker.ts              # BullMQ worker
```

---

## 3. KẾ HOẠCH HOÀN THIỆN — THEO PHA

---

### SPRINT A — UI Libraries Foundation (Ưu tiên cao nhất)
> **Mục tiêu:** Cài đặt và tích hợp các thư viện UI còn thiếu. Không có các thư viện này, mọi feature UI phía sau đều bị chặn.

**A.1 — Cài thư viện**
```bash
npm install recharts @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
npm install @tiptap/react @tiptap/starter-kit @tiptap/extension-placeholder @tiptap/extension-mention
npm install nodemailer @types/nodemailer
```

**A.2 — Chart components (`src/components/charts/`)**
- `LineChart.tsx` — dùng cho KPI trend, OKR progress theo thời gian
- `BarChart.tsx` — dùng cho workload, performance comparison
- `RadarChart.tsx` — dùng cho performance review radar
- `DonutChart.tsx` — dùng cho task status breakdown, KPI traffic light tổng hợp
- `GaugeChart.tsx` — dùng cho KPI score tổng hợp (0–100)
- `HeatmapGrid.tsx` — dùng cho KPI heatmap (user × KPI matrix) — thuần CSS/SVG, không cần recharts

**A.3 — RichTextEditor component (`src/components/rich-text-editor.tsx`)**
- Wrapper Tiptap với toolbar: Bold, Italic, BulletList, OrderedList, Link, Code
- Prop `value: string` (HTML), `onChange: (html: string) => void`
- Dùng ở: Task description, Task comment, OKR objective description, Review answers

**A.4 — Kéo thả (DnD) — abstraction layer**
- `src/components/dnd/SortableList.tsx` — list sortable generic
- `src/components/dnd/KanbanColumn.tsx` — column nhận drop
- `src/components/dnd/KanbanCard.tsx` — card có thể drag

---

### SPRINT B — Task Management Hoàn Chỉnh
> **Mục tiêu:** Kanban kéo thả, Gantt view, My Tasks nâng cao, bulk actions UI.

**B.1 — Kanban Board với Drag & Drop**

File: `src/components/project-workspace.tsx` (view mode = "board")

Cần làm:
- Tích hợp `@dnd-kit` vào board view đã có
- Drop card từ cột này sang cột khác → gọi `PATCH /api/tasks/:id/status`
- Reorder trong cùng cột → gọi `PATCH /api/tasks/:id/reorder` (cần thêm API này nếu chưa có)
- Visual: drag overlay hiện card đang được kéo
- Cột mới được tạo real-time khi thêm ProjectStatus

**B.2 — Gantt / Timeline View**

Cài thêm: `npm install react-gantt-chart` hoặc dùng thuần SVG/CSS

File mới: `src/components/gantt-view.tsx`
- Hiển thị tasks theo trục thời gian (start_date → due_date)
- Color theo priority (urgent=đỏ, high=cam, normal=xanh, low=xám)
- Click vào bar → mở TaskDetailPanel
- Chỉ cần read-only trước, resize/drag bar là phase sau
- API cần: tasks phải có `startDate` + `dueDate` đủ dữ liệu (đã có trong schema)

**B.3 — Task Detail Panel nâng cao**

File: `src/components/task-detail-panel.tsx` (tách ra từ project-workspace)
- Tích hợp RichTextEditor cho description và comment
- Tab: Details / Comments / Time Log / Attachments / Dependencies / Activity
- Subtask list với indent, có thể thêm subtask inline
- Checklist với checkbox toggle (API `/api/tasks/:id/checklist/:itemId` đã có)
- Activity log: hiển thị lịch sử thay đổi (cần thêm `ActivityLog` model vào schema nếu chưa có)
- File attachment upload: input file → POST `/api/tasks/:id/attachments`

**B.4 — My Tasks nâng cao**

File: `src/app/my-tasks/page.tsx`
- Group by: Priority / Project / Due date / Status
- Filter: Overdue / Due today / Due this week / All
- Sort: Due date / Priority / Created date
- Quick status change inline
- KPI link indicator (nếu task liên kết KPI)

**B.5 — Bulk Actions UI**

Trong `project-workspace.tsx` khi ở List view:
- Checkbox chọn nhiều task
- Toolbar hiện khi có task được chọn: "Đổi status", "Assign cho", "Đổi priority", "Xóa"
- Gọi `POST /api/tasks/bulk` (đã có API)

**B.6 — Calendar View nâng cao**

File: `src/app/calendar/page.tsx`
- Grid tháng/tuần với tasks đặt vào ngày due
- Hover → tooltip tên task, assignee, status
- Click → mở TaskDetailPanel
- Color theo priority
- Không cần cài thêm library nặng — dùng CSS grid thuần

---

### SPRINT C — KPI System Hoàn Chỉnh
> **Mục tiêu:** Charts thật, heatmap, KPI cascade visualization, department summary.

**C.1 — KPI Trend Chart**

Trong `kpi-workspace.tsx`, section "Chi tiết assignment" hiện tại:
- Thay ProgressBar bằng `LineChart` recharts
- X-axis: ngày check-in, Y-axis: giá trị actual
- Đường target (horizontal reference line)
- Traffic light color theo score
- Tooltip: ngày, giá trị, ghi chú

**C.2 — KPI Heatmap**

File mới: `src/components/kpi-heatmap.tsx`
- Grid: rows = users, columns = KPI names
- Mỗi cell = score color (🟢🟡🔴)
- Hover → tooltip chi tiết
- Dữ liệu từ API mới: `GET /api/kpi/heatmap?periodId=...`
- Repository function: `getKpiHeatmap(orgId, periodId)` → join kpi_assignments + latest check-in

**C.3 — KPI Dashboard cải thiện**

`/kpi` page:
- KPI Score Gauge (GaugeChart) cho composite score cá nhân
- DonutChart: phân bố traffic light (Xanh/Vàng/Đỏ)
- BarChart: so sánh score giữa các nhân viên trong team (nếu là manager view)
- Section "KPI chờ duyệt" nổi bật hơn cho manager

**C.4 — Department KPI Summary**

Route mới: `GET /api/kpi/department/:deptId`
Component: thêm tab "Department" trong kpi-workspace
- Table: nhân viên × KPI, mỗi cell = score + traffic light
- Có thể expand row để xem trend
- Export button → CSV

**C.5 — KPI Cascade Visualization**

Component mới: `src/components/kpi-cascade-tree.tsx`
- Tree dạng accordion: Company KPI → Department KPI → Individual KPI
- Mỗi node hiển thị: tên KPI, score, traffic light, contribution %
- Dữ liệu từ `parent_kpi_id` đã có trong schema

---

### SPRINT D — OKR System Hoàn Chỉnh
> **Mục tiêu:** Alignment map visualization, OKR dashboard với charts, check-in flow tốt hơn.

**D.1 — OKR Progress Charts**

Trong `okr-workspace.tsx`:
- Mỗi Key Result: LineChart trend (check-in history)
- Objective: RadarChart các KR (5 trục = 5 key results, value = progress)
- Confidence indicator: traffic light (On Track / At Risk / Off Track)

**D.2 — OKR Alignment Map**

File mới: `src/components/okr-alignment-tree.tsx`
- Tree visualization: Company Objective → Department → Individual
- Dùng thuần CSS flexbox tree (không cần D3 cho MVP)
- Mỗi node: title, progress %, health badge, owner avatar
- Expand/collapse branches
- Click node → side panel chi tiết
- Route: `/okr/alignment` (page đã có trong plan, chưa build)

**D.3 — Weekly OKR Check-in Flow**

Cải thiện check-in form trong okr-workspace:
- Hiện giá trị check-in trước đó để so sánh
- Confidence picker: On Track / At Risk / Off Track (visual radio buttons)
- Note bắt buộc nếu chọn At Risk hoặc Off Track
- Sau check-in: hiện delta progress và toast thành công

**D.4 — OKR Grading UI**

Cuối cycle, section "Grade OKRs":
- Slider 0.0 → 1.0 cho mỗi Key Result
- Visual guide: 0.7 là "sweet spot" (Google standard)
- Auto-calculate Objective score = average của KRs
- Nút "Submit final grade" → lock KR

---

### SPRINT E — Performance Review Hoàn Chỉnh
> **Mục tiêu:** 360° peer review, review form dynamic, performance dashboard.

**E.1 — Peer Review (360°) UI**

Trong `reviews-workspace.tsx`:
- Tab riêng "Peer Reviews" — danh sách người cần review (được assign)
- Form peer review: rating + câu hỏi định tính + ẩn danh option
- Submitter không thấy kết quả của người khác
- API: `POST /api/reviews/entries` với type = "PEER" (schema đã hỗ trợ)

**E.2 — Dynamic Review Form Builder**

Thêm vào settings:
- Manager/HR có thể tạo review template với câu hỏi tùy chỉnh
- Loại câu hỏi: Rating (1-5), Text, Multiple choice, Scale
- Lưu vào `ReviewCycle.formTemplate` (thêm field JSONB vào schema)
- Form render dynamic dựa trên template khi nhân viên submit

**E.3 — Performance Dashboard (HR View)**

`/reviews` page cải thiện:
- BarChart: phân bố performance score theo phòng ban
- RadarChart: điểm trung bình per KPI category
- Table: top performers với filter department
- Export danh sách thưởng → CSV

**E.4 — Bonus Calculation UI**

File: `src/components/bonus-calculator.tsx`
- Slider điều chỉnh `bonusMultiplier` (0.5x → 2.0x) theo từng nhân viên
- Hiện before/after so sánh khi thay đổi
- "Run simulation" → gọi `POST /api/reports/bonus-simulate`
- Kết quả hiện ngay, có thể export Excel (CSV trước)
- Confirm → lock review cycle bonus

---

### SPRINT F — Notifications & Email
> **Mục tiêu:** Gửi email thật, notification center hoạt động, digest.

**F.1 — Email Sender**

File mới: `src/lib/mailer.ts`
```typescript
// Wrap nodemailer với SMTP config từ env
// EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS, EMAIL_FROM
export async function sendEmail({ to, subject, html }: EmailPayload) { ... }
```

Templates HTML (file `.ts` inline template literals):
- `src/lib/email-templates/task-assigned.ts`
- `src/lib/email-templates/task-overdue.ts`
- `src/lib/email-templates/kpi-checkin-reminder.ts`
- `src/lib/email-templates/review-started.ts`
- `src/lib/email-templates/weekly-digest.ts`

**F.2 — BullMQ Email Jobs**

Trong worker (`scripts/worker.ts`), thêm processor cho queue `email`:
```typescript
worker.on("email:task-assigned", async (job) => {
  await sendEmail(buildTaskAssignedEmail(job.data));
});
```

Trigger từ API routes hiện có:
- Khi tạo task → enqueue `email:task-assigned`
- Khi task overdue (cron job) → enqueue `email:task-overdue`
- Khi KPI xuống ngưỡng → enqueue `email:kpi-alert`

**F.3 — Notification Center UI**

`/notifications` page và `notifications-workspace.tsx`:
- List notifications với filter: Tất cả / Chưa đọc / Task / KPI / OKR / Review
- Mark as read (đơn lẻ hoặc "Mark all read")
- Click notification → navigate đến entity liên quan
- Badge count trên sidebar icon (unread count từ API)
- Notification preference settings: kênh nào, loại nào

**F.4 — Weekly Digest Cron**

Trong worker, thêm job scheduled hàng tuần (Thứ 2 sáng):
- Query tổng hợp: tasks hoàn thành, KPI status, OKR confidence
- Gửi email digest cho từng user theo preference
- Dùng BullMQ cron: `{ repeat: { pattern: "0 8 * * 1" } }`

**F.5 — Overdue Detection Cron**

Job chạy mỗi giờ:
- Query tasks có `dueDate < now()` và status không phải Done
- Tạo notification in-app + enqueue email cho assignee
- Sau 24h: notify manager
- Sau 48h: auto-escalate priority lên HIGH

---

### SPRINT G — Reports & Analytics Nâng Cao
> **Mục tiêu:** Dashboard widgets, executive report, export Excel.

**G.1 — Dashboard Nâng Cấp (Home page)**

`/` page, thay các mini-card số đơn giản bằng:
- DonutChart task status breakdown
- LineChart KPI score trend 30 ngày qua
- BarChart: workload per member (estimate hours)
- Top 3 overdue tasks list
- OKR "at risk" count với link

**G.2 — Analytics Page**

`/analytics` page — hiện chỉ là placeholder:
- Tab: Task Analytics / KPI Analytics / OKR Analytics / HR Analytics
- Task: completion rate trend, overdue rate, avg time to complete
- KPI: achievement rate per department, top/bottom performers
- OKR: health distribution, quarterly comparison
- HR: review completion %, avg performance score trend

**G.3 — Report Builder cơ bản**

Trong `reports-workspace.tsx`:
- Dropdown chọn report type (Task / KPI / OKR / HR)
- Date range picker
- Filter: Department, User, Project
- Preview table
- Export CSV / JSON (đã có API) + thêm Excel (xlsx)

Cài thêm: `npm install xlsx`

**G.4 — Executive Summary Report**

Route mới: `GET /api/reports/executive`
- Tổng hợp: Company OKR progress + Department KPI average + Task completion
- Trả về data cho một trang PDF-ready
- Print view: `/reports/executive/print` với `@media print` CSS

---

### SPRINT H — Automation Builder UI
> **Mục tiêu:** Visual If-Then builder thay vì form text thô.

**H.1 — Visual Rule Builder Component**

File mới: `src/components/automation-rule-builder.tsx`

UI dạng card-based:
```
┌─────────────────────────────────────────────────┐
│  WHEN [trigger dropdown]                        │
│       Task status changes to [Done]             │
├─────────────────────────────────────────────────┤
│  IF [condition dropdown]                        │
│     Task priority is [High or Urgent]           │
├─────────────────────────────────────────────────┤
│  THEN [action dropdown]                         │
│       Notify [User picker] via [Email + In-app] │
└─────────────────────────────────────────────────┘
```

- Trigger options: Task created/updated/completed, Due date reached, KPI below threshold, Review submitted, Scheduled (cron)
- Condition options: Priority, Assignee department, KPI score range, Field value
- Action options: Send notification, Change task status, Assign to user, Create subtask, Send webhook

**H.2 — Automation Execution History**

Trong `automations-workspace.tsx`:
- Timeline list các lần chạy gần nhất
- Status badge: SUCCESS / FAILED / SKIPPED
- Error message khi FAILED
- Link đến entity bị tác động

---

### SPRINT I — Organization & Settings
> **Mục tiêu:** Org chart, user management, RBAC UI, settings đầy đủ.

**I.1 — Org Chart Visualization**

File mới: `src/components/org-chart.tsx`
- Tree dạng collapse/expand theo Department hierarchy
- Mỗi node: avatar, tên, chức vụ, department
- Click → profile card
- Dùng CSS flexbox tree (không cần thư viện nặng)

**I.2 — User Management**

`/organization` page hoặc `/settings/users`:
- Table danh sách users: tên, email, department, role, status, last login
- Invite user: nhập email → gửi invitation email (link đặt mật khẩu)
- Edit user: đổi role, department, manager
- Deactivate user (soft delete)
- Import CSV (field: email, name, department, position)

**I.3 — RBAC UI**

`/settings/roles`:
- Matrix quyền (theo master plan Section 10.1)
- Toggle per permission per role
- Lưu vào `UserRole` table

**I.4 — Settings Page**

`/settings` page các tab:
- Profile: avatar upload, tên, email, đổi mật khẩu
- Notifications: chọn kênh (in-app / email / push) per event type
- Organization: tên org, logo, timezone, locale (vi/en)
- Integrations: placeholder cho Slack, Zalo webhook (Phase 4)
- Billing: placeholder

---

### SPRINT J — Real-time & Performance
> **Mục tiêu:** Live updates, SSE, optimistic UI, performance optimization.

**J.1 — Server-Sent Events (SSE) cho real-time**

Thay vì Socket.io (nặng), dùng Next.js native SSE:

File mới: `src/app/api/stream/route.ts`
```typescript
// GET /api/stream — SSE endpoint
// Client connect → nhận events: task:updated, kpi:checked_in, notification
```

Client hook: `src/lib/hooks/useEventStream.ts`
```typescript
// useEventStream() → subscribe SSE, dispatch events vào local state
```

Áp dụng cho:
- Task status update realtime trong project workspace
- Notification badge count update
- KPI check-in update realtime

**J.2 — Optimistic UI**

Project workspace đã làm tốt (updateLocalTask pattern). Chuẩn hóa cho:
- KPI check-in: update score ngay trước khi server confirm
- OKR progress: update progress bar ngay
- Notification mark-read: mark ngay, rollback nếu lỗi

**J.3 — Image Upload cho Avatar và Attachments**

Hiện tại attachment chỉ lưu URL text. Cần:
- Client-side: file input → convert to base64 hoặc multipart form
- API: `POST /api/upload` → lưu file vào disk hoặc cloud storage
- Local dev: lưu vào `public/uploads/`
- Production: dùng S3 hoặc Cloudflare R2

**J.4 — Phân trang và Cursor Pagination**

Các list lớn cần pagination:
- `/api/tasks` — cursor-based (đã có `order_index` field)
- `/api/notifications` — offset pagination
- `/api/kpi/assignments` — offset pagination
- Infinite scroll component: `src/components/infinite-scroll.tsx`

---

### SPRINT K — i18n & Accessibility
> **Mục tiêu:** Đa ngôn ngữ thật sự, a11y cơ bản.

**K.1 — i18n Hoàn Chỉnh**

Hiện tại chỉ có `t()` function hàm với hardcoded strings trong `utils.ts`. Cần:

Option A (nhẹ, phù hợp hiện tại): Mở rộng `utils.ts`
- Tạo `src/lib/i18n/vi.ts` và `src/lib/i18n/en.ts` (full key-value)
- `t(key, locale)` lookup từ dictionary
- Locale lưu trong cookie, toggle từ Settings

Option B (đầy đủ): Cài `next-intl`
```bash
npm install next-intl
```
- Tạo `messages/vi.json`, `messages/en.json`
- Wrap app với `NextIntlClientProvider`

**Khuyến nghị: Option A trước** vì đơn giản, sau đó migrate sang next-intl nếu cần.

**K.2 — Accessibility cơ bản**
- Tất cả button có `aria-label` khi không có text rõ ràng
- Form inputs có `htmlFor` / `aria-describedby`
- Color contrast đạt WCAG AA (kiểm tra với browser DevTools)
- Keyboard navigation trong modal/panel

---

### SPRINT L — Polish & Production Readiness
> **Mục tiêu:** Error states, loading states, empty states, deployment.

**L.1 — Error Handling**

- Error boundary component: `src/components/error-boundary.tsx`
- Tất cả API calls có try/catch → toast error message
- Form validation với error messages tiếng Việt
- 404 page: `src/app/not-found.tsx`
- 500 page: `src/app/error.tsx`

**L.2 — Loading States**

- Skeleton loader cho mỗi workspace: `src/components/skeletons/`
- Loading spinner component trong ui.tsx
- `<Suspense>` boundary ở mỗi page với fallback skeleton
- Button loading state (disable + spinner khi đang submit)

**L.3 — Empty States**

Mỗi section khi không có dữ liệu:
- Empty task list: illustration + "Tạo task đầu tiên" CTA
- Empty KPI: "Chưa có KPI assignment nào" + link setup
- Empty notification: "Bạn đã đọc hết thông báo"
- Tạo component: `src/components/empty-state.tsx`

**L.4 — Command Palette (Cmd+K)**

File mới: `src/components/command-palette.tsx`
- Mở bằng Cmd+K / Ctrl+K
- Search tasks, projects, users, KPIs
- Shortcuts: "New Task", "Go to My Tasks", "KPI Check-in"
- Dùng native `<dialog>` element + keyboard navigation

**L.5 — CI/CD Setup**

`.github/workflows/ci.yml` (đã có folder):
```yaml
- Lint: eslint + typescript typecheck
- Test: (chưa có test, thêm sau)
- Build: next build
- Deploy: Vercel / Railway (trigger on push to main)
```

**L.6 — Environment Variables Documentation**

File: `apps/web/.env.example`
```
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
SESSION_SECRET=...
EMAIL_HOST=...
EMAIL_PORT=587
EMAIL_USER=...
EMAIL_PASS=...
EMAIL_FROM="TaskFlow KPI <noreply@taskflow.vn>"
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 4. THỨ TỰ THỰC HIỆN ĐỀ XUẤT

```
Sprint A  (1-2 ngày)   — Cài thư viện, chart components, RichTextEditor, DnD abstractions
Sprint B  (3-4 ngày)   — Kanban drag-drop, Gantt, Task Detail Panel nâng cao, Bulk actions
Sprint C  (2-3 ngày)   — KPI charts, heatmap, cascade tree, department summary
Sprint D  (2-3 ngày)   — OKR alignment map, check-in flow, grading UI
Sprint E  (2-3 ngày)   — Peer review, dynamic form, bonus calculator UI
Sprint F  (2-3 ngày)   — Email sender, BullMQ email jobs, notification center, digest cron
Sprint G  (2-3 ngày)   — Dashboard nâng cấp, analytics page, report builder, Excel export
Sprint H  (2 ngày)     — Visual automation builder
Sprint I  (2-3 ngày)   — Org chart, user management, RBAC UI, settings
Sprint J  (2-3 ngày)   — SSE real-time, optimistic UI, file upload, pagination
Sprint K  (1-2 ngày)   — i18n hoàn chỉnh, accessibility
Sprint L  (2-3 ngày)   — Error/loading/empty states, command palette, CI/CD
```

**Tổng ước lượng: ~25-35 ngày phát triển** (tùy scope từng sprint)

---

## 5. DEPENDENCIES CẦN CÀI

```json
{
  "dependencies": {
    "recharts": "^2.12.7",
    "@dnd-kit/core": "^6.3.1",
    "@dnd-kit/sortable": "^8.0.0",
    "@dnd-kit/utilities": "^3.2.2",
    "@tiptap/react": "^2.11.5",
    "@tiptap/starter-kit": "^2.11.5",
    "@tiptap/extension-placeholder": "^2.11.5",
    "@tiptap/extension-mention": "^2.11.5",
    "nodemailer": "^6.9.15",
    "xlsx": "^0.18.5"
  },
  "devDependencies": {
    "@types/nodemailer": "^6.4.17"
  }
}
```

---

## 6. DATABASE SCHEMA CẦN BỔ SUNG

### 6.1 ActivityLog (chưa có trong schema)
```prisma
model ActivityLog {
  id         String   @id @default(cuid())
  entityType String   // "task", "kpi", "okr", "review"
  entityId   String
  userId     String
  action     String   // "status_changed", "assigned", "commented", "check_in"
  before     Json?
  after      Json?
  createdAt  DateTime @default(now())

  user       User     @relation(fields: [userId], references: [id])

  @@index([entityType, entityId])
  @@index([userId])
}
```

### 6.2 ReviewCycle — thêm field formTemplate
```prisma
model ReviewCycle {
  // ... existing fields
  formTemplate Json? // dynamic question template
}
```

### 6.3 UserInvitation (cho invite flow)
```prisma
model UserInvitation {
  id         String   @id @default(cuid())
  email      String
  orgId      String
  role       String   @default("EMPLOYEE")
  token      String   @unique
  expiresAt  DateTime
  acceptedAt DateTime?
  invitedBy  String
  createdAt  DateTime @default(now())
}
```

---

## 7. API ROUTES CẦN THÊM

| Method | Route | Mục đích |
|---|---|---|
| GET | `/api/kpi/heatmap` | KPI heatmap data (user × KPI matrix) |
| PATCH | `/api/tasks/:id/reorder` | Reorder task trong board (drag-drop) |
| GET | `/api/reports/executive` | Executive summary report |
| POST | `/api/upload` | File upload (avatar, attachment) |
| GET | `/api/stream` | SSE real-time stream |
| GET | `/api/org/invitations` | Danh sách invitation |
| POST | `/api/org/invite` | Gửi invitation email |
| POST | `/api/auth/accept-invitation` | Accept invitation + set password |
| GET | `/api/activity/:entityType/:entityId` | Activity log của entity |

---

## 8. CHECKLIST HOÀN THIỆN

### Phase 1 — Task Management MVP ✅ (xong) / 🔄 (đang) / ❌ (chưa)

- ✅ Task CRUD (full form)
- ✅ Subtask support
- ✅ Comments
- ✅ Time tracking API
- ✅ Dependencies API
- ✅ Attachments API
- ✅ Checklist API
- ✅ List view
- 🔄 Board view (có UI tĩnh, thiếu drag-drop)
- ❌ Gantt/Timeline view
- ✅ My Tasks view
- 🔄 Calendar view (có page, thiếu visual tasks)
- ❌ Bulk actions UI
- ❌ Rich text description/comment
- ❌ Workload view
- ✅ Custom status workflow
- ❌ Activity log

### Phase 2 — KPI System ✅ / 🔄 / ❌

- ✅ KPI categories
- ✅ KPI definitions
- ✅ KPI periods
- ✅ KPI assignment + approval workflow
- ✅ Check-in flow
- ✅ Auto-scoring + traffic light
- ❌ KPI trend chart (có số, thiếu chart)
- ❌ KPI heatmap
- ❌ Department KPI summary UI
- ❌ KPI cascade tree visualization
- ❌ KPI export CSV từ UI

### Phase 3 — OKR & Review ✅ / 🔄 / ❌

- ✅ OKR periods
- ✅ Objectives CRUD
- ✅ Key Results CRUD
- ✅ OKR check-in
- ✅ KPI ↔ KR linking (schema)
- ✅ Grading schema
- ❌ OKR alignment map visualization
- ❌ OKR progress charts
- 🔄 Grading UI (có form cơ bản, thiếu slider UX)
- 🔄 Peer review (schema ok, UI chưa đầy đủ)
- ❌ Dynamic review form
- ❌ Bonus calculator UI

### Infrastructure & Quality ✅ / 🔄 / ❌

- ✅ Prisma + PostgreSQL
- ✅ BullMQ + Redis worker
- 🔄 Email (queue có, mailer chưa)
- ❌ SSE real-time
- ❌ File upload thật
- ❌ i18n đầy đủ
- ❌ Error/loading/empty states thống nhất
- ❌ Command palette
- 🔄 CI/CD (folder có, workflow chưa đầy đủ)
- ❌ Test coverage

---

*Plan version: 1.0 — 2026-05-31*  
*Cập nhật sau mỗi sprint hoàn thành*
