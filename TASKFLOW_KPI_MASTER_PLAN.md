# TASKFLOW KPI — Hệ Thống Quản Trị Công Việc & KPI
## Master Build Plan — Phiên bản 1.0

> **Mục tiêu:** Xây dựng hệ thống quản trị công việc & KPI toàn diện, kết hợp sức mạnh của Asana (task hierarchy), ClickUp (customization), Monday.com (visual boards), và tích hợp khung OKR/KPI theo chuẩn doanh nghiệp Việt Nam.

---

## MỤC LỤC

1. [Tổng Quan Hệ Thống](#1-tổng-quan-hệ-thống)
2. [Phân Tích Hệ Thống Tham Khảo](#2-phân-tích-hệ-thống-tham-khảo)
3. [Kiến Trúc Tổng Thể](#3-kiến-trúc-tổng-thể)
4. [Yêu Cầu Chức Năng (Functional Requirements)](#4-yêu-cầu-chức-năng)
5. [Business Logic Chi Tiết](#5-business-logic-chi-tiết)
6. [Data Model & Database Schema](#6-data-model--database-schema)
7. [API Design (Backend)](#7-api-design-backend)
8. [UI/UX Design System](#8-uiux-design-system)
9. [Flow Hoạt Động (User Flows)](#9-flow-hoạt-động-user-flows)
10. [Phân Quyền & Bảo Mật](#10-phân-quyền--bảo-mật)
11. [Notification & Automation Engine](#11-notification--automation-engine)
12. [Báo Cáo & Dashboard](#12-báo-cáo--dashboard)
13. [Tech Stack & Infrastructure](#13-tech-stack--infrastructure)
14. [Lộ Trình Phát Triển (Roadmap)](#14-lộ-trình-phát-triển-roadmap)
15. [Non-Functional Requirements](#15-non-functional-requirements)

---

## 1. TỔNG QUAN HỆ THỐNG

### 1.1 Định nghĩa sản phẩm

**TaskFlow KPI** là nền tảng SaaS quản trị công việc và hiệu suất tích hợp, phục vụ các doanh nghiệp vừa và lớn tại Việt Nam, bao gồm:

- **Task Management**: Quản lý công việc theo phân cấp (Tổ chức → Phòng ban → Dự án → Task → Subtask)
- **KPI Management**: Thiết lập, theo dõi, và đánh giá chỉ số KPI theo chu kỳ
- **OKR Framework**: Mục tiêu chiến lược và kết quả then chốt (Objectives & Key Results)
- **Performance Review**: Đánh giá hiệu suất nhân viên định kỳ
- **Analytics & Reporting**: Báo cáo thời gian thực, dashboard tùy biến

### 1.2 Đối tượng người dùng

| Vai trò | Mô tả | Quyền hạn chính |
|---|---|---|
| Super Admin | Quản trị toàn hệ thống | Toàn quyền |
| Org Admin | Quản trị tổ chức | Quản lý users, cấu hình |
| Director / C-Level | Lãnh đạo cấp cao | Xem báo cáo tổng, phê duyệt OKR |
| Department Manager | Trưởng phòng/ban | Quản lý team, phê duyệt KPI |
| Team Leader | Trưởng nhóm | Phân công task, track KPI nhóm |
| Employee | Nhân viên | Thực hiện task, cập nhật tiến độ |
| HR Manager | Nhân sự | Quản lý đánh giá, lương thưởng |

### 1.3 Nguyên tắc thiết kế cốt lõi

- **Alignment First**: Mọi task đều liên kết được với KPI → OKR → Mục tiêu tổ chức
- **Transparency**: Minh bạch về tiến độ, hiệu suất cho tất cả cấp độ
- **Accountability**: Mỗi task/KPI đều có owner rõ ràng, không bị bỏ sót
- **Automation**: Tự động hóa tối đa các quy trình lặp lại
- **Mobile-first**: Hỗ trợ đầy đủ trên mobile (PWA + Native app)

---

## 2. PHÂN TÍCH HỆ THỐNG THAM KHẢO

### 2.1 Benchmark từ các hệ thống hàng đầu

#### Asana — Học gì?
- ✅ Hierarchy rõ ràng: Team → Project → Section → Task → Subtask
- ✅ Timeline view (Gantt) cực mạnh cho planning
- ✅ "My Tasks" view — danh sách công việc cá nhân theo priority
- ✅ Goals module kết nối task với mục tiêu
- ❌ Thiếu native KPI tracking
- ❌ Rigid — khó customize workflow

#### ClickUp — Học gì?
- ✅ Hierarchy linh hoạt: Workspace → Space → Folder → List → Task
- ✅ Custom Fields — tùy biến trường dữ liệu cho mọi loại task
- ✅ Nhiều Views: List, Board, Gantt, Calendar, Table, Mind Map
- ✅ Automation builder mạnh mẽ
- ✅ Time tracking tích hợp
- ❌ Phức tạp, learning curve cao

#### Monday.com — Học gì?
- ✅ Visual Board cực trực quan
- ✅ Dashboard tùy biến với widget kéo thả
- ✅ Automation recipes dễ dùng
- ✅ Workdoc — tài liệu cộng tác ngay trong task
- ❌ Giá cao ở enterprise

#### Lattice / 15Five — Học gì? (Performance Management)
- ✅ OKR cascade từ Company → Team → Individual
- ✅ 1-on-1 meeting templates
- ✅ Pulse survey đo engagement
- ✅ Review cycle automation
- ✅ Compensation management link với performance

#### Jira — Học gì?
- ✅ Sprint management (Scrum/Kanban)
- ✅ Issue linking (blocked by, relates to, duplicates)
- ✅ Workflow automation với conditions
- ✅ Epics → Stories → Tasks hierarchy
- ❌ Quá phức tạp cho non-tech teams

### 2.2 Gap Analysis — Điểm khác biệt của hệ thống mới

| Feature | Asana | ClickUp | Monday | TaskFlow KPI |
|---|---|---|---|---|
| Task Management | ✅ | ✅ | ✅ | ✅ |
| KPI Framework | ❌ | ⚠️ | ⚠️ | ✅ Native |
| OKR Integration | ⚠️ | ⚠️ | ❌ | ✅ Full |
| Tiếng Việt | ❌ | ❌ | ⚠️ | ✅ 100% |
| Bonus Calculation | ❌ | ❌ | ❌ | ✅ |
| HR Review Cycle | ❌ | ❌ | ❌ | ✅ |
| Org Chart Aware | ⚠️ | ⚠️ | ⚠️ | ✅ |
| Custom Formula KPI | ❌ | ❌ | ⚠️ | ✅ |

---

## 3. KIẾN TRÚC TỔNG THỂ

### 3.1 System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    CLIENT LAYER                          │
│  Web App (React)  │  Mobile (React Native)  │  PWA     │
└──────────┬─────────────────────┬────────────────────────┘
           │                     │
           ▼                     ▼
┌─────────────────────────────────────────────────────────┐
│                    API GATEWAY                           │
│         (Kong / AWS API Gateway / Nginx)                 │
│    Rate Limiting │ Auth │ SSL Termination │ Routing      │
└──────────┬────────────────┬────────────────────────────┘
           │                │
    ┌──────▼──────┐   ┌─────▼──────────────────────────┐
    │  Auth       │   │     BACKEND SERVICES            │
    │  Service    │   │                                 │
    │  (JWT/OAuth)│   │  ┌─────────────────────────┐   │
    └─────────────┘   │  │  Task Service           │   │
                      │  │  KPI Service            │   │
                      │  │  OKR Service            │   │
                      │  │  User/Org Service       │   │
                      │  │  Notification Service   │   │
                      │  │  Report Service         │   │
                      │  │  Automation Engine      │   │
                      │  └─────────────────────────┘   │
                      └────────────────────────────────┘
                                    │
           ┌────────────────────────┼───────────────┐
           ▼                        ▼               ▼
    ┌─────────────┐         ┌──────────────┐  ┌──────────┐
    │  PostgreSQL │         │    Redis     │  │  S3/MinIO│
    │  (Primary)  │         │  (Cache +    │  │  (Files) │
    │             │         │   Queue)     │  │          │
    └─────────────┘         └──────────────┘  └──────────┘
           │
    ┌──────▼──────┐
    │ Elasticsearch│
    │  (Search +  │
    │   Logs)     │
    └─────────────┘
```

### 3.2 Microservices Breakdown

| Service | Trách nhiệm | Tech |
|---|---|---|
| `auth-service` | Authentication, authorization, JWT | Node.js + Fastify |
| `task-service` | CRUD task, workflow, comments | Node.js + Fastify |
| `kpi-service` | KPI config, tracking, scoring | Node.js + Fastify |
| `okr-service` | OKR management, alignment | Node.js + Fastify |
| `user-service` | Users, org, departments, roles | Node.js + Fastify |
| `notification-service` | Email, push, in-app notifications | Node.js + Bull |
| `report-service` | Aggregation, export, analytics | Python + Pandas |
| `automation-service` | Trigger-action engine | Node.js + BullMQ |
| `search-service` | Full-text search across all entities | Elasticsearch |
| `file-service` | Upload, manage attachments | Node.js + S3 |

### 3.3 Hierarchy Model tổng thể

```
Organization
  └── Department (Phòng ban)
        └── Team (Nhóm)
              └── Project (Dự án)
                    ├── Epic / Sprint (tùy cấu hình)
                    │     └── Task
                    │           ├── Subtask
                    │           └── Checklist Items
                    └── Milestone

Organization
  └── Strategic Objective (Mục tiêu chiến lược — Năm)
        └── OKR — Objective
              └── Key Result
                    └── KPI (Chỉ số đo lường)
                          └── Task (Hành động thực hiện)
```

---

## 4. YÊU CẦU CHỨC NĂNG

### 4.1 MODULE 1: QUẢN LÝ TỔ CHỨC

#### 4.1.1 Quản lý tổ chức & phòng ban
- [ ] Tạo/sửa/xóa tổ chức (multi-tenant)
- [ ] Cây phòng ban (hierarchical departments)
- [ ] Org chart visualization kéo thả
- [ ] Import nhân viên từ file Excel/CSV
- [ ] Tích hợp LDAP/Active Directory (tùy chọn)
- [ ] Chức vụ & level nhân viên (Junior, Senior, Manager...)
- [ ] Quản lý hợp đồng lao động (loại, thời hạn)

#### 4.1.2 Quản lý nhân sự
- [ ] Profile nhân viên đầy đủ (ảnh, thông tin cá nhân, kỹ năng)
- [ ] Lịch sử vị trí công tác (job history)
- [ ] Quản lý manager trực tiếp (reporting line)
- [ ] Thống kê workload theo nhân viên
- [ ] Bảng chấm công tích hợp (tùy chọn)

### 4.2 MODULE 2: QUẢN LÝ CÔNG VIỆC (TASK MANAGEMENT)

#### 4.2.1 Task Core
- [ ] Tạo task với đầy đủ thông tin:
  - Title, Description (rich text editor)
  - Assignee (1 hoặc nhiều người)
  - Reporter / Creator
  - Due date + Start date
  - Priority (Urgent, High, Normal, Low)
  - Status (tùy biến per project)
  - Tags / Labels
  - Custom fields (text, number, date, dropdown, user, formula)
  - Estimate (giờ/ngày)
  - Actual time (time tracking)
  - Attachments (file, image, link)
  - Dependencies (blocked by, blocking)
  - Watchers (người theo dõi)
  - Story Points (nếu dùng Scrum)

- [ ] Subtask (tối đa 3 cấp)
- [ ] Checklist trong task
- [ ] Task template (tạo task từ mẫu)
- [ ] Recurring task (task lặp lại: daily, weekly, monthly, custom)
- [ ] Task clone (nhân bản)
- [ ] Bulk actions (gán nhiều task cùng lúc, đổi status...)
- [ ] Convert task → subtask và ngược lại
- [ ] Mention (@user) trong comment/description

#### 4.2.2 Views (Giao diện xem task)
- [ ] **List View**: Danh sách, sort/filter mọi field
- [ ] **Board View (Kanban)**: Kéo thả giữa các cột status
- [ ] **Gantt / Timeline View**: Lịch trình, dependencies visualization
- [ ] **Calendar View**: Task theo ngày/tuần/tháng
- [ ] **Table View**: Như spreadsheet, edit inline
- [ ] **My Tasks**: Tất cả task của tôi trên mọi project
- [ ] **Workload View**: Xem phân bổ công việc của team

#### 4.2.3 Project Management
- [ ] Tạo project (private, public, internal)
- [ ] Project template
- [ ] Project phases / milestones
- [ ] Sprint management (Scrum mode)
- [ ] Project budget tracking (tùy chọn)
- [ ] Project portfolio view
- [ ] Project health indicator (RAG status: Red/Amber/Green)
- [ ] Archived projects

#### 4.2.4 Time Tracking
- [ ] Start/stop timer trong task
- [ ] Manual time entry
- [ ] Timesheet báo cáo theo tuần
- [ ] Billable vs non-billable hours
- [ ] Export timesheet

### 4.3 MODULE 3: QUẢN LÝ KPI

#### 4.3.1 Thiết lập KPI
- [ ] Danh mục KPI (Library)
- [ ] Tạo KPI với:
  - Tên, mô tả, đơn vị đo (%, số, VNĐ, ngày...)
  - Phương thức đo (thủ công, tự động từ task, tích hợp API)
  - Công thức tính (formula editor)
  - Trọng số (weight %)
  - Ngưỡng đánh giá (thresholds: target, min, max)
  - Tần suất cập nhật (daily, weekly, monthly, quarterly)
  - Owner (người chịu trách nhiệm)
  - Nguồn dữ liệu (data source)
  - Chiều đo (higher is better / lower is better)
  - Kỳ đánh giá (Q1/Q2/Q3/Q4 hoặc custom)

#### 4.3.2 Phân tầng KPI (KPI Cascade)
- [ ] Company KPI → Department KPI → Team KPI → Individual KPI
- [ ] Alignment indicator (KPI cá nhân đóng góp % vào KPI phòng ban)
- [ ] KPI tree visualization
- [ ] Auto-roll-up: KPI team = tổng hợp KPI cá nhân

#### 4.3.3 Theo dõi KPI
- [ ] Dashboard KPI cá nhân
- [ ] Check-in định kỳ (cập nhật giá trị thực tế)
- [ ] Comment/note khi check-in
- [ ] Traffic light indicator (🔴🟡🟢)
- [ ] Trend chart (biểu đồ xu hướng)
- [ ] So sánh vs kỳ trước
- [ ] Alert khi KPI dưới ngưỡng

#### 4.3.4 Đánh giá KPI
- [ ] Scoring tự động theo thang điểm (0-100, 0-5, A/B/C/D)
- [ ] Công thức scoring tùy chỉnh
- [ ] Đánh giá cuối kỳ (final review)
- [ ] Phê duyệt kết quả KPI (manager → director)
- [ ] Lịch sử KPI theo thời gian

### 4.4 MODULE 4: QUẢN LÝ OKR

#### 4.4.1 Cấu trúc OKR
- [ ] Objective: Mục tiêu định tính, truyền cảm hứng
- [ ] Key Results: 3-5 kết quả then chốt, đo lường được
- [ ] Initiative/Task: Hành động cụ thể để đạt KR
- [ ] OKR Period: Quarterly (Q1-Q4) hoặc Annual

#### 4.4.2 OKR Alignment
- [ ] Company OKR → Department OKR → Individual OKR
- [ ] Parent-child OKR linking
- [ ] Cross-department OKR (collaborative)
- [ ] OKR alignment map (visual)

#### 4.4.3 OKR Tracking
- [ ] Progress tự động từ KPI và Tasks
- [ ] Weekly check-in (confidence level, % progress, notes)
- [ ] Grading cuối cycle (0.0 - 1.0 scale theo Google)
- [ ] OKR health score

### 4.5 MODULE 5: ĐÁNH GIÁ HIỆU SUẤT (PERFORMANCE REVIEW)

#### 4.5.1 Review Cycle
- [ ] Cấu hình chu kỳ đánh giá (quarterly, semi-annual, annual)
- [ ] Multiple review types:
  - Self Assessment (tự đánh giá)
  - Manager Review (quản lý đánh giá)
  - Peer Review (đồng nghiệp đánh giá)
  - 360° Review (toàn diện)
  - Upward Review (nhân viên đánh giá manager)
- [ ] Review template với câu hỏi tùy chỉnh
- [ ] Rating scale tùy chỉnh (1-5, A-E, Outstanding/Good/...)
- [ ] Competency framework (khung năng lực)

#### 4.5.2 Tính lương thưởng (Bonus Calculation)
- [ ] Cấu hình công thức tính thưởng (formula builder)
- [ ] Input: KPI score, OKR grade, peer review score, attendance...
- [ ] Bonus pool allocation theo phòng ban
- [ ] Simulation tool (xem trước kết quả trước khi xác nhận)
- [ ] Export kết quả thưởng ra Excel
- [ ] Lịch sử thưởng theo kỳ

### 4.6 MODULE 6: CỘNG TÁC & TRUYỀN THÔNG

#### 4.6.1 Comments & Activity
- [ ] Comment trong task với rich text
- [ ] @mention người dùng, #task, @project
- [ ] Emoji reactions
- [ ] Thread replies
- [ ] Activity log đầy đủ (ai làm gì, khi nào)

#### 4.6.2 Meetings & 1-on-1
- [ ] Lên lịch meeting 1-on-1 định kỳ
- [ ] Meeting agenda template
- [ ] Action items từ meeting → task tự động
- [ ] Meeting notes lưu trữ

#### 4.6.3 Documents
- [ ] Wiki / Document editor (cộng tác real-time)
- [ ] Đính kèm doc vào project/task
- [ ] Version history

### 4.7 MODULE 7: THÔNG BÁO & AUTOMATION

#### 4.7.1 Notifications
- [ ] In-app notification
- [ ] Email notification (digest hoặc real-time)
- [ ] Push notification (mobile)
- [ ] Slack/Teams/Zalo webhook integration
- [ ] Tùy chỉnh notification preference per user

#### 4.7.2 Automation Engine
- [ ] Visual automation builder (If-Then rules)
- [ ] Triggers: Task created/updated/completed, date reached, KPI below threshold...
- [ ] Actions: Assign user, change status, send notification, create task, update field...
- [ ] Schedule automation (cron-based)
- [ ] Automation history log

### 4.8 MODULE 8: BÁO CÁO & ANALYTICS

- [ ] Dashboard cá nhân (my performance)
- [ ] Dashboard phòng ban
- [ ] Dashboard tổng hợp (C-level view)
- [ ] Report builder (drag & drop)
- [ ] Built-in reports:
  - Tổng quan tiến độ task
  - Hiệu suất nhân viên
  - KPI heatmap
  - OKR progress
  - Workload distribution
  - Time spent analysis
  - Overdue tasks report
- [ ] Export: Excel, PDF, CSV
- [ ] Scheduled report (tự gửi email định kỳ)
- [ ] Data export API

---

## 5. BUSINESS LOGIC CHI TIẾT

### 5.1 KPI Scoring Logic

```
Công thức tính điểm KPI cơ bản:

Nếu "Higher is better" (VD: Doanh thu, số lượng khách hàng):
  score = (actual / target) × 100

Nếu "Lower is better" (VD: Tỉ lệ lỗi, chi phí):
  score = (target / actual) × 100 (capped at 100 nếu actual < target)

Phân loại kết quả:
  - Vượt mục tiêu  (> 110%): 🟢 Excellent  — điểm 5/5
  - Đạt mục tiêu   (90-110%): 🟢 Good       — điểm 4/5
  - Gần đạt        (70-89%):  🟡 Fair       — điểm 3/5
  - Chưa đạt       (50-69%):  🟠 Poor       — điểm 2/5
  - Thấp hơn nhiều (< 50%):   🔴 Critical   — điểm 1/5

Ngưỡng này HOÀN TOÀN tùy chỉnh per KPI.
```

#### KPI Composite Score (điểm tổng hợp)
```
Mỗi nhân viên có N KPIs, mỗi KPI có weight Wi:
  ΣWi = 100%

Composite KPI Score = Σ(score_i × weight_i)

Ví dụ:
  KPI 1: Doanh thu — weight 40% — score 90 → đóng góp 36
  KPI 2: Khách hàng mới — weight 30% — score 110 → đóng góp 33
  KPI 3: Tỉ lệ hài lòng — weight 20% — score 85 → đóng góp 17
  KPI 4: Đúng hạn task — weight 10% — score 95 → đóng góp 9.5
  → Composite Score = 95.5 / 100
```

### 5.2 Task Status Workflow

```
Mỗi project có thể tùy chỉnh status workflow riêng.
Default workflow:

  [TODO] ──────→ [IN PROGRESS] ──────→ [IN REVIEW] ──────→ [DONE]
    │                  │                                        │
    │            [ON HOLD / BLOCKED]                      [ARCHIVED]
    │                  │
    └──────────────────┘
    
Cấu hình per status:
  - Màu sắc
  - Icon
  - Có cho phép assign không
  - Có trigger notification không
  - Có tính vào % complete không
  - Done status (kết thúc workflow)
  - Auto-set completion date khi vào Done
  
Transition rules:
  - Ai có thể chuyển status này → status kia
  - Điều kiện để chuyển (VD: phải có reviewer mới vào IN REVIEW)
  - Required field khi chuyển status (VD: phải điền actual hours khi Done)
```

### 5.3 Task Priority & SLA Logic

```
Priority levels:
  🔴 URGENT  — Deadline trong 24h, trigger immediate notification
  🟠 HIGH    — Deadline trong 3 ngày
  🟡 NORMAL  — Deadline trong 1 tuần
  🔵 LOW     — Không có deadline cụ thể

Overdue Detection:
  - Chạy cronjob mỗi giờ
  - Task quá deadline → status "OVERDUE", notify assignee + manager
  - Escalation: quá 2 ngày → notify department head
  
SLA Tracking (tùy chọn):
  - Define SLA per task type hoặc project
  - Track response time, resolution time
  - SLA breach → alert và ghi nhận
```

### 5.4 OKR Grading Logic (theo Google standard)

```
Key Result Progress:
  - 0.0 → 0.3 : Chưa bắt đầu / Thất bại
  - 0.3 → 0.5 : Đang tiến hành nhưng gặp khó khăn
  - 0.5 → 0.7 : Tiến triển tốt
  - 0.7 → 1.0 : Đạt mục tiêu (0.7 là "sweet spot" theo Google)
  - > 1.0      : Vượt mục tiêu (không phổ biến, là dấu hiệu target thấp)

Objective Score = Trung bình của tất cả Key Results

Weekly Check-in yêu cầu:
  - % progress (số)
  - Confidence (On Track / At Risk / Off Track)
  - Comment (bắt buộc nếu At Risk hoặc Off Track)
```

### 5.5 Permission & Visibility Logic

```
Visibility Matrix:

Entity          │ Public │ Internal │ Team Only │ Private
────────────────┼────────┼──────────┼───────────┼─────────
Organization    │ Ai cũng xem được (nếu được share)
Department KPI  │ Mọi người trong org
Team KPI        │ Mọi người trong team + manager
Individual KPI  │ Bản thân + manager trực tiếp + HR
Task (project)  │ Mọi member của project
Task (private)  │ Chỉ assignee + reporter

Manager luôn xem được KPI/Task của direct reports.
Director xem được tất cả trong department.
```

### 5.6 Notification Rules

```
Event                       │ Notify Whom              │ Channel
────────────────────────────┼──────────────────────────┼──────────
Task assigned to you        │ Assignee                 │ Email + Push
Task due tomorrow           │ Assignee                 │ Push
Task overdue                │ Assignee + Manager       │ Email + Push
Task completed              │ Reporter + Watchers      │ In-app
Comment mentioning you      │ Mentioned users          │ Push + Email
KPI below threshold         │ Owner + Manager          │ Email + In-app
KPI check-in due            │ KPI Owner                │ Push
Review cycle started        │ All reviewees            │ Email
OKR check-in reminder       │ OKR Owners               │ Push (weekly)
Approval needed             │ Approver                 │ Email + Push
```

### 5.7 Bonus Calculation Engine

```
Công thức mẫu (100% tùy chỉnh):

Input variables:
  - kpi_score: Điểm KPI tổng hợp (0-100)
  - okr_grade: Điểm OKR (0-100)
  - review_score: Điểm đánh giá 360° (0-100)
  - attendance_rate: Tỉ lệ chuyên cần (0-100%)
  - seniority_factor: Hệ số thâm niên (0.8 - 1.5)
  - base_salary: Lương cơ bản

Formula mẫu:
  performance_score = (kpi_score × 0.5) 
                    + (okr_grade × 0.3) 
                    + (review_score × 0.2)

  bonus_multiplier = 
    if performance_score >= 90: 1.5
    if performance_score >= 75: 1.2
    if performance_score >= 60: 1.0
    if performance_score >= 45: 0.7
    else: 0.0

  bonus = base_salary × bonus_multiplier × seniority_factor
        × attendance_rate
```

---

## 6. DATA MODEL & DATABASE SCHEMA

### 6.1 Core Entities (PostgreSQL)

```sql
-- ============================================
-- ORGANIZATION & USER MANAGEMENT
-- ============================================

CREATE TABLE organizations (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(255) NOT NULL,
  slug        VARCHAR(100) UNIQUE NOT NULL,  -- subdomain
  logo_url    TEXT,
  timezone    VARCHAR(50) DEFAULT 'Asia/Ho_Chi_Minh',
  locale      VARCHAR(10) DEFAULT 'vi',
  plan        VARCHAR(50) DEFAULT 'free',   -- free, pro, enterprise
  settings    JSONB DEFAULT '{}',
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW(),
  deleted_at  TIMESTAMPTZ
);

CREATE TABLE departments (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id        UUID REFERENCES organizations(id),
  parent_id     UUID REFERENCES departments(id),  -- for hierarchy
  name          VARCHAR(255) NOT NULL,
  code          VARCHAR(50),
  description   TEXT,
  head_user_id  UUID,  -- FK to users
  order_index   INT DEFAULT 0,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id          UUID REFERENCES organizations(id),
  department_id   UUID REFERENCES departments(id),
  email           VARCHAR(255) UNIQUE NOT NULL,
  password_hash   TEXT,
  full_name       VARCHAR(255) NOT NULL,
  display_name    VARCHAR(100),
  avatar_url      TEXT,
  phone           VARCHAR(20),
  employee_code   VARCHAR(50),
  position        VARCHAR(100),    -- Chức vụ
  level           VARCHAR(50),     -- Junior/Senior/Lead/Manager
  manager_id      UUID REFERENCES users(id),
  hire_date       DATE,
  base_salary     DECIMAL(15,2),
  status          VARCHAR(20) DEFAULT 'active',  -- active, inactive, suspended
  last_login_at   TIMESTAMPTZ,
  settings        JSONB DEFAULT '{}',  -- notification prefs, etc.
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE user_roles (
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id   UUID REFERENCES users(id),
  role      VARCHAR(50) NOT NULL,  -- super_admin, org_admin, director, manager, leader, employee, hr
  scope     VARCHAR(20),           -- org, department, team, project
  scope_id  UUID,                  -- ID của scope tương ứng
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- PROJECT & TASK MANAGEMENT
-- ============================================

CREATE TABLE projects (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id          UUID REFERENCES organizations(id),
  department_id   UUID REFERENCES departments(id),
  name            VARCHAR(255) NOT NULL,
  description     TEXT,
  color           VARCHAR(7),         -- hex color
  icon            VARCHAR(50),
  owner_id        UUID REFERENCES users(id),
  status          VARCHAR(20) DEFAULT 'active',
  visibility      VARCHAR(20) DEFAULT 'internal', -- public, internal, private
  start_date      DATE,
  end_date        DATE,
  budget          DECIMAL(15,2),
  workflow_mode   VARCHAR(20) DEFAULT 'scrum',   -- scrum, kanban, waterfall
  settings        JSONB DEFAULT '{}',
  archived_at     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE project_members (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id  UUID REFERENCES projects(id),
  user_id     UUID REFERENCES users(id),
  role        VARCHAR(30) DEFAULT 'member',  -- owner, admin, member, viewer
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(project_id, user_id)
);

CREATE TABLE task_statuses (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id  UUID REFERENCES projects(id),
  name        VARCHAR(100) NOT NULL,
  color       VARCHAR(7),
  icon        VARCHAR(50),
  category    VARCHAR(20),   -- todo, in_progress, review, done
  order_index INT DEFAULT 0,
  is_default  BOOLEAN DEFAULT FALSE,
  is_done     BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE tasks (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id          UUID REFERENCES organizations(id),
  project_id      UUID REFERENCES projects(id),
  parent_task_id  UUID REFERENCES tasks(id),  -- for subtasks
  status_id       UUID REFERENCES task_statuses(id),
  title           VARCHAR(500) NOT NULL,
  description     TEXT,  -- rich text (HTML/Markdown)
  priority        VARCHAR(20) DEFAULT 'normal',  -- urgent, high, normal, low
  assignee_id     UUID REFERENCES users(id),
  reporter_id     UUID REFERENCES users(id) NOT NULL,
  start_date      DATE,
  due_date        DATE,
  completed_at    TIMESTAMPTZ,
  estimate_hours  DECIMAL(8,2),
  actual_hours    DECIMAL(8,2),
  story_points    INT,
  order_index     DECIMAL(20,10),  -- for drag & drop ordering (LexoRank)
  kpi_id          UUID,            -- FK to kpis (optional link)
  okr_key_result_id UUID,          -- FK to key_results (optional link)
  tags            TEXT[],
  custom_fields   JSONB DEFAULT '{}',
  is_archived     BOOLEAN DEFAULT FALSE,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  deleted_at      TIMESTAMPTZ
);

CREATE INDEX idx_tasks_project ON tasks(project_id);
CREATE INDEX idx_tasks_assignee ON tasks(assignee_id);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
CREATE INDEX idx_tasks_status ON tasks(status_id);

CREATE TABLE task_dependencies (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id             UUID REFERENCES tasks(id),
  depends_on_task_id  UUID REFERENCES tasks(id),
  type                VARCHAR(20) DEFAULT 'blocked_by',  -- blocked_by, relates_to, duplicates
  created_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE task_watchers (
  task_id   UUID REFERENCES tasks(id),
  user_id   UUID REFERENCES users(id),
  PRIMARY KEY (task_id, user_id)
);

CREATE TABLE task_comments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id     UUID REFERENCES tasks(id),
  user_id     UUID REFERENCES users(id),
  parent_id   UUID REFERENCES task_comments(id),
  content     TEXT NOT NULL,  -- rich text
  is_edited   BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW(),
  deleted_at  TIMESTAMPTZ
);

CREATE TABLE time_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id     UUID REFERENCES tasks(id),
  user_id     UUID REFERENCES users(id),
  hours       DECIMAL(8,2) NOT NULL,
  description TEXT,
  logged_date DATE NOT NULL,
  is_billable BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- KPI MANAGEMENT
-- ============================================

CREATE TABLE kpi_categories (
  id      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id  UUID REFERENCES organizations(id),
  name    VARCHAR(100) NOT NULL,
  color   VARCHAR(7)
);

CREATE TABLE kpis (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id          UUID REFERENCES organizations(id),
  category_id     UUID REFERENCES kpi_categories(id),
  name            VARCHAR(255) NOT NULL,
  description     TEXT,
  unit            VARCHAR(50),     -- %, VNĐ, số, ngày, ...
  unit_symbol     VARCHAR(10),
  direction       VARCHAR(10) DEFAULT 'higher', -- higher, lower
  calculation_type VARCHAR(30) DEFAULT 'manual', -- manual, formula, api, task_count
  formula         TEXT,            -- JS expression for auto-calculation
  data_source_config JSONB,        -- cấu hình nguồn dữ liệu tự động
  update_frequency VARCHAR(20) DEFAULT 'monthly', -- daily, weekly, monthly, quarterly
  owner_id        UUID REFERENCES users(id),
  department_id   UUID REFERENCES departments(id),
  parent_kpi_id   UUID REFERENCES kpis(id),  -- KPI phòng ban tổng hợp từ KPI cá nhân
  weight          DECIMAL(5,2),    -- % weight trong tổng hợp
  is_template     BOOLEAN DEFAULT FALSE,
  is_active       BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE kpi_assignments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kpi_id      UUID REFERENCES kpis(id),
  user_id     UUID REFERENCES users(id),
  period_id   UUID,                -- FK to kpi_periods
  target      DECIMAL(20,4),
  min_target  DECIMAL(20,4),       -- threshold minimum acceptable
  max_target  DECIMAL(20,4),       -- stretch target
  weight      DECIMAL(5,2),        -- weight của KPI này trong tổng hợp của user
  notes       TEXT,
  approved_by UUID REFERENCES users(id),
  approved_at TIMESTAMPTZ,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE kpi_periods (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      UUID REFERENCES organizations(id),
  name        VARCHAR(100),    -- Q1 2025, H1 2025, 2025...
  type        VARCHAR(20),     -- monthly, quarterly, semi_annual, annual
  start_date  DATE NOT NULL,
  end_date    DATE NOT NULL,
  is_locked   BOOLEAN DEFAULT FALSE,  -- khóa sau khi review xong
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE kpi_check_ins (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id   UUID REFERENCES kpi_assignments(id),
  checked_by      UUID REFERENCES users(id),
  actual_value    DECIMAL(20,4) NOT NULL,
  score           DECIMAL(8,4),   -- auto-calculated
  check_in_date   DATE NOT NULL,
  notes           TEXT,
  attachments     JSONB DEFAULT '[]',
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- OKR MANAGEMENT  
-- ============================================

CREATE TABLE okr_periods (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      UUID REFERENCES organizations(id),
  name        VARCHAR(100),    -- Q1 2025, Annual 2025
  type        VARCHAR(20),     -- quarterly, annual
  start_date  DATE,
  end_date    DATE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE objectives (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      UUID REFERENCES organizations(id),
  period_id   UUID REFERENCES okr_periods(id),
  parent_id   UUID REFERENCES objectives(id),  -- cascade alignment
  owner_id    UUID REFERENCES users(id),
  department_id UUID REFERENCES departments(id),
  title       TEXT NOT NULL,
  description TEXT,
  level       VARCHAR(20) DEFAULT 'team',  -- company, department, team, individual
  status      VARCHAR(20) DEFAULT 'on_track',  -- on_track, at_risk, off_track, done
  progress    DECIMAL(5,2) DEFAULT 0,      -- 0-100, auto-calculated from KRs
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE key_results (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  objective_id    UUID REFERENCES objectives(id),
  owner_id        UUID REFERENCES users(id),
  title           TEXT NOT NULL,
  description     TEXT,
  metric_type     VARCHAR(20) DEFAULT 'number',  -- number, percent, boolean, currency
  start_value     DECIMAL(20,4) DEFAULT 0,
  target_value    DECIMAL(20,4) NOT NULL,
  current_value   DECIMAL(20,4) DEFAULT 0,
  progress        DECIMAL(5,2) DEFAULT 0,   -- 0.0 - 1.0
  unit            VARCHAR(50),
  confidence      VARCHAR(20) DEFAULT 'on_track',  -- on_track, at_risk, off_track
  kpi_id          UUID REFERENCES kpis(id),  -- link với KPI để auto-update
  order_index     INT DEFAULT 0,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE okr_check_ins (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key_result_id   UUID REFERENCES key_results(id),
  checked_by      UUID REFERENCES users(id),
  current_value   DECIMAL(20,4),
  confidence      VARCHAR(20),
  notes           TEXT,
  check_in_date   DATE NOT NULL,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- PERFORMANCE REVIEW
-- ============================================

CREATE TABLE review_cycles (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id          UUID REFERENCES organizations(id),
  period_id       UUID REFERENCES kpi_periods(id),
  name            VARCHAR(255),
  review_type     VARCHAR(20) DEFAULT 'annual',  -- quarterly, semi_annual, annual
  review_phase    VARCHAR(30) DEFAULT 'setup',   -- setup, self, peer, manager, calibration, done
  self_start      TIMESTAMPTZ,
  self_end        TIMESTAMPTZ,
  peer_start      TIMESTAMPTZ,
  peer_end        TIMESTAMPTZ,
  manager_start   TIMESTAMPTZ,
  manager_end     TIMESTAMPTZ,
  is_published    BOOLEAN DEFAULT FALSE,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE review_forms (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cycle_id    UUID REFERENCES review_cycles(id),
  name        VARCHAR(255),
  type        VARCHAR(20),  -- self, peer, manager
  sections    JSONB,        -- mảng sections với questions
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE review_submissions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cycle_id        UUID REFERENCES review_cycles(id),
  form_id         UUID REFERENCES review_forms(id),
  reviewee_id     UUID REFERENCES users(id),
  reviewer_id     UUID REFERENCES users(id),
  type            VARCHAR(20),  -- self, peer, manager, upward
  status          VARCHAR(20) DEFAULT 'pending',  -- pending, in_progress, submitted, acknowledged
  overall_rating  DECIMAL(4,2),
  answers         JSONB,
  kpi_score       DECIMAL(8,4),  -- pulled from KPI system
  final_score     DECIMAL(8,4),  -- composite
  comments        TEXT,
  submitted_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- NOTIFICATIONS & AUTOMATION
-- ============================================

CREATE TABLE notifications (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES users(id),
  type        VARCHAR(50),
  title       VARCHAR(255),
  body        TEXT,
  entity_type VARCHAR(50),  -- task, kpi, okr, review
  entity_id   UUID,
  is_read     BOOLEAN DEFAULT FALSE,
  read_at     TIMESTAMPTZ,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications(user_id, is_read, created_at DESC);

CREATE TABLE automation_rules (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      UUID REFERENCES organizations(id),
  project_id  UUID,  -- null = org-level rule
  name        VARCHAR(255),
  is_active   BOOLEAN DEFAULT TRUE,
  trigger_type  VARCHAR(50),    -- task_created, status_changed, date_reached, kpi_below...
  trigger_config JSONB,
  conditions  JSONB,
  actions     JSONB,            -- array of action configs
  run_count   BIGINT DEFAULT 0,
  last_run_at TIMESTAMPTZ,
  created_by  UUID REFERENCES users(id),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
```

### 6.2 Redis Data Structures

```
# Session & Auth
session:{userId}             → JWT refresh token (TTL: 7 days)
blacklist:{jti}              → blacklisted tokens

# Real-time Presence
presence:{orgId}:{userId}    → last seen timestamp (TTL: 5 min)
online:{orgId}               → SET of online userIds

# Cache
task:{taskId}                → task object (TTL: 5 min)
project:{projectId}:stats    → project statistics (TTL: 15 min)
kpi:{assignmentId}:latest    → latest check-in value (TTL: 1 hour)
dashboard:{userId}:{date}    → dashboard data (TTL: 30 min)

# Job Queues (BullMQ)
queue:notifications          → notification jobs
queue:automation             → automation trigger jobs
queue:reports                → report generation jobs
queue:kpi-sync               → KPI auto-calculation jobs
queue:email                  → email sending jobs
```

---

## 7. API DESIGN (BACKEND)

### 7.1 API Conventions

```
Base URL:     https://api.taskflow.vn/v1
Auth:         Bearer JWT (Authorization header)
Format:       JSON
Pagination:   cursor-based { data, nextCursor, hasMore }
              hoặc offset { data, total, page, pageSize }
Errors:       { code, message, details, requestId }
Rate Limit:   100 req/min (auth), 1000 req/min (general)
Versioning:   URL-based (/v1, /v2)
```

### 7.2 Auth API

```
POST   /auth/register           Đăng ký tài khoản mới
POST   /auth/login              Đăng nhập (email + password)
POST   /auth/refresh            Làm mới access token
POST   /auth/logout             Đăng xuất (blacklist token)
POST   /auth/forgot-password    Quên mật khẩu
POST   /auth/reset-password     Đặt lại mật khẩu
POST   /auth/verify-email       Xác thực email
POST   /auth/2fa/enable         Bật 2FA (TOTP)
POST   /auth/2fa/verify         Xác thực 2FA
POST   /auth/sso/google         Google OAuth
POST   /auth/sso/microsoft      Microsoft OAuth
```

### 7.3 Organization & User API

```
# Organizations
GET    /org                     Thông tin organization hiện tại
PUT    /org                     Cập nhật organization
GET    /org/members             Danh sách thành viên
POST   /org/members/invite      Mời thành viên
DELETE /org/members/:userId     Xóa thành viên

# Departments
GET    /departments             Cây phòng ban
POST   /departments             Tạo phòng ban
PUT    /departments/:id         Cập nhật
DELETE /departments/:id         Xóa
GET    /departments/:id/members Thành viên trong phòng ban

# Users
GET    /users                   Danh sách users (with filter)
GET    /users/me                Profile của tôi
PUT    /users/me                Cập nhật profile
GET    /users/:id               Profile user khác
GET    /users/:id/tasks         Tasks của user
GET    /users/:id/kpis          KPIs của user
GET    /users/:id/workload      Workload analysis
```

### 7.4 Task API

```
# Projects
GET    /projects                Danh sách projects (filter: dept, status, member)
POST   /projects                Tạo project mới
GET    /projects/:id            Chi tiết project
PUT    /projects/:id            Cập nhật project
DELETE /projects/:id            Xóa project
GET    /projects/:id/stats      Thống kê project (progress, overdue, etc)
GET    /projects/:id/members    Thành viên project
POST   /projects/:id/members    Thêm thành viên
PUT    /projects/:id/archive    Archive project

# Task Statuses
GET    /projects/:id/statuses   Danh sách status của project
POST   /projects/:id/statuses   Tạo status
PUT    /projects/:id/statuses/:sid  Cập nhật status
DELETE /projects/:id/statuses/:sid  Xóa status
PUT    /projects/:id/statuses/reorder  Sắp xếp lại

# Tasks
GET    /tasks                   Danh sách tasks (nhiều filter)
POST   /tasks                   Tạo task
GET    /tasks/:id               Chi tiết task
PUT    /tasks/:id               Cập nhật task
DELETE /tasks/:id               Xóa task (soft delete)
PUT    /tasks/:id/status        Đổi status
PUT    /tasks/:id/assign        Gán người thực hiện
PUT    /tasks/:id/reorder       Sắp xếp lại
GET    /tasks/:id/subtasks      Danh sách subtask
POST   /tasks/:id/subtasks      Tạo subtask
GET    /tasks/:id/activities    Lịch sử hoạt động
POST   /tasks/:id/watch         Theo dõi task
DELETE /tasks/:id/watch         Bỏ theo dõi

# Comments
GET    /tasks/:id/comments      Danh sách comment
POST   /tasks/:id/comments      Thêm comment
PUT    /tasks/:id/comments/:cid Sửa comment
DELETE /tasks/:id/comments/:cid Xóa comment

# Time Tracking
POST   /tasks/:id/time-logs     Ghi nhận thời gian
GET    /tasks/:id/time-logs     Lịch sử time tracking
PUT    /time-logs/:id           Sửa time log
DELETE /time-logs/:id           Xóa time log
GET    /timesheets              Báo cáo timesheet (filter: user, date range)

# My Tasks (aggregate view)
GET    /my/tasks                Tất cả tasks của tôi
GET    /my/dashboard            Dashboard cá nhân
```

### 7.5 KPI API

```
# KPI Categories
GET    /kpi/categories          Danh mục KPI
POST   /kpi/categories          Tạo danh mục

# KPI Periods
GET    /kpi/periods             Danh sách kỳ KPI
POST   /kpi/periods             Tạo kỳ mới
GET    /kpi/periods/:id         Chi tiết kỳ
PUT    /kpi/periods/:id/lock    Khóa kỳ (sau review)

# KPI Definitions
GET    /kpis                    Danh sách KPI (filter: dept, owner, period)
POST   /kpis                    Tạo KPI
GET    /kpis/:id                Chi tiết KPI
PUT    /kpis/:id                Cập nhật KPI
DELETE /kpis/:id                Xóa KPI
GET    /kpis/templates          KPI templates

# KPI Assignments
GET    /kpi/assignments         Danh sách giao KPI
POST   /kpi/assignments         Giao KPI cho user
PUT    /kpi/assignments/:id     Cập nhật target
DELETE /kpi/assignments/:id     Thu hồi KPI
PUT    /kpi/assignments/:id/approve  Phê duyệt

# KPI Check-ins
GET    /kpi/assignments/:id/check-ins   Lịch sử check-in
POST   /kpi/assignments/:id/check-ins   Ghi nhận giá trị mới
GET    /kpi/assignments/:id/score       Điểm KPI hiện tại

# KPI Analytics
GET    /kpi/dashboard           Dashboard KPI tổng quan
GET    /kpi/department/:deptId  KPI summary của phòng ban
GET    /kpi/user/:userId        KPI summary của nhân viên
GET    /kpi/trends/:assignmentId  Xu hướng theo thời gian
```

### 7.6 OKR API

```
GET    /okr/periods             Danh sách OKR periods
POST   /okr/periods             Tạo period

GET    /objectives              Danh sách objectives
POST   /objectives              Tạo objective
GET    /objectives/:id          Chi tiết với key results
PUT    /objectives/:id          Cập nhật
DELETE /objectives/:id          Xóa
GET    /objectives/tree         Cây OKR alignment

GET    /objectives/:id/key-results      Danh sách KRs
POST   /objectives/:id/key-results      Thêm KR
PUT    /key-results/:id                 Cập nhật KR
DELETE /key-results/:id                 Xóa KR

POST   /key-results/:id/check-ins       Check-in tiến độ
GET    /key-results/:id/check-ins       Lịch sử check-in
```

### 7.7 Performance Review API

```
GET    /review/cycles           Danh sách review cycles
POST   /review/cycles           Tạo review cycle
GET    /review/cycles/:id       Chi tiết cycle
PUT    /review/cycles/:id/phase Chuyển phase

GET    /review/forms            Danh sách form templates
POST   /review/forms            Tạo form

GET    /review/submissions      Submissions của tôi (reviewee)
GET    /review/submissions/by-me  Submissions tôi cần làm (reviewer)
POST   /review/submissions      Bắt đầu làm review
PUT    /review/submissions/:id  Lưu nháp / Submit
GET    /review/results/:userId  Kết quả review của user
```

### 7.8 Report API

```
GET    /reports/tasks           Báo cáo tasks (filter: project, user, date, status)
GET    /reports/productivity    Báo cáo năng suất team
GET    /reports/kpi             Báo cáo KPI tổng hợp
GET    /reports/okr             Báo cáo OKR progress
GET    /reports/workload        Phân bổ workload
GET    /reports/timesheet       Báo cáo timesheet

POST   /reports/export          Xuất báo cáo (job async → download link)
GET    /reports/exports/:id     Trạng thái export job

GET    /reports/dashboard       Dashboard tổng hợp (customizable)
```

### 7.9 WebSocket Events (Real-time)

```javascript
// Connect
ws://api.taskflow.vn/v1/ws?token={jwt}

// Subscribe to rooms
{ type: "join", rooms: ["task:uuid", "project:uuid", "org:uuid"] }

// Events từ server
{ type: "task:updated",   payload: { taskId, changes, updatedBy } }
{ type: "task:commented", payload: { taskId, comment, user } }
{ type: "task:status_changed", payload: { taskId, from, to, user } }
{ type: "kpi:checked_in", payload: { assignmentId, value, score } }
{ type: "notification",   payload: { id, title, body, entityType } }
{ type: "presence:online", payload: { userId, status } }
```

---

## 8. UI/UX DESIGN SYSTEM

### 8.1 Design Principles

- **Clarity**: Mọi thông tin cần thiết hiển thị không qua 2 click
- **Density Balance**: Compact view cho power users, comfortable view cho general
- **Progressive Disclosure**: Hiện thông tin cơ bản trước, chi tiết khi cần
- **Consistent Patterns**: Cùng action = cùng gesture/shortcut
- **Mobile-first**: Layout responsive, touch-friendly

### 8.2 Color System

```
Primary:     #2563EB  (Xanh dương — Action, CTA)
Secondary:   #7C3AED  (Tím — Accent)
Success:     #059669  (Xanh lá — Done, KPI đạt)
Warning:     #D97706  (Cam — Cảnh báo, Overdue)
Danger:      #DC2626  (Đỏ — Urgent, Critical)
Info:        #0891B2  (Xanh ngọc — Information)

Neutrals:
  Gray-50:   #F9FAFB  (Background)
  Gray-100:  #F3F4F6  (Card background)
  Gray-200:  #E5E7EB  (Border)
  Gray-600:  #4B5563  (Secondary text)
  Gray-900:  #111827  (Primary text)

Priority Colors:
  Urgent:  #EF4444 (red)
  High:    #F97316 (orange)
  Normal:  #3B82F6 (blue)
  Low:     #6B7280 (gray)

KPI Traffic Light:
  Excellent: #059669 (green)
  Good:      #10B981 (light green)
  Fair:      #F59E0B (amber)
  Poor:      #F97316 (orange)
  Critical:  #EF4444 (red)
```

### 8.3 Typography

```
Font: Inter (system-ui fallback)

Heading 1: 28px / Bold    — Page titles
Heading 2: 22px / SemiBold — Section headers
Heading 3: 18px / SemiBold — Card headers
Body:      14px / Regular  — General content
Small:     12px / Regular  — Meta info, timestamps
Micro:     11px / Medium   — Badges, tags
Code:      13px / Mono     — Formula editor, code
```

### 8.4 Màn hình chính (Screen Inventory)

#### A. AUTHENTICATION
```
/login              Đăng nhập
/register           Đăng ký (invite-based hoặc open)
/forgot-password    Quên mật khẩu
/reset-password     Đặt lại mật khẩu
/onboarding         Setup wizard lần đầu
```

#### B. MAIN APP LAYOUT
```
Sidebar (collapsible):
  ├── 🏠 Home / Dashboard
  ├── 📋 My Tasks
  ├── 📂 Projects (với tree)
  ├── 📊 KPI
  ├── 🎯 OKR
  ├── 👥 Team
  ├── 📈 Reports
  ├── ⚙️  Settings
  └── 🔔 Notifications

Top bar:
  - Search (Cmd+K)
  - Quick Create (+)
  - Notifications bell
  - User avatar + menu
```

#### C. TASK MANAGEMENT SCREENS
```
/my-tasks                   My Tasks view (grouped by project/priority/due date)
/projects                   Projects list
/projects/new               Tạo project mới
/projects/:id               Project dashboard (progress, stats)
/projects/:id/board         Kanban board
/projects/:id/list          List view
/projects/:id/gantt         Gantt / Timeline
/projects/:id/calendar      Calendar view
/projects/:id/table         Table view
/projects/:id/workload      Workload view
/projects/:id/settings      Cài đặt project
/tasks/:id                  Task detail (side panel hoặc full page)
```

#### D. KPI SCREENS
```
/kpi                        KPI Dashboard tổng quan
/kpi/my                     KPI của tôi (với progress bars)
/kpi/periods                Quản lý kỳ KPI
/kpi/periods/:id            Chi tiết kỳ (table của tất cả KPIs)
/kpi/library                Thư viện KPI templates
/kpi/setup                  Setup KPI (phân giao, đặt target)
/kpi/check-in               Trang check-in KPI định kỳ
/kpi/analytics              Analytics & so sánh
/kpi/:id                    Chi tiết một KPI (trend chart, history)
```

#### E. OKR SCREENS
```
/okr                        OKR Dashboard
/okr/periods/:id            OKR của kỳ này
/okr/alignment              OKR Alignment map (tree visualization)
/okr/my                     OKR của tôi
/objectives/:id             Chi tiết objective + key results
```

#### F. PEOPLE & REVIEW SCREENS
```
/people                     Org chart + Team directory
/people/:userId             Profile nhân viên (tasks, KPI, OKR, review)
/reviews                    Danh sách review cycles
/reviews/:cycleId           Chi tiết review cycle
/reviews/:cycleId/submit    Form submit review
/reviews/results            Kết quả review (HR view)
```

#### G. REPORTS & ANALYTICS
```
/reports                    Report hub
/reports/tasks              Task reports
/reports/productivity       Năng suất team
/reports/kpi                KPI reports
/reports/okr                OKR progress
/reports/time               Timesheet reports
```

#### H. SETTINGS
```
/settings/profile           Profile & password
/settings/notifications     Notification preferences
/settings/org               Org settings (admin)
/settings/departments       Quản lý phòng ban
/settings/users             Quản lý users
/settings/roles             Phân quyền
/settings/integrations      Tích hợp (Slack, Zalo, calendar...)
/settings/billing           Subscription & billing
/settings/automation        Automation rules
/settings/kpi-templates     KPI templates
/settings/review-templates  Review form templates
```

### 8.5 Key UI Components

```
Components cần build:

Core:
- TaskCard (compact + detailed)
- KPICard (với progress bar + traffic light)
- OKRCard (objective + KR progress)
- UserAvatar (with presence indicator)
- PriorityBadge
- StatusBadge (customizable)
- DatePicker (with relative dates)
- UserPicker (search + select)
- TagInput
- RichTextEditor (based on Tiptap)
- FormulaEditor (KPI formula)
- ProgressRing / ProgressBar
- TrafficLight (🔴🟡🟢)
- EmptyState
- LoadingSkeleton

Data Display:
- DataTable (sortable, filterable, paginated)
- GanttChart
- KanbanBoard (drag & drop)
- OrgChart (interactive tree)
- AlignmentMap (OKR tree)
- LineChart / BarChart / RadarChart (recharts)
- HeatMap (KPI heatmap)
- CalendarGrid

Forms:
- FormBuilder (dynamic form cho review)
- BonusCalculator
- KPIWeightEditor
- AutomationBuilder (If-Then visual editor)
- WorkflowEditor (status transitions)
- DashboardCustomizer (widget drag & drop)

Overlays:
- TaskDetailPanel (side sheet)
- QuickCreateModal
- ConfirmDialog
- CommandPalette (Cmd+K)
- NotificationDrawer
```

---

## 9. FLOW HOẠT ĐỘNG (USER FLOWS)

### 9.1 Onboarding Flow

```
1. Admin tạo tổ chức
   ↓
2. Setup wizard:
   a. Nhập tên org, logo, timezone
   b. Tạo cấu trúc phòng ban (hoặc import)
   c. Mời thành viên (email / upload CSV)
   d. Chọn template workflow (Scrum / Kanban / Waterfall)
   e. Tạo KPI period đầu tiên
   ↓
3. Gửi email mời cho tất cả thành viên
   ↓
4. Thành viên nhận email → click link → đặt mật khẩu
   ↓
5. Hoàn tất profile cá nhân
   ↓
6. Được phân công vào project/phòng ban
```

### 9.2 Task Lifecycle Flow

```
[TẠO TASK]
User click "+ Task" hoặc Cmd+K → "New Task"
  ↓
Quick Create Modal:
  - Title (bắt buộc)
  - Project (bắt buộc)
  - Assignee
  - Due date
  - Priority
  → Save → Task tạo với status "TODO"
  
Hoặc Full Form với tất cả fields

[THỰC HIỆN TASK]
Assignee nhận notification
  ↓
Assignee vào task → đọc mô tả → hỏi câu hỏi qua comment
  ↓
Start timer hoặc nhập estimate
  ↓
Update progress → đổi status "IN PROGRESS"
  ↓
Gặp blocking → tạo dependency, tag "BLOCKED", notify reporter
  ↓
Hoàn thành → đổi sang "IN REVIEW"
  ↓
Reporter review → Accept → "DONE" hoặc Request changes

[ESCALATION]
Nếu task quá deadline:
  1. Auto-notify assignee (T+0h)
  2. Auto-notify manager (T+24h)
  3. Auto-escalate priority lên HIGH (T+48h)
  4. Notify department head (T+72h)
```

### 9.3 KPI Flow (Monthly)

```
[ĐẦU KỲ — Tháng 1 ngày 1-5]
1. HR/Manager tạo KPI Period mới
2. Define/chọn KPIs từ library
3. Giao KPI cho từng nhân viên
4. Set target cho từng người
5. Nhân viên acknowledge (xác nhận hiểu mục tiêu)
6. Manager phê duyệt targets

[TRONG KỲ — Hàng tuần/tháng]
1. System nhắc nhân viên check-in (notification)
2. Nhân viên vào /kpi/check-in
3. Nhập giá trị thực tế
4. System auto-calculate score + traffic light
5. Thêm notes (bắt buộc nếu KPI ở mức đỏ/vàng)
6. Manager xem dashboard realtime
7. Alert tự động nếu KPI xuống ngưỡng nguy hiểm

[CUỐI KỲ — Tháng cuối ngày 25-31]
1. Nhân viên submit final check-in
2. Manager review và confirm điểm
3. Phê duyệt qua workflow: Manager → Director → HR
4. HR lock kỳ KPI
5. Kết quả feed vào Performance Review
```

### 9.4 OKR Flow (Quarterly)

```
[PLANNING — Tuần 1 Quý]
Company Level:
  CEO/C-Level định nghĩa Company Objectives (2-4 objectives)
  → Mỗi objective có 3-5 Key Results

Department Level:
  Trưởng phòng tạo Department Objectives aligned với Company OKRs
  → Phải link parent với Company Objective

Team/Individual Level:
  Team Leader + Nhân viên tạo Individual OKRs
  → Aligned với Department OKRs

Approval flow:
  Individual OKR → Team Leader approve → Manager approve

[EXECUTION — Tuần 2-11]
Hàng tuần:
  1. Check-in reminder (Thứ 2 9h sáng)
  2. Cập nhật % progress mỗi KR
  3. Đánh dấu confidence (On Track / At Risk / Off Track)
  4. Thêm note nếu At Risk
  5. Manager nhận alert nếu có KR Off Track
  
Hàng tháng:
  Monthly OKR Review meeting (template có sẵn)

[CLOSING — Tuần 12-13]
1. Final grading (0.0 - 1.0) cho mỗi KR
2. Objective score = average of KRs
3. Reflection notes
4. Quarter review meeting
5. Archive OKR, bắt đầu cycle mới
```

### 9.5 Performance Review Flow (Annual/Quarterly)

```
[PHASE 1: SETUP (Admin/HR)]
- Tạo Review Cycle
- Chọn review type (Self / Manager / Peer / 360)
- Gán ai review ai (hoặc auto từ org chart)
- Cấu hình timeline
- Publish → trigger notifications

[PHASE 2: SELF ASSESSMENT]
Nhân viên nhận email "Review cycle has started"
  ↓
Vào form self-assessment:
  - Đánh giá bản thân (1-5 hoặc A-E)
  - Điền trả lời câu hỏi định tính
  - KPI score được pull tự động từ hệ thống
  - OKR grade được pull tự động
  - Nhập thành tích nổi bật
  - Mục tiêu kỳ tới
  ↓
Submit (trước deadline)

[PHASE 3: PEER REVIEW (nếu có)]
Đồng nghiệp được chọn nhận notification
  ↓
Đánh giá theo tiêu chí (teamwork, communication, etc.)
  ↓
Submit ẩn danh hoặc có tên

[PHASE 4: MANAGER REVIEW]
Manager xem:
  - Self assessment của nhân viên
  - Peer reviews (nếu có)
  - KPI & OKR data
  ↓
Điền đánh giá của manager
  ↓
Calibration session (nếu có) — điều chỉnh điểm cho fair
  ↓
Submit

[PHASE 5: ACKNOWLEDGMENT]
Nhân viên xem kết quả đánh giá
  ↓
Acknowledge (xác nhận đã đọc)
  ↓
1-on-1 meeting với manager (action items → tasks)

[PHASE 6: BONUS CALCULATION (HR)]
HR chạy bonus calculation wizard
  ↓
Preview kết quả cho từng người
  ↓
Adjust nếu cần
  ↓
Approve → Export
```

---

## 10. PHÂN QUYỀN & BẢO MẬT

### 10.1 Role-Based Access Control (RBAC)

```
Permission Matrix:

Action                    │ Emp │ Lead│ Mgr │ Dir │ HR  │ Admin
──────────────────────────┼─────┼─────┼─────┼─────┼─────┼──────
View own tasks            │  ✅ │  ✅ │  ✅ │  ✅ │  ✅ │  ✅
Create task (own proj)    │  ✅ │  ✅ │  ✅ │  ✅ │  ✅ │  ✅
Assign task to others     │  ❌ │  ✅ │  ✅ │  ✅ │  ❌ │  ✅
View all tasks in dept    │  ❌ │  ⚠️ │  ✅ │  ✅ │  ✅ │  ✅
Delete any task           │  ❌ │  ❌ │  ✅ │  ✅ │  ❌ │  ✅
View own KPI              │  ✅ │  ✅ │  ✅ │  ✅ │  ✅ │  ✅
View team KPI             │  ❌ │  ✅ │  ✅ │  ✅ │  ✅ │  ✅
Create/edit KPI template  │  ❌ │  ❌ │  ✅ │  ✅ │  ✅ │  ✅
Approve KPI targets       │  ❌ │  ❌ │  ✅ │  ✅ │  ❌ │  ✅
View salary/bonus         │  👤 │  👤 │  👥 │  ✅ │  ✅ │  ✅
Run bonus calculation     │  ❌ │  ❌ │  ❌ │  ❌ │  ✅ │  ✅
Create review cycle       │  ❌ │  ❌ │  ❌ │  ❌ │  ✅ │  ✅
Configure automation      │  ❌ │  ❌ │  ✅ │  ✅ │  ❌ │  ✅
Manage users              │  ❌ │  ❌ │  ❌ │  ❌ │  ⚠️ │  ✅

👤 = chỉ của bản thân
👥 = của direct reports
⚠️ = giới hạn trong scope
```

### 10.2 Data Security

```
Authentication:
  - JWT Access Token: TTL 15 phút
  - Refresh Token: TTL 7 ngày, stored in httpOnly cookie
  - 2FA: TOTP (Google Authenticator)
  - SSO: Google OAuth 2.0, Microsoft ADFS
  - Rate limiting: 5 failed login → 15 phút lockout

Authorization:
  - Every API request checks: isAuthenticated + hasPermission(action, resource)
  - Row-level security: User chỉ xem được data của org mình
  - Multi-tenant isolation: orgId filter mọi query

Data Protection:
  - HTTPS/TLS 1.3 everywhere
  - Sensitive fields encrypted at rest (AES-256): salary, bonus
  - PII anonymization trong logs
  - Audit log mọi action quan trọng
  - Soft delete: data không bao giờ xóa cứng (30 ngày recovery)
  
Compliance:
  - GDPR-ready (data export, right to erasure)
  - Việt Nam data residency (servers đặt tại VN nếu yêu cầu)
  - Audit trail cho mọi thay đổi KPI, review
```

---

## 11. NOTIFICATION & AUTOMATION ENGINE

### 11.1 Notification Architecture

```
Event Source → Event Bus (Redis Pub/Sub)
                   ↓
            Notification Service
                   ↓
          ┌────────┼────────┐
          ▼        ▼        ▼
       In-app    Email    Push (FCM/APNS)
       (DB)    (SendGrid) (Firebase)
                          
          + Webhook → Slack / Zalo / Teams
```

### 11.2 Email Templates cần thiết

```
Transactional:
  - welcome.html              Chào mừng thành viên mới
  - invite.html               Mời tham gia org
  - password-reset.html       Đặt lại mật khẩu
  - email-verify.html         Xác thực email

Task:
  - task-assigned.html        Được giao task
  - task-due-reminder.html    Nhắc task sắp đến hạn
  - task-overdue.html         Task quá hạn
  - task-completed.html       Task hoàn thành

KPI:
  - kpi-checkin-reminder.html Nhắc check-in KPI
  - kpi-below-threshold.html  Cảnh báo KPI xuống thấp
  - kpi-approved.html         Kết quả KPI được phê duyệt

Review:
  - review-started.html       Cycle đánh giá bắt đầu
  - review-reminder.html      Nhắc làm đánh giá
  - review-results.html       Kết quả đánh giá có sẵn

Weekly/Monthly Digest:
  - weekly-summary.html       Tóm tắt tuần (tasks, KPI, OKR)
```

### 11.3 Automation Builder

```
Trigger Types:
  Task:
    - Khi task được tạo
    - Khi task đổi status
    - Khi task được assign
    - Khi task đến/quá due date
    - Khi comment được thêm
    - Khi task hoàn thành
    
  KPI:
    - Khi KPI xuống dưới ngưỡng X%
    - Khi đến ngày check-in
    - Khi cuối kỳ
    
  OKR:
    - Khi confidence thay đổi
    - Hàng tuần (check-in reminder)
    
  Time:
    - Lịch định kỳ (cron)
    - Ngày cụ thể
    
  Form:
    - Khi review được submit
    
Condition Types:
  - Task priority = ...
  - Assignee is in department ...
  - Due date is less than X days
  - KPI score < threshold
  - Field value matches ...
  
Action Types:
  - Gửi notification đến user
  - Gửi email
  - Đổi status task
  - Assign task cho user
  - Tạo task mới
  - Cập nhật field
  - Gọi webhook (Slack, Zalo)
  - Tạo comment
```

---

## 12. BÁO CÁO & DASHBOARD

### 12.1 Dashboard Widgets (kéo thả, resize)

```
Task Widgets:
  - My Tasks Today (list)
  - Tasks Overview (donut: todo/in-progress/done)
  - Overdue Tasks Count (number + list)
  - Task Completion Rate (trend line)
  - Project Progress (multi-bar)
  - Team Workload (stacked bar)

KPI Widgets:
  - My KPI Score (gauge)
  - KPI Traffic Light Summary (🔴🟡🟢 counts)
  - KPI Trend (line chart)
  - Team KPI Comparison (horizontal bar)
  - KPI Heatmap (team × KPI matrix)
  - Top/Bottom Performers

OKR Widgets:
  - OKR Progress Overview (progress bars)
  - Key Results at Risk (list)
  - OKR Alignment Indicator

HR Widgets:
  - Headcount by Department (donut)
  - Review Completion Rate (progress)
  - Average Performance Score (period comparison)
```

### 12.2 Built-in Reports

```
1. TASK REPORTS
   - Task completion by project (% done, overdue count)
   - Individual productivity (tasks done per week)
   - Blocked task analysis
   - Time tracking summary
   - Sprint burndown (nếu dùng Scrum)

2. KPI REPORTS
   - KPI scorecard (tất cả KPIs × users)
   - Department KPI summary
   - KPI trend over quarters
   - KPI achievement rate (% đạt mục tiêu)
   - Top performers by KPI

3. OKR REPORTS
   - OKR health overview (% On Track / At Risk / Off Track)
   - Objective completion by department
   - Key Results progress timeline

4. HR REPORTS
   - Performance score distribution
   - Review completion status
   - Bonus calculation summary
   - Employee workload analysis
   - Engagement trends

5. COMBINED EXECUTIVE REPORT
   - Company OKR → Department KPI → Task progress
   - Một trang tổng hợp cho C-level
```

---

## 13. TECH STACK & INFRASTRUCTURE

### 13.1 Frontend

```
Framework:      React 18 + TypeScript
State:          Zustand (global) + React Query (server state)
Routing:        React Router v6
Styling:        Tailwind CSS + shadcn/ui components
Rich Text:      Tiptap (markdown + mentions + collab)
Charts:         Recharts + D3.js (complex viz)
Drag & Drop:    dnd-kit
Gantt:          @dhtmlx/gantt hoặc tự build với D3
Real-time:      Socket.io client
Forms:          React Hook Form + Zod validation
Mobile:         React Native (shared business logic)
PWA:            Workbox
i18n:           react-i18next (vi/en)
Testing:        Vitest + React Testing Library + Playwright (E2E)
Build:          Vite
Deploy:         Vercel / Cloudflare Pages
```

### 13.2 Backend

```
Runtime:        Node.js 20 LTS
Framework:      Fastify (hiệu năng cao hơn Express ~2x)
Language:       TypeScript
ORM:            Prisma (type-safe queries)
Validation:     Zod
Auth:           @fastify/jwt + bcrypt
Queue:          BullMQ (Redis-backed)
Email:          Nodemailer + SendGrid
File Upload:    Multer + AWS S3 / MinIO
Search:         Elasticsearch client
WebSocket:      Socket.io
Reporting:      Python service (Pandas + openpyxl)
Testing:        Jest + Supertest
API Docs:       Swagger/OpenAPI auto-gen
Logging:        Pino (structured JSON logs)
```

### 13.3 Database

```
Primary DB:     PostgreSQL 16
  - Multi-tenant với org_id
  - Row-level security
  - JSONB cho flexible fields
  - Full-text search với tsvector

Cache:          Redis 7
  - Session management
  - Query cache
  - Job queues (BullMQ)
  - Pub/Sub (real-time events)
  - Rate limiting

Search:         Elasticsearch 8
  - Task full-text search
  - Activity logs
  - Analytics aggregations

Object Storage: AWS S3 / MinIO (self-hosted option)
  - File attachments
  - Report exports
  - User avatars
```

### 13.4 Infrastructure

```
Container:      Docker + Docker Compose (dev)
Orchestration:  Kubernetes (production) hoặc Docker Swarm
CI/CD:          GitHub Actions
  - Test → Build → Push to registry → Deploy

Monitoring:
  - APM: Datadog hoặc New Relic
  - Logs: ELK Stack hoặc Loki + Grafana
  - Uptime: Better Uptime / UptimeRobot
  - Error tracking: Sentry

Cloud (option A — AWS):
  - EKS (Kubernetes)
  - RDS PostgreSQL (Multi-AZ)
  - ElastiCache Redis
  - S3 + CloudFront
  - SES (email)
  - Route53

Cloud (option B — Self-hosted VN):
  - VPS tại Viettel IDC / VNPT
  - Docker Swarm
  - Backup to S3-compatible storage

Backup:
  - PostgreSQL: daily dump → S3 (30 ngày retention)
  - Point-in-time recovery (PITR)
  - Redis persistence (AOF + RDB)
```

### 13.5 Third-party Integrations

```
Priority 1 (MVP):
  - SendGrid: Email transactional
  - Firebase: Push notifications
  - Google OAuth: SSO
  - Slack: Webhook notifications

Priority 2 (Phase 2):
  - Microsoft Teams: Webhook
  - Zalo OA: Notifications (đặc thù VN)
  - Google Calendar: Sync meetings
  - Google Drive: File attachments

Priority 3 (Enterprise):
  - LDAP / Active Directory: SSO
  - SAP HR: Đồng bộ nhân sự
  - Misa / Fast: Tích hợp kế toán
  - Jira: Import tasks
  - GitHub / GitLab: Dev task linking
  - Custom Webhook API
```

---

## 14. LỘ TRÌNH PHÁT TRIỂN (ROADMAP)

### Phase 0: Foundation (Tuần 1-2)

```
□ Setup monorepo (turborepo)
□ Setup Docker Compose (dev environment)
□ Setup CI/CD pipeline (GitHub Actions)
□ Database schema + migrations (Prisma)
□ Auth service (JWT + refresh + email verify)
□ User & Organization service
□ Design system setup (Tailwind + shadcn/ui)
□ Layout components (Sidebar, Topbar, routes)
□ i18n setup (vi/en)
```

### Phase 1: MVP — Task Management (Tuần 3-8)

```
Sprint 1 (Tuần 3-4): Core Task
  □ Project CRUD
  □ Custom status workflow
  □ Task CRUD (full form)
  □ Subtask support
  □ Assignee + Due date
  □ Priority + Tags

Sprint 2 (Tuần 5-6): Views & Collaboration
  □ List View với filter/sort
  □ Kanban Board (drag & drop)
  □ Task Detail Panel (side sheet)
  □ Comments + @mention
  □ Activity log
  □ File attachments

Sprint 3 (Tuần 7-8): Advanced Task
  □ My Tasks view
  □ Calendar View
  □ Gantt/Timeline View
  □ Time Tracking
  □ Task dependencies
  □ Recurring tasks
  □ Notifications (in-app + email)
  □ Basic automation (status change rules)
```

### Phase 2: KPI System (Tuần 9-14)

```
Sprint 4 (Tuần 9-10): KPI Setup
  □ KPI categories & library
  □ KPI definition (unit, formula, direction)
  □ KPI periods
  □ KPI assignment (giao cho user)
  □ Target setting & approval workflow

Sprint 5 (Tuần 11-12): KPI Tracking
  □ Check-in flow
  □ Auto-scoring logic
  □ KPI dashboard (cá nhân + team)
  □ Traffic light indicators
  □ KPI trend charts
  □ Alert khi KPI xuống ngưỡng

Sprint 6 (Tuần 13-14): KPI Analytics
  □ Department KPI summary
  □ KPI heatmap
  □ KPI reports & export
  □ KPI cascade (company → dept → individual)
  □ KPI link với tasks
```

### Phase 3: OKR & Review (Tuần 15-20)

```
Sprint 7 (Tuần 15-16): OKR System
  □ OKR periods
  □ Objectives CRUD
  □ Key Results CRUD
  □ OKR alignment (parent-child)
  □ Weekly check-in flow
  □ OKR grading (0.0 - 1.0)

Sprint 8 (Tuần 17-18): OKR Advanced
  □ OKR alignment map visualization
  □ OKR dashboard
  □ Link KPI ↔ Key Result (auto-update)
  □ OKR reports

Sprint 9 (Tuần 19-20): Performance Review
  □ Review cycle setup
  □ Self assessment form
  □ Manager review form
  □ Peer review (360)
  □ Review dashboard (HR)
  □ Acknowledgment flow
```

### Phase 4: Advanced Features (Tuần 21-26)

```
Sprint 10 (Tuần 21-22): Bonus & Analytics
  □ Bonus calculation engine
  □ Formula builder
  □ Simulation tool
  □ Advanced dashboard (customizable widgets)
  □ Report builder

Sprint 11 (Tuần 23-24): Automation & Integrations
  □ Visual automation builder
  □ Slack / Teams webhook
  □ Zalo OA integration
  □ Google Calendar sync
  □ Email digest

Sprint 12 (Tuần 25-26): Mobile & Performance
  □ React Native app (iOS + Android)
  □ PWA optimization
  □ Performance audit + optimization
  □ Load testing
  □ Security audit
```

### Phase 5: Enterprise & Scaling (Tuần 27+)

```
□ LDAP / AD integration
□ SSO (SAML 2.0)
□ Custom domain
□ Advanced analytics (BI-style)
□ API public + developer docs
□ White-label option
□ Multi-language expansion
□ Compliance certifications
```

---

## 15. NON-FUNCTIONAL REQUIREMENTS

### 15.1 Performance Targets

```
API Response Time:
  - P50: < 100ms
  - P95: < 300ms
  - P99: < 1000ms

Page Load (Web):
  - First Contentful Paint: < 1.5s
  - Time to Interactive: < 3s
  - Lighthouse Score: > 90

Real-time:
  - WebSocket latency: < 100ms
  - Notification delivery: < 5s

Database:
  - Query execution: < 50ms (P95)
  - Index all foreign keys và frequently queried fields
```

### 15.2 Scalability

```
Concurrent Users:
  - Target MVP: 1,000 concurrent
  - Target Year 1: 10,000 concurrent
  - Architecture supports horizontal scaling

Data Volume:
  - 1M tasks per organization
  - 100K users per deployment
  - 5 years data retention

Storage:
  - Attachments: 100GB per organization (expandable)
  - Exports cached for 24h
```

### 15.3 Availability & Reliability

```
SLA: 99.9% uptime (< 8.7h downtime/year)

Disaster Recovery:
  - RPO (Recovery Point Objective): 1 hour
  - RTO (Recovery Time Objective): 4 hours
  - Automated failover cho database

Backup:
  - Database: Daily automated backup, 30-day retention
  - Point-in-time recovery (PITR) cho PostgreSQL
  - Files: Cross-region replication
```

### 15.4 Testing Strategy

```
Unit Tests: > 80% code coverage
Integration Tests: Tất cả API endpoints
E2E Tests: Critical user flows
  - Login → Create Task → Complete Task
  - Setup KPI → Check-in → View Score
  - Create OKR → Weekly check-in → Grade
  - Setup Review → Submit → View Results

Performance Tests:
  - Load test: 1,000 concurrent users
  - Stress test: 10x normal load
  - Database query profiling

Security Tests:
  - OWASP Top 10 scan
  - SQL injection, XSS, CSRF
  - Penetration testing (quarterly)
```

### 15.5 Development Standards

```
Code Quality:
  - ESLint + Prettier (auto-format)
  - TypeScript strict mode
  - No any types allowed
  - Commit linting (conventional commits)
  - Pre-commit hooks (Husky)

Documentation:
  - JSDoc cho mọi function/class
  - API docs tự động từ code (OpenAPI)
  - README cho mỗi service
  - Architecture Decision Records (ADR)

Git Workflow:
  - main: production
  - develop: staging
  - feature/xxx: feature branches
  - hotfix/xxx: urgent fixes
  - PR required, 1 reviewer minimum
  - Branch protection on main

Environments:
  - Local (Docker Compose)
  - Development (auto-deploy từ develop branch)
  - Staging (mirror production)
  - Production
```

---

## PHỤ LỤC A: INTEGRATION POINTS

### Webhook Payload Format

```json
{
  "event": "task.completed",
  "timestamp": "2025-01-15T08:30:00Z",
  "org_id": "uuid",
  "data": {
    "task_id": "uuid",
    "task_title": "Hoàn thành báo cáo Q4",
    "project_id": "uuid",
    "project_name": "Báo cáo cuối năm",
    "completed_by": {
      "id": "uuid",
      "name": "Nguyễn Văn An",
      "email": "an@company.vn"
    },
    "completed_at": "2025-01-15T08:30:00Z"
  }
}
```

---

## PHỤ LỤC B: KPI FORMULA EXAMPLES

```javascript
// Công thức tính tỉ lệ hoàn thành task đúng hạn
tasks_on_time / total_tasks_completed * 100

// Doanh thu trên nhân viên
total_revenue / headcount

// Customer Satisfaction Score
(very_satisfied * 5 + satisfied * 4 + neutral * 3 
 + unsatisfied * 2 + very_unsatisfied * 1) / total_responses

// Net Promoter Score
((promoters - detractors) / total_respondents) * 100

// Bug Rate
(bugs_found / features_delivered) * 100

// Lead Conversion Rate
(leads_converted / total_leads) * 100
```

---

## PHỤ LỤC C: RECOMMENDED FIRST KPI TEMPLATES

```
Sales & Revenue:
  - Monthly Revenue Target Achievement (%)
  - New Customer Acquisition (số)
  - Customer Retention Rate (%)
  - Average Deal Value (VNĐ)
  - Lead Response Time (giờ)

Operations:
  - Task On-Time Completion Rate (%)
  - SLA Achievement Rate (%)
  - Process Error Rate (%)
  - Cost per Unit (VNĐ)

Customer Service:
  - Customer Satisfaction Score (CSAT)
  - First Response Time (phút)
  - Resolution Time (giờ)
  - Ticket Resolution Rate (%)
  - Net Promoter Score (NPS)

Development:
  - Sprint Velocity (story points)
  - Bug Escape Rate (%)
  - Code Review Turnaround (giờ)
  - Deployment Frequency (lần/tuần)
  - Mean Time to Recovery (MTTR)

HR:
  - Employee Satisfaction Score
  - Training Hours per Employee
  - Turnover Rate (%)
  - Time to Fill Position (ngày)
  - Absenteeism Rate (%)
```

---

*Document Version: 1.0*  
*Ngày tạo: 2026*  
*Tác giả: Planning Team*  
*Cập nhật tiếp theo: Sau Phase 1 kickoff*
