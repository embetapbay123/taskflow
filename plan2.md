# TaskFlow KPI — Kế Hoạch Hoàn Thiện Phase 2

> **Mục tiêu:** Dựa trên kết quả audit sau khi hoàn thành các sprint trong plan.md, document này liệt kê những gì còn thiếu, bug cần fix, và thứ tự thực hiện để đưa project đến trạng thái production-ready.
>
> **Ngày audit:** 2026-05-31

---

## 1. KẾT QUẢ AUDIT — TRẠNG THÁI HIỆN TẠI

### ✅ Đã hoàn thành tốt

| Sprint | Feature | Ghi chú |
|---|---|---|
| A | Tất cả thư viện đã cài | recharts, @dnd-kit, @tiptap, nodemailer, xlsx |
| A | 6 Chart components | LineChart, BarChart, RadarChart, DonutChart, GaugeChart, HeatmapGrid |
| A | RichTextEditor (Tiptap) | Toolbar: Bold, Italic, BulletList, OrderedList |
| A | DnD components | KanbanCard, KanbanColumn, SortableList với @dnd-kit/sortable |
| B | GanttView | Custom SVG/CSS, sort priority, responsive column width |
| B | Kanban drag-drop | handleDragEnd → handleStatusChange → PATCH /api/tasks/:id/status |
| B | TaskDetailPanel | 6 tabs, RichTextEditor cho description + comment |
| C | KpiHeatmap | Dùng HeatmapGrid, traffic light labels |
| F | Mailer | nodemailer + 4 email templates (task-assigned, overdue, kpi-reminder, review-started) |
| F | useEventStream hook | Client-side SSE hook với auto-reconnect 5s |
| H | AutomationRuleBuilder | Visual WHEN/IF/THEN card-based layout |
| I | OrgChart | Expandable tree, collapse/expand với CSS indent |
| L | EmptyState | Icon + title + description + CTA action |
| L | ErrorBoundary | Class component, fallback UI + "Try again" button |
| CI/CD | GitHub Actions | lint → typecheck → build → docker validate → docker build |

---

### ❌ Còn thiếu — chưa build

| Sprint | File / Feature | Ảnh hưởng |
|---|---|---|
| D | `src/components/okr-alignment-tree.tsx` | OKR alignment map visualization chưa có |
| E | `src/components/bonus-calculator.tsx` | Bonus calculator UI chưa có |
| K | `src/lib/i18n/vi.ts` + `en.ts` | i18n chưa có, t() vẫn hardcode |
| L | `src/app/not-found.tsx` | Next.js 404 page thiếu, dùng default |
| L | `src/app/error.tsx` | Next.js error page thiếu, dùng default |
| L | `src/components/command-palette.tsx` | Cmd+K chưa có |
| L | `src/components/skeletons/` | Loading skeleton chưa có |

---

### ⚠️ Bugs cần fix

#### BUG 1 — CRITICAL: SSE real-time không hoạt động

**File:** `src/app/api/stream/route.ts`

**Vấn đề:** Route chạy trong Node.js server context, nhưng code dùng `addEventListener` của browser:

```typescript
// HIỆN TẠI — broken
if (typeof addEventListener !== "undefined") {
  // Node.js: typeof addEventListener === "undefined" → block này KHÔNG BAO GIỜ chạy
  addEventListener("taskflow-event" as keyof WindowEventMap, handleEvent as EventListener);
}
```

Hậu quả: SSE chỉ gửi heartbeat mỗi 30s, không gửi event task/KPI/notification nào. Feature real-time hoàn toàn vô dụng.

**Fix:** Dùng Node.js `EventEmitter` singleton — một instance chia sẻ toàn app, các API route emit vào đó, SSE route lắng nghe và forward đến client.

---

## 2. KẾ HOẠCH FIX — THEO THỨ TỰ ƯU TIÊN

---

### FIX 1 — SSE Real-time (Critical Bug)

**Tạo file:** `src/lib/event-bus.ts`

```typescript
import { EventEmitter } from "events";

// Singleton — sống suốt vòng đời Node.js process
const globalForEventBus = globalThis as unknown as { __taskflowEventBus?: EventEmitter };

if (!globalForEventBus.__taskflowEventBus) {
  globalForEventBus.__taskflowEventBus = new EventEmitter();
  globalForEventBus.__taskflowEventBus.setMaxListeners(200); // nhiều SSE clients
}

export const eventBus = globalForEventBus.__taskflowEventBus;

export function emitTaskflowEvent(type: string, payload: Record<string, unknown>) {
  eventBus.emit("taskflow-event", { type, ...payload });
}
```

**Sửa file:** `src/app/api/stream/route.ts`

```typescript
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

import { eventBus } from "@/lib/event-bus";

export async function GET() {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      // Gửi connected event
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({ type: "connected" })}\n\n`)
      );

      // Heartbeat mỗi 25s (keep-alive, dưới timeout proxy 30s)
      const heartbeat = setInterval(() => {
        try {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ type: "heartbeat", time: Date.now() })}\n\n`)
          );
        } catch {
          cleanup();
        }
      }, 25000);

      // Lắng nghe event từ EventEmitter singleton
      const handler = (event: Record<string, unknown>) => {
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
        } catch {
          cleanup();
        }
      };

      eventBus.on("taskflow-event", handler);

      function cleanup() {
        clearInterval(heartbeat);
        eventBus.off("taskflow-event", handler);
        try { controller.close(); } catch { /* already closed */ }
      }
    }
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      "Connection": "keep-alive",
      "X-Accel-Buffering": "no" // tắt buffering ở nginx
    }
  });
}
```

**Cách emit event từ API routes:**

```typescript
// Ví dụ: trong PATCH /api/tasks/:id/status
import { emitTaskflowEvent } from "@/lib/event-bus";

// Sau khi cập nhật DB thành công:
emitTaskflowEvent("task:status_changed", {
  taskId: params.taskId,
  newStatus: body.statusId,
  updatedBy: currentUser.id
});
```

**Danh sách event cần emit:**

| API Route | Sau action nào | Event type | Payload |
|---|---|---|---|
| PATCH `/api/tasks/:id/status` | Status changed | `task:status_changed` | taskId, newStatus, updatedBy |
| POST `/api/tasks/:id/comments` | Comment added | `task:commented` | taskId, commentId, authorId |
| POST `/api/kpi/assignments/:id/check-ins` | KPI check-in | `kpi:checked_in` | assignmentId, value, score, trafficLight |
| POST `/api/okr/key-results/:id/check-ins` | OKR check-in | `okr:checked_in` | keyResultId, progress, confidence |
| PATCH `/api/notifications/:id/read` | Notification read | `notification:read` | notificationId |

**Cập nhật `useEventStream.ts`** — không cần sửa, hook đã đúng.

---

### FIX 2 — Next.js Error Pages

**Tạo file:** `src/app/not-found.tsx`

```tsx
import Link from "next/link";

export default function NotFound() {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100vh", gap: 16, padding: 24 }}>
      <div style={{ fontSize: 64 }}>404</div>
      <h1 style={{ margin: 0 }}>Trang không tìm thấy</h1>
      <p style={{ color: "var(--muted)", margin: 0 }}>
        Trang bạn đang tìm không tồn tại hoặc đã bị di chuyển.
      </p>
      <Link href="/" className="button">Về trang chủ</Link>
    </div>
  );
}
```

**Tạo file:** `src/app/error.tsx`

```tsx
"use client";

import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("App error:", error);
  }, [error]);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100vh", gap: 16, padding: 24 }}>
      <div style={{ fontSize: 48 }}>⚠️</div>
      <h2 style={{ margin: 0 }}>Có lỗi xảy ra</h2>
      <p style={{ color: "var(--muted)", margin: 0 }}>{error.message ?? "Đã có lỗi không xác định."}</p>
      <button type="button" className="button" onClick={reset}>
        Thử lại
      </button>
    </div>
  );
}
```

---

### FIX 3 — OKR Alignment Tree

**Tạo file:** `src/components/okr-alignment-tree.tsx`

Component hiển thị cây OKR theo 3 cấp: Company → Department → Individual, kết nối `parent_id` từ schema.

```tsx
"use client";

import { useState } from "react";

type OkrNode = {
  id: string;
  title: string;
  level: "COMPANY" | "DEPARTMENT" | "TEAM" | "INDIVIDUAL";
  status: string;
  progress: number;
  health: "RED" | "YELLOW" | "GREEN";
  ownerName: string;
  departmentName: string;
  children: OkrNode[];
};

type Props = { nodes: OkrNode[] };

const levelColor: Record<string, string> = {
  COMPANY: "var(--brand)",
  DEPARTMENT: "var(--info)",
  TEAM: "var(--success)",
  INDIVIDUAL: "var(--muted)"
};

const healthDot: Record<string, string> = {
  GREEN: "🟢",
  YELLOW: "🟡",
  RED: "🔴"
};

function AlignmentNode({ node, depth = 0 }: { node: OkrNode; depth?: number }) {
  const [expanded, setExpanded] = useState(depth < 2);
  const hasChildren = node.children.length > 0;

  return (
    <div>
      <div
        className="task-card"
        style={{
          marginLeft: depth * 32,
          borderLeft: `3px solid ${levelColor[node.level] ?? "var(--border)"}`,
          cursor: hasChildren ? "pointer" : undefined
        }}
        onClick={() => { if (hasChildren) setExpanded(!expanded); }}
      >
        <div className="row">
          <span className="tag" style={{ fontSize: 11, background: levelColor[node.level], color: "#fff" }}>
            {node.level}
          </span>
          <span>{healthDot[node.health]} {node.progress}%</span>
        </div>
        <strong style={{ display: "block", margin: "6px 0 2px" }}>{node.title}</strong>
        <div className="row" style={{ marginTop: 4 }}>
          <span className="muted" style={{ fontSize: 12 }}>{node.ownerName} · {node.departmentName}</span>
          {hasChildren && (
            <span style={{ fontSize: 12, color: "var(--muted)" }}>
              {expanded ? "▼" : "▶"} {node.children.length} aligned
            </span>
          )}
        </div>
        {/* Progress bar */}
        <div style={{ marginTop: 8, height: 4, background: "var(--border)", borderRadius: 2 }}>
          <div style={{ height: "100%", width: `${node.progress}%`, background: levelColor[node.level], borderRadius: 2 }} />
        </div>
      </div>

      {expanded && hasChildren && (
        <div style={{ borderLeft: "1px dashed var(--border)", marginLeft: depth * 32 + 16 }}>
          {node.children.map((child) => (
            <AlignmentNode key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export function OkrAlignmentTree({ nodes }: Props) {
  if (nodes.length === 0) {
    return <p className="muted">Chưa có OKR nào được tạo.</p>;
  }
  return (
    <div className="stack-sm">
      {nodes.map((node) => (
        <AlignmentNode key={node.id} node={node} />
      ))}
    </div>
  );
}
```

**Tích hợp vào** `okr-workspace.tsx`:
- Thêm tab "Alignment map" bên cạnh các tab hiện có
- Build `OkrNode[]` tree từ objectives đã có trong props (group theo level, nối parent_id → children)
- Hàm helper:

```typescript
function buildOkrTree(objectives: OkrWorkspaceProps["objectives"]): OkrNode[] {
  const nodeMap = new Map<string, OkrNode>();
  const roots: OkrNode[] = [];

  for (const obj of objectives) {
    nodeMap.set(obj.id, { ...obj, children: [] });
  }

  for (const [, node] of nodeMap) {
    const src = objectives.find((o) => o.id === node.id)!;
    if (src.parentId && nodeMap.has(src.parentId)) {
      nodeMap.get(src.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}
```

---

### FIX 4 — Bonus Calculator UI

**Tạo file:** `src/components/bonus-calculator.tsx`

Component cho HR dùng để simulate và confirm bonus, tích hợp vào `reviews-workspace.tsx`.

```tsx
"use client";

import { useState } from "react";
import { Card, SectionTitle } from "@/components/ui";

type ReviewRow = {
  entryId: string;
  revieweeName: string;
  cycleName: string;
  baseSalary: number;
  currentBonus: number;
  performanceScore: number;
};

type Props = { rows: ReviewRow[] };

type SimResult = {
  multiplier: number;
  totalCurrent: number;
  totalSimulated: number;
  rows: { revieweeName: string; cycleName: string; baseSalary: number; currentBonus: number; simulatedBonus: number; performanceScore: number }[];
};

export function BonusCalculator({ rows }: Props) {
  const [multiplier, setMultiplier] = useState(1.0);
  const [result, setResult] = useState<SimResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSimulate() {
    setLoading(true);
    try {
      const res = await fetch("/api/reports/bonus-simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ multiplier })
      });
      setResult(await res.json());
    } finally {
      setLoading(false);
    }
  }

  const fmt = (n: number) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(n);

  return (
    <Card>
      <SectionTitle>Bonus calculator</SectionTitle>

      {/* Multiplier slider */}
      <div className="mini-card">
        <div className="row">
          <strong>Global multiplier</strong>
          <span className="tag">{multiplier.toFixed(2)}×</span>
        </div>
        <input
          type="range" min={0.5} max={2.0} step={0.05}
          value={multiplier}
          onChange={(e) => setMultiplier(Number(e.target.value))}
          style={{ width: "100%", marginTop: 8 }}
        />
        <div className="row" style={{ fontSize: 12 }}>
          <span className="muted">0.5× (cut)</span>
          <span className="muted">1.0× (base)</span>
          <span className="muted">2.0× (max)</span>
        </div>
      </div>

      <div className="row" style={{ marginTop: 12 }}>
        <button type="button" className="button" onClick={handleSimulate} disabled={loading}>
          {loading ? "Đang tính…" : "Run simulation"}
        </button>
        {result && (
          <div className="row">
            <span className="muted">Hiện tại:</span>
            <strong>{fmt(result.totalCurrent)}</strong>
            <span className="muted">→ Ước tính:</span>
            <strong style={{ color: result.totalSimulated > result.totalCurrent ? "var(--success)" : "var(--danger)" }}>
              {fmt(result.totalSimulated)}
            </strong>
          </div>
        )}
      </div>

      {/* Preview table */}
      {result && (
        <div style={{ marginTop: 16, overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)", textAlign: "left" }}>
                <th style={{ padding: "6px 8px" }}>Nhân viên</th>
                <th style={{ padding: "6px 8px" }}>Chu kỳ</th>
                <th style={{ padding: "6px 8px" }}>Perf. score</th>
                <th style={{ padding: "6px 8px" }}>Hiện tại</th>
                <th style={{ padding: "6px 8px" }}>Ước tính</th>
                <th style={{ padding: "6px 8px" }}>Δ</th>
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row, i) => {
                const delta = row.simulatedBonus - row.currentBonus;
                return (
                  <tr key={i} style={{ borderBottom: "1px solid var(--border)" }}>
                    <td style={{ padding: "6px 8px" }}>{row.revieweeName}</td>
                    <td style={{ padding: "6px 8px" }}>{row.cycleName}</td>
                    <td style={{ padding: "6px 8px" }}>{row.performanceScore.toFixed(1)}</td>
                    <td style={{ padding: "6px 8px" }}>{fmt(row.currentBonus)}</td>
                    <td style={{ padding: "6px 8px", fontWeight: 600 }}>{fmt(row.simulatedBonus)}</td>
                    <td style={{ padding: "6px 8px", color: delta >= 0 ? "var(--success)" : "var(--danger)" }}>
                      {delta >= 0 ? "+" : ""}{fmt(delta)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Export button */}
      {result && (
        <div style={{ marginTop: 12 }}>
          <button
            type="button"
            className="ghost-button"
            onClick={() => {
              const csv = [
                ["Nhân viên", "Chu kỳ", "Perf Score", "Hiện tại (VND)", "Ước tính (VND)", "Delta (VND)"].join(","),
                ...result.rows.map((r) =>
                  [r.revieweeName, r.cycleName, r.performanceScore, r.currentBonus, r.simulatedBonus, r.simulatedBonus - r.currentBonus].join(",")
                )
              ].join("\n");
              const blob = new Blob([csv], { type: "text/csv" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url; a.download = "bonus-simulation.csv"; a.click();
              URL.revokeObjectURL(url);
            }}
          >
            Export CSV
          </button>
        </div>
      )}
    </Card>
  );
}
```

**Tích hợp vào** `reviews-workspace.tsx`:
- Thêm section "Bonus Calculator" ở phía dưới cho user có role HR/Admin
- Props `rows` lấy từ `entries` đã có trong ReviewOverview

---

### FIX 5 — i18n cơ bản (mở rộng utils.ts)

**Tạo file:** `src/lib/i18n/vi.ts`

```typescript
export const vi = {
  // Navigation
  "nav.home": "Trang chủ",
  "nav.my-tasks": "Công việc của tôi",
  "nav.projects": "Dự án",
  "nav.kpi": "KPI",
  "nav.okr": "OKR",
  "nav.reviews": "Đánh giá",
  "nav.reports": "Báo cáo",
  "nav.analytics": "Thống kê",
  "nav.automations": "Tự động hóa",
  "nav.notifications": "Thông báo",
  "nav.organization": "Tổ chức",
  "nav.settings": "Cài đặt",

  // Task statuses
  "status.todo": "Chờ làm",
  "status.in_progress": "Đang làm",
  "status.in_review": "Đang xem xét",
  "status.done": "Hoàn thành",
  "status.blocked": "Bị chặn",

  // Priority
  "priority.urgent": "Khẩn cấp",
  "priority.high": "Cao",
  "priority.normal": "Bình thường",
  "priority.low": "Thấp",

  // KPI
  "kpi.traffic.green": "Đạt mục tiêu",
  "kpi.traffic.yellow": "Gần đạt",
  "kpi.traffic.red": "Chưa đạt",
  "kpi.status.pending": "Chờ duyệt",
  "kpi.status.active": "Đang theo dõi",
  "kpi.status.completed": "Đã hoàn thành",

  // OKR
  "okr.confidence.on_track": "Đúng tiến độ",
  "okr.confidence.at_risk": "Có rủi ro",
  "okr.confidence.off_track": "Lệch tiến độ",

  // Review
  "review.type.self": "Tự đánh giá",
  "review.type.manager": "Quản lý đánh giá",
  "review.type.peer": "Đồng nghiệp đánh giá",

  // Common
  "common.save": "Lưu",
  "common.cancel": "Hủy",
  "common.delete": "Xóa",
  "common.edit": "Sửa",
  "common.create": "Tạo mới",
  "common.loading": "Đang tải…",
  "common.error": "Có lỗi xảy ra",
  "common.empty": "Chưa có dữ liệu",
  "common.search": "Tìm kiếm",
  "common.filter": "Lọc",
  "common.export": "Xuất file",
  "common.approve": "Phê duyệt",
  "common.reject": "Từ chối",
  "common.submit": "Gửi",
  "common.confirm": "Xác nhận",
} as const;

export type I18nKey = keyof typeof vi;
```

**Tạo file:** `src/lib/i18n/en.ts`

```typescript
export const en = {
  "nav.home": "Home",
  "nav.my-tasks": "My Tasks",
  "nav.projects": "Projects",
  "nav.kpi": "KPI",
  "nav.okr": "OKR",
  "nav.reviews": "Reviews",
  "nav.reports": "Reports",
  "nav.analytics": "Analytics",
  "nav.automations": "Automations",
  "nav.notifications": "Notifications",
  "nav.organization": "Organization",
  "nav.settings": "Settings",
  "status.todo": "To Do",
  "status.in_progress": "In Progress",
  "status.in_review": "In Review",
  "status.done": "Done",
  "status.blocked": "Blocked",
  "priority.urgent": "Urgent",
  "priority.high": "High",
  "priority.normal": "Normal",
  "priority.low": "Low",
  "kpi.traffic.green": "On Target",
  "kpi.traffic.yellow": "Near Target",
  "kpi.traffic.red": "Below Target",
  "kpi.status.pending": "Pending Approval",
  "kpi.status.active": "Active",
  "kpi.status.completed": "Completed",
  "okr.confidence.on_track": "On Track",
  "okr.confidence.at_risk": "At Risk",
  "okr.confidence.off_track": "Off Track",
  "review.type.self": "Self Assessment",
  "review.type.manager": "Manager Review",
  "review.type.peer": "Peer Review",
  "common.save": "Save",
  "common.cancel": "Cancel",
  "common.delete": "Delete",
  "common.edit": "Edit",
  "common.create": "Create",
  "common.loading": "Loading…",
  "common.error": "Something went wrong",
  "common.empty": "No data yet",
  "common.search": "Search",
  "common.filter": "Filter",
  "common.export": "Export",
  "common.approve": "Approve",
  "common.reject": "Reject",
  "common.submit": "Submit",
  "common.confirm": "Confirm",
} as const;
```

**Cập nhật `src/lib/utils.ts`** — thêm lookup vào `t()`:

```typescript
import { vi } from "@/lib/i18n/vi";
import { en } from "@/lib/i18n/en";
import type { I18nKey } from "@/lib/i18n/vi";

const dictionaries = { vi, en } as const;

export function t(key: I18nKey, locale: "vi" | "en" = "vi"): string {
  return dictionaries[locale][key] ?? key;
}
```

---

### FIX 6 — Skeleton Loading Components

**Tạo file:** `src/components/skeletons/index.tsx`

```tsx
function SkeletonBlock({ width = "100%", height = 16, radius = 4 }: { width?: string | number; height?: number; radius?: number }) {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: radius,
        background: "linear-gradient(90deg, var(--surface) 25%, var(--border) 50%, var(--surface) 75%)",
        backgroundSize: "200% 100%",
        animation: "skeleton-shimmer 1.4s ease-in-out infinite"
      }}
    />
  );
}

export function TaskCardSkeleton() {
  return (
    <div className="task-card">
      <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
        <SkeletonBlock width={60} height={20} radius={10} />
        <SkeletonBlock width={80} height={20} radius={10} />
      </div>
      <SkeletonBlock height={18} />
      <div style={{ marginTop: 8 }}>
        <SkeletonBlock width="60%" height={14} />
      </div>
    </div>
  );
}

export function KpiCardSkeleton() {
  return (
    <div className="mini-card">
      <SkeletonBlock width={120} height={14} />
      <div style={{ marginTop: 12 }}>
        <SkeletonBlock height={8} radius={4} />
      </div>
      <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
        <SkeletonBlock width={40} height={20} radius={10} />
        <SkeletonBlock width={60} height={20} radius={10} />
      </div>
    </div>
  );
}

export function TableRowSkeleton({ cols = 4 }: { cols?: number }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} style={{ padding: "10px 8px" }}>
          <SkeletonBlock height={14} width={i === 0 ? "80%" : "60%"} />
        </td>
      ))}
    </tr>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="page-grid">
      <div className="hero-grid">
        <div className="task-card">
          <SkeletonBlock width={200} height={22} />
          <div style={{ marginTop: 16 }}><SkeletonBlock height={14} /></div>
          <div style={{ marginTop: 8 }}><SkeletonBlock width="80%" height={14} /></div>
          <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="mini-card" style={{ flex: 1 }}>
                <SkeletonBlock width={60} height={12} />
                <div style={{ marginTop: 8 }}><SkeletonBlock width={40} height={28} /></div>
              </div>
            ))}
          </div>
        </div>
        <div className="task-card">
          {[1, 2, 3].map((i) => (
            <div key={i} className="mini-card" style={{ marginBottom: 8 }}>
              <SkeletonBlock height={14} />
              <div style={{ marginTop: 8 }}><SkeletonBlock height={8} radius={4} /></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
```

**Thêm keyframe animation vào `globals.css`:**

```css
@keyframes skeleton-shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
```

**Dùng trong các page với Suspense:**

```tsx
// src/app/page.tsx
import { Suspense } from "react";
import { DashboardSkeleton } from "@/components/skeletons";

export default function HomePage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
```

---

### FIX 7 — Command Palette (Cmd+K)

**Tạo file:** `src/components/command-palette.tsx`

```tsx
"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";

type NavItem = { label: string; href: string; icon: string };

const navItems: NavItem[] = [
  { label: "Trang chủ", href: "/", icon: "🏠" },
  { label: "Công việc của tôi", href: "/my-tasks", icon: "📋" },
  { label: "Dự án", href: "/projects", icon: "📂" },
  { label: "KPI", href: "/kpi", icon: "📊" },
  { label: "OKR", href: "/okr", icon: "🎯" },
  { label: "Đánh giá hiệu suất", href: "/reviews", icon: "⭐" },
  { label: "Báo cáo", href: "/reports", icon: "📈" },
  { label: "Thống kê", href: "/analytics", icon: "🔍" },
  { label: "Tự động hóa", href: "/automations", icon: "⚡" },
  { label: "Thông báo", href: "/notifications", icon: "🔔" },
  { label: "Tổ chức", href: "/organization", icon: "👥" },
  { label: "Cài đặt", href: "/settings", icon: "⚙️" },
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Mở bằng Cmd+K / Ctrl+K
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
        setQuery("");
      }
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  // Focus input khi mở
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  const filtered = query.trim()
    ? navItems.filter((item) => item.label.toLowerCase().includes(query.toLowerCase()))
    : navItems;

  function navigate(href: string) {
    router.push(href);
    setOpen(false);
    setQuery("");
  }

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 999 }}
        onClick={() => setOpen(false)}
      />

      {/* Palette */}
      <div style={{
        position: "fixed", top: "20%", left: "50%", transform: "translateX(-50%)",
        width: "min(520px, 90vw)", background: "var(--surface)", border: "1px solid var(--border)",
        borderRadius: 12, boxShadow: "0 20px 60px rgba(0,0,0,0.3)", zIndex: 1000, overflow: "hidden"
      }}>
        {/* Search input */}
        <div style={{ display: "flex", alignItems: "center", padding: "12px 16px", borderBottom: "1px solid var(--border)", gap: 10 }}>
          <span style={{ fontSize: 18 }}>🔍</span>
          <input
            ref={inputRef}
            type="text"
            placeholder="Tìm trang, tính năng…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ flex: 1, border: "none", outline: "none", background: "transparent", fontSize: 16 }}
          />
          <kbd style={{ fontSize: 11, color: "var(--muted)", background: "var(--border)", padding: "2px 6px", borderRadius: 4 }}>ESC</kbd>
        </div>

        {/* Results */}
        <div style={{ maxHeight: 320, overflowY: "auto", padding: "8px 0" }}>
          {filtered.length === 0 && (
            <p style={{ padding: "12px 16px", color: "var(--muted)", margin: 0, fontSize: 14 }}>
              Không tìm thấy kết quả.
            </p>
          )}
          {filtered.map((item) => (
            <button
              key={item.href}
              type="button"
              onClick={() => navigate(item.href)}
              style={{
                display: "flex", alignItems: "center", gap: 12, width: "100%",
                padding: "10px 16px", border: "none", background: "transparent",
                cursor: "pointer", textAlign: "left", fontSize: 14
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "var(--border)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
            >
              <span style={{ fontSize: 18, width: 24, textAlign: "center" }}>{item.icon}</span>
              <span>{item.label}</span>
              <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--muted)" }}>{item.href}</span>
            </button>
          ))}
        </div>

        <div style={{ padding: "8px 16px", borderTop: "1px solid var(--border)", fontSize: 11, color: "var(--muted)" }}>
          Điều hướng bằng mũi tên · Enter để chọn · ESC để đóng
        </div>
      </div>
    </>
  );
}
```

**Tích hợp vào `app-shell.tsx`** — thêm `<CommandPalette />` vào cuối JSX, ngoài cấu trúc layout (không bị clip bởi overflow hidden).

---

## 3. CHECKLIST HOÀN THIỆN SAU AUDIT

### Fixes cần làm (theo thứ tự)

- [ ] **FIX 1** — Tạo `src/lib/event-bus.ts` (EventEmitter singleton)
- [ ] **FIX 1** — Sửa `src/app/api/stream/route.ts` (dùng eventBus thay addEventListener)
- [ ] **FIX 1** — Thêm `emitTaskflowEvent()` vào 5 API routes (task status, comment, kpi check-in, okr check-in, notification read)
- [ ] **FIX 2** — Tạo `src/app/not-found.tsx`
- [ ] **FIX 2** — Tạo `src/app/error.tsx`
- [ ] **FIX 3** — Tạo `src/components/okr-alignment-tree.tsx`
- [ ] **FIX 3** — Tích hợp OkrAlignmentTree vào `okr-workspace.tsx` (tab "Alignment")
- [ ] **FIX 4** — Tạo `src/components/bonus-calculator.tsx`
- [ ] **FIX 4** — Tích hợp BonusCalculator vào `reviews-workspace.tsx` (section HR)
- [ ] **FIX 5** — Tạo `src/lib/i18n/vi.ts`
- [ ] **FIX 5** — Tạo `src/lib/i18n/en.ts`
- [ ] **FIX 5** — Cập nhật `t()` trong `utils.ts` dùng dictionary lookup
- [ ] **FIX 6** — Tạo `src/components/skeletons/index.tsx`
- [ ] **FIX 6** — Thêm keyframe `skeleton-shimmer` vào `globals.css`
- [ ] **FIX 6** — Wrap các page với `<Suspense fallback={<DashboardSkeleton />}>`
- [ ] **FIX 7** — Tạo `src/components/command-palette.tsx`
- [ ] **FIX 7** — Mount `<CommandPalette />` trong `app-shell.tsx`

---

## 4. SAU KHI HOÀN THÀNH — ITEMS CÒN LẠI (BACKLOG)

Những thứ này không blocke release nhưng nên làm trong sprint tiếp theo:

### Backlog A — Testing

```
- Viết unit test cho KPI scoring logic (src/lib/kpi-scoring.ts nếu tách ra)
- Viết integration test cho các API routes quan trọng: tasks, kpi check-in, review submit
- E2E test với Playwright: Login → Create Task → Complete Task flow
- Target: >60% coverage cho business logic
```

### Backlog B — Performance

```
- Thêm React.memo cho TaskCard, KpiCard (re-render nhiều)
- Cursor-based pagination cho /api/tasks (thay offset)
- Image optimization: next/image cho avatar
- Bundle analysis: next build --analyze xem chunk nào lớn
```

### Backlog C — Security

```
- CSRF protection cho Server Actions (Next.js 15 có built-in, verify đang bật)
- Rate limiting cho login API (5 failed → lockout 15 phút)
- Input sanitization cho RichTextEditor output trước khi lưu DB
- Review tất cả API routes có check `getCurrentUserRecord()` chưa
```

### Backlog D — Multi-tenant thực sự

```
- Subdomain routing: org.taskflow.vn → detect orgId từ hostname
- Row-level security trên Prisma: mọi query filter theo orgId
- Invite flow: tạo UserInvitation record → gửi email → accept → tạo user
- Organization switching cho user có nhiều org
```

### Backlog E — Mobile & PWA

```
- manifest.json + service worker (Next.js PWA với next-pwa hoặc @ducanh2912/next-pwa)
- Responsive breakpoints kiểm tra trên mobile (375px, 390px)
- Touch targets tối thiểu 44×44px
- Offline fallback page
```

### Backlog F — Integrations (Phase 4 theo master plan)

```
- Google OAuth SSO: next-auth hoặc @auth/nextjs
- Slack webhook: POST đến incoming webhook URL khi automation trigger
- Zalo OA: notify qua Zalo OA API
- Google Calendar: sync task due date → Google Calendar event
```

---

## 5. ƯỚC LƯỢNG THỜI GIAN

| Nhóm | Items | Thời gian |
|---|---|---|
| Fixes critical (1-7) | SSE bug + missing pages/components | 2-3 ngày |
| Backlog A (Testing) | Unit + integration + E2E | 3-5 ngày |
| Backlog B (Performance) | Memo, pagination, bundle | 1-2 ngày |
| Backlog C (Security) | CSRF, rate limit, sanitize | 1-2 ngày |
| Backlog D (Multi-tenant) | Subdomain, invite flow | 3-4 ngày |
| Backlog E (Mobile/PWA) | Responsive, manifest | 1-2 ngày |
| Backlog F (Integrations) | OAuth, Slack, Zalo | 3-5 ngày |

**Tổng để production-ready đầy đủ: ~15-22 ngày thêm**

---

*Plan 2 version: 1.0 — 2026-05-31*  
*Kế tiếp: Bắt đầu từ FIX 1 (SSE bug) vì ảnh hưởng trực tiếp đến UX real-time*
