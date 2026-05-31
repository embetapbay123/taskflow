"use client";

import { useMemo, useState } from "react";
import { getTasksByProject, getUser, t, formatDate } from "@/lib/utils";
import { useLocale } from "@/components/app-shell";
import { Card, PriorityBadge, ProgressBar, SectionTitle, StatusBadge } from "@/components/ui";
import type { Project, Task, TaskStatus } from "@/lib/types";

type ViewMode = "list" | "board" | "timeline";

export function ProjectWorkspace({ project }: { project: Project }) {
  const [view, setView] = useState<ViewMode>("list");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"All" | TaskStatus>("All");
  const { locale } = useLocale();

  const projectTasks = useMemo(() => getTasksByProject(project.id), [project.id]);
  const filtered = useMemo(() => {
    return projectTasks.filter((task) => {
      const term = `${task.code} ${task.title} ${getUser(task.assigneeId)?.name ?? ""}`.toLowerCase();
      const searchOk = term.includes(search.toLowerCase());
      const statusOk = status === "All" || task.status === status;
      return searchOk && statusOk;
    });
  }, [projectTasks, search, status]);

  const selectedTask = filtered[0] ?? projectTasks[0];

  return (
    <div className="page-grid">
      <Card>
        <div className="toolbar">
          <div className="row">
            <input
              className="input"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t(locale, "search")}
              style={{ minWidth: 280 }}
            />
            <select
              className="select"
              value={status}
              onChange={(event) => setStatus(event.target.value as "All" | TaskStatus)}
            >
              <option value="All">All status</option>
              {project.statuses.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div className="row">
            {(["list", "board", "timeline"] as ViewMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                className={`ghost-button ${view === mode ? "active" : ""}`}
                onClick={() => setView(mode)}
              >
                {t(locale, mode)}
              </button>
            ))}
          </div>
        </div>

        {view === "list" && (
          <div className="split-grid">
            <div className="stack-sm">
              {filtered.map((task) => (
                <TaskListCard key={task.id} task={task} />
              ))}
            </div>
            <TaskDetail task={selectedTask} />
          </div>
        )}

        {view === "board" && (
          <div className="board-grid">
            {project.statuses.map((lane) => (
              <div key={lane} className="column-card">
                <div className="toolbar">
                  <strong>{lane}</strong>
                  <span className="tag">{filtered.filter((task) => task.status === lane).length}</span>
                </div>
                {filtered
                  .filter((task) => task.status === lane)
                  .map((task) => (
                    <TaskListCard key={task.id} task={task} compact />
                  ))}
              </div>
            ))}
          </div>
        )}

        {view === "timeline" && (
          <div className="timeline">
            {filtered.map((task, index) => (
              <div key={task.id} className="timeline-row">
                <div className="timeline-label">
                  <strong>{task.code}</strong>
                  <div className="muted">{task.title}</div>
                </div>
                <div className="timeline-track">
                  <div
                    className="timeline-fill"
                    style={{
                      left: `${index * 8}%`,
                      width: `${Math.max(task.progress, 18)}%`
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

function TaskListCard({ task, compact = false }: { task: Task; compact?: boolean }) {
  const assignee = getUser(task.assigneeId);
  return (
    <article className="task-card">
      <div className="task-row">
        <div>
          <div className="row" style={{ justifyContent: "flex-start", gap: 8 }}>
            <span className="tag">{task.code}</span>
            <StatusBadge status={task.status} />
          </div>
          <h4 className="task-title">{task.title}</h4>
          {!compact && <p className="muted" style={{ margin: "0 0 10px" }}>{task.description}</p>}
        </div>
        <PriorityBadge priority={task.priority} />
      </div>
      <div className="task-meta">
        <span>{assignee?.name}</span>
        <span>Due {formatDate(task.dueDate)}</span>
        <span>{task.checklistDone}/{task.checklistTotal} checklist</span>
        <span>{task.actualHours}/{task.estimateHours}h</span>
      </div>
      <div style={{ marginTop: 12 }}>
        <ProgressBar value={task.progress} />
      </div>
    </article>
  );
}

function TaskDetail({ task }: { task?: Task }) {
  if (!task) {
    return (
      <div className="mini-card">
        <p className="muted" style={{ margin: 0 }}>No task matched the current filter.</p>
      </div>
    );
  }

  const assignee = getUser(task.assigneeId);
  return (
    <div className="stack-sm">
      <Card>
        <SectionTitle>Task detail</SectionTitle>
        <h4 style={{ margin: "0 0 8px" }}>{task.title}</h4>
        <p className="muted">{task.description}</p>
        <div className="pill-row">
          <div className="mini-card">
            <strong>Owner</strong>
            <div className="muted" style={{ marginTop: 6 }}>{assignee?.name}</div>
          </div>
          <div className="mini-card">
            <strong>Schedule</strong>
            <div className="muted" style={{ marginTop: 6 }}>
              {formatDate(task.startDate)} - {formatDate(task.dueDate)}
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <SectionTitle>Comments</SectionTitle>
        {task.comments.length === 0 && <p className="muted">Chưa có bình luận mới.</p>}
        {task.comments.map((comment) => (
          <div key={comment.id} className="comment-row" style={{ alignItems: "flex-start" }}>
            <span className="avatar">{getUser(comment.authorId)?.name.slice(0, 1)}</span>
            <div>
              <strong>{getUser(comment.authorId)?.name}</strong>
              <div className="muted">{comment.content}</div>
            </div>
          </div>
        ))}
      </Card>

      <Card>
        <SectionTitle>Activity log</SectionTitle>
        {task.activities.length === 0 && <p className="muted">Chưa có activity mới.</p>}
        {task.activities.map((activity) => (
          <div key={activity.id} className="activity-row" style={{ alignItems: "center" }}>
            <span className="legend-dot" style={{ background: "var(--brand)" }} />
            <span>{activity.content}</span>
          </div>
        ))}
      </Card>
    </div>
  );
}

