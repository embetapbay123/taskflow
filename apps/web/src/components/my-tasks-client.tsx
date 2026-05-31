"use client";

import { useMemo, useState } from "react";
import { Card, PriorityBadge, ProgressBar, SectionTitle, StatusBadge } from "@/components/ui";
import { formatDate } from "@/lib/utils";
import type { Priority, Task } from "@/lib/types";

type GroupBy = "priority" | "status" | "project";
type FilterMode = "all" | "overdue" | "today" | "week";
type SortBy = "dueDate" | "priority";

const priorityOrder: Record<Priority, number> = { Urgent: 0, High: 1, Normal: 2, Low: 3 };

type Props = {
  userTasks: Task[];
  projects: { id: string; name: string }[];
};

const today = "2026-05-31";

export function MyTasksClient({ userTasks, projects }: Props) {
  const [groupBy, setGroupBy] = useState<GroupBy>("status");
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const [sortBy, setSortBy] = useState<SortBy>("dueDate");

  const filtered = useMemo(() => {
    let list = [...userTasks];
    if (filterMode === "overdue") list = list.filter((t) => t.dueDate < today && t.status !== "Done");
    if (filterMode === "today") list = list.filter((t) => t.dueDate === today);
    if (filterMode === "week") list = list.filter((t) => t.dueDate >= today && t.dueDate <= "2026-06-07");
    if (sortBy === "dueDate") list.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    if (sortBy === "priority") list.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
    return list;
  }, [userTasks, filterMode, sortBy]);

  const groups = useMemo(() => {
    const map: Record<string, Task[]> = {};
    const keyFn = groupBy === "status" ? (t: Task) => t.status : groupBy === "priority" ? (t: Task) => t.priority : (t: Task) => projects.find((p) => p.id === t.projectId)?.name ?? "Unknown";
    filtered.forEach((t) => { const k = keyFn(t); if (!map[k]) map[k] = []; map[k].push(t); });
    return map;
  }, [filtered, groupBy, projects]);

  async function handleQuickStatus(taskId: string, newStatus: string) {
    await fetch(`/api/tasks/${taskId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ statusId: newStatus })
    });
  }

  return (
    <>
      <Card>
        <div className="stat-grid">
          <div className="mini-card"><div className="section-kicker">Open</div><div className="metric-value">{userTasks.filter((t) => t.status !== "Done").length}</div></div>
          <div className="mini-card"><div className="section-kicker">In Progress</div><div className="metric-value">{userTasks.filter((t) => t.status === "In Progress").length}</div></div>
          <div className="mini-card"><div className="section-kicker">Overdue</div><div className="metric-value">{userTasks.filter((t) => t.dueDate < today && t.status !== "Done").length}</div></div>
          <div className="mini-card"><div className="section-kicker">Hours</div><div className="metric-value">{userTasks.reduce((s, t) => s + t.estimateHours, 0)}h</div></div>
        </div>
      </Card>

      <Card>
        <div className="toolbar" style={{ flexWrap: "wrap", gap: 8 }}>
          <select className="select" value={filterMode} onChange={(e) => setFilterMode(e.target.value as FilterMode)}>
            <option value="all">All</option>
            <option value="overdue">Overdue</option>
            <option value="today">Due today</option>
            <option value="week">Due this week</option>
          </select>
          <select className="select" value={groupBy} onChange={(e) => setGroupBy(e.target.value as GroupBy)}>
            <option value="status">Group by status</option>
            <option value="priority">Group by priority</option>
            <option value="project">Group by project</option>
          </select>
          <select className="select" value={sortBy} onChange={(e) => setSortBy(e.target.value as SortBy)}>
            <option value="dueDate">Sort by due date</option>
            <option value="priority">Sort by priority</option>
          </select>
        </div>
      </Card>

      <Card>
        {Object.entries(groups).map(([groupName, groupTasks]) => (
          <div key={groupName} style={{ marginBottom: 24 }}>
            <SectionTitle>{groupName} ({groupTasks.length})</SectionTitle>
            {groupTasks.map((task) => (
              <article key={task.id} className="task-card">
                <div className="task-row">
                  <div>
                    <div className="row" style={{ justifyContent: "flex-start", gap: 8 }}>
                      <span className="tag">{task.code}</span>
                      <StatusBadge status={task.status} />
                      <PriorityBadge priority={task.priority} />
                    </div>
                    <h3 className="task-title">{task.title}</h3>
                  </div>
                  <div className="icon-badge">{task.progress}%</div>
                </div>
                <div className="task-meta">
                  <span>{projects.find((p) => p.id === task.projectId)?.name}</span>
                  <span>Due {formatDate(task.dueDate)}</span>
                  <span>{task.actualHours}/{task.estimateHours}h</span>
                </div>
                <div className="row" style={{ marginTop: 8, justifyContent: "space-between" }}>
                  <select className="select" style={{ maxWidth: 160 }}
                    onChange={(e) => { if (e.target.value) handleQuickStatus(task.id, e.target.value); }}>
                    <option value="">Change status</option>
                    <option value="Backlog">Backlog</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Review">Review</option>
                    <option value="Done">Done</option>
                  </select>
                  <ProgressBar value={task.progress} />
                </div>
              </article>
            ))}
          </div>
        ))}
        {filtered.length === 0 && <p className="muted">No tasks match the current filter.</p>}
      </Card>
    </>
  );
}
