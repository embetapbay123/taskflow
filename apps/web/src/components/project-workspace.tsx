"use client";

import { useMemo, useState } from "react";
import { formatDate, t } from "@/lib/utils";
import { useLocale } from "@/components/app-shell";
import { Card, PriorityBadge, ProgressBar, SectionTitle, StatusBadge } from "@/components/ui";
import type { Project, Task, TaskStatus, User } from "@/lib/types";

type ViewMode = "list" | "board" | "timeline";

type StatusOption = {
  id: string;
  name: TaskStatus;
  color?: string | null;
};

export function ProjectWorkspace({
  project,
  tasks,
  users,
  statusOptions,
  currentUserId
}: {
  project: Project;
  tasks: Task[];
  users: User[];
  statusOptions: StatusOption[];
  currentUserId: string;
}) {
  const [view, setView] = useState<ViewMode>("list");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"All" | TaskStatus>("All");
  const [localTasks, setLocalTasks] = useState(tasks);
  const [selectedTaskId, setSelectedTaskId] = useState(tasks[0]?.id ?? "");
  const { locale } = useLocale();

  const filtered = useMemo(() => {
    return localTasks.filter((task) => {
      const term = `${task.code} ${task.title} ${users.find((item) => item.id === task.assigneeId)?.name ?? ""}`.toLowerCase();
      const searchOk = term.includes(search.toLowerCase());
      const statusOk = status === "All" || task.status === status;
      return searchOk && statusOk;
    });
  }, [localTasks, search, status, users]);

  const selectedTask = localTasks.find((task) => task.id === selectedTaskId) ?? filtered[0] ?? localTasks[0];

  async function handleStatusChange(taskId: string, nextStatusId: string) {
    await fetch(`/api/tasks/${taskId}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ statusId: nextStatusId })
    });

    const targetStatus = statusOptions.find((item) => item.id === nextStatusId);
    if (!targetStatus) {
      return;
    }

    setLocalTasks((current) =>
      current.map((task) =>
        task.id === taskId
          ? {
              ...task,
              status: targetStatus.name,
              progress: targetStatus.name === "Done" ? 100 : task.progress
            }
          : task
      )
    );
  }

  async function handleAddComment(taskId: string, content: string) {
    if (!content.trim()) {
      return;
    }

    await fetch(`/api/tasks/${taskId}/comments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ content })
    });

    setLocalTasks((current) =>
      current.map((task) =>
        task.id === taskId
          ? {
              ...task,
              comments: [
                ...task.comments,
                {
                  id: `local-${Date.now()}`,
                  authorId: currentUserId,
                  content,
                  createdAt: new Date().toISOString()
                }
              ]
            }
          : task
      )
    );
  }

  async function handleAddTimeLog(taskId: string, hours: number, description: string, loggedDate: string) {
    if (!hours || hours <= 0 || !loggedDate) {
      return;
    }

    await fetch(`/api/tasks/${taskId}/time-logs`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ hours, description, loggedDate })
    });

    setLocalTasks((current) =>
      current.map((task) =>
        task.id === taskId
          ? {
              ...task,
              actualHours: task.actualHours + hours,
              timeLogs: [
                {
                  id: `time-${Date.now()}`,
                  userId: currentUserId,
                  hours,
                  description,
                  loggedDate: new Date(loggedDate).toISOString()
                },
                ...task.timeLogs
              ]
            }
          : task
      )
    );
  }

  async function handleAddDependency(taskId: string, dependsOnTaskId: string) {
    if (!dependsOnTaskId) {
      return;
    }

    await fetch(`/api/tasks/${taskId}/dependencies`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ dependsOnTaskId })
    });

    setLocalTasks((current) =>
      current.map((task) =>
        task.id === taskId && !task.dependencies.includes(dependsOnTaskId)
          ? {
              ...task,
              dependencies: [...task.dependencies, dependsOnTaskId]
            }
          : task
      )
    );
  }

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
                <TaskListCard
                  key={task.id}
                  task={task}
                  users={users}
                  statusOptions={statusOptions}
                  onStatusChange={handleStatusChange}
                  onSelect={() => setSelectedTaskId(task.id)}
                  isSelected={selectedTask?.id === task.id}
                />
              ))}
            </div>
            <TaskDetail
              task={selectedTask}
              tasks={localTasks}
              users={users}
              currentUserId={currentUserId}
              onAddComment={handleAddComment}
              onAddTimeLog={handleAddTimeLog}
              onAddDependency={handleAddDependency}
            />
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
                    <TaskListCard
                      key={task.id}
                      task={task}
                      users={users}
                      compact
                      statusOptions={statusOptions}
                      onStatusChange={handleStatusChange}
                      onSelect={() => setSelectedTaskId(task.id)}
                      isSelected={selectedTask?.id === task.id}
                    />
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

function TaskListCard({
  task,
  users,
  compact = false,
  statusOptions,
  onStatusChange,
  onSelect,
  isSelected
}: {
  task: Task;
  users: User[];
  compact?: boolean;
  statusOptions: StatusOption[];
  onStatusChange: (taskId: string, statusId: string) => Promise<void>;
  onSelect: () => void;
  isSelected: boolean;
}) {
  const assignee = users.find((user) => user.id === task.assigneeId);
  return (
    <article
      className="task-card"
      onClick={onSelect}
      style={{ cursor: "pointer", outline: isSelected ? "2px solid rgba(13,107,99,0.25)" : undefined }}
    >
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
        <span>
          {task.checklistDone}/{task.checklistTotal} checklist
        </span>
        <span>
          {task.actualHours}/{task.estimateHours}h
        </span>
      </div>
      <div className="row" style={{ marginTop: 12, justifyContent: "space-between" }}>
        <select
          className="select"
          value={statusOptions.find((item) => item.name === task.status)?.id}
          onClick={(event) => event.stopPropagation()}
          onChange={(event) => void onStatusChange(task.id, event.target.value)}
        >
          {statusOptions.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </div>
      <div style={{ marginTop: 12 }}>
        <ProgressBar value={task.progress} />
      </div>
    </article>
  );
}

function TaskDetail({
  task,
  tasks,
  users,
  currentUserId,
  onAddComment,
  onAddTimeLog,
  onAddDependency
}: {
  task?: Task;
  tasks: Task[];
  users: User[];
  currentUserId: string;
  onAddComment: (taskId: string, content: string) => Promise<void>;
  onAddTimeLog: (taskId: string, hours: number, description: string, loggedDate: string) => Promise<void>;
  onAddDependency: (taskId: string, dependsOnTaskId: string) => Promise<void>;
}) {
  const [commentDraft, setCommentDraft] = useState("");
  const [hoursDraft, setHoursDraft] = useState("1");
  const [timeLogDraft, setTimeLogDraft] = useState("");
  const [logDateDraft, setLogDateDraft] = useState("2026-05-31");
  const [dependencyDraft, setDependencyDraft] = useState("");

  if (!task) {
    return (
      <div className="mini-card">
        <p className="muted" style={{ margin: 0 }}>
          No task matched the current filter.
        </p>
      </div>
    );
  }

  const assignee = users.find((user) => user.id === task.assigneeId);
  const availableDependencies = tasks.filter(
    (item) => item.id !== task.id && !task.dependencies.includes(item.id)
  );

  return (
    <div className="stack-sm">
      <Card>
        <SectionTitle>Task detail</SectionTitle>
        <h4 style={{ margin: "0 0 8px" }}>{task.title}</h4>
        <p className="muted">{task.description}</p>
        <div className="pill-row">
          <div className="mini-card">
            <strong>Owner</strong>
            <div className="muted" style={{ marginTop: 6 }}>
              {assignee?.name}
            </div>
          </div>
          <div className="mini-card">
            <strong>Schedule</strong>
            <div className="muted" style={{ marginTop: 6 }}>
              {formatDate(task.startDate)} - {formatDate(task.dueDate)}
            </div>
          </div>
          <div className="mini-card">
            <strong>Dependencies</strong>
            <div className="muted" style={{ marginTop: 6 }}>
              {task.dependencies.length} linked
            </div>
          </div>
          <div className="mini-card">
            <strong>Logged time</strong>
            <div className="muted" style={{ marginTop: 6 }}>
              {task.actualHours}h
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <SectionTitle>Add comment</SectionTitle>
        <div className="stack-sm">
          <textarea
            className="input"
            value={commentDraft}
            onChange={(event) => setCommentDraft(event.target.value)}
            placeholder="Viết cập nhật hoặc @mention đồng đội"
            style={{ minHeight: 88, paddingTop: 12 }}
          />
          <button
            type="button"
            className="button"
            onClick={async () => {
              await onAddComment(task.id, commentDraft);
              setCommentDraft("");
            }}
          >
            Gửi bình luận
          </button>
        </div>
        <div className="divider" />
        {task.comments.length === 0 && <p className="muted">Chưa có bình luận mới.</p>}
        {task.comments.map((comment) => (
          <div key={comment.id} className="comment-row" style={{ alignItems: "flex-start" }}>
            <span className="avatar">{users.find((user) => user.id === comment.authorId)?.name.slice(0, 1)}</span>
            <div>
              <strong>
                {users.find((user) => user.id === comment.authorId)?.name}
                {comment.authorId === currentUserId ? " (Bạn)" : ""}
              </strong>
              <div className="muted">{comment.content}</div>
            </div>
          </div>
        ))}
      </Card>

      <Card>
        <SectionTitle>Time logs</SectionTitle>
        <div className="project-grid">
          <input
            className="input"
            type="number"
            min="0.5"
            step="0.5"
            value={hoursDraft}
            onChange={(event) => setHoursDraft(event.target.value)}
            placeholder="Số giờ"
          />
          <input
            className="input"
            type="date"
            value={logDateDraft}
            onChange={(event) => setLogDateDraft(event.target.value)}
          />
          <input
            className="input"
            value={timeLogDraft}
            onChange={(event) => setTimeLogDraft(event.target.value)}
            placeholder="Mô tả công việc đã làm"
          />
          <button
            type="button"
            className="button"
            onClick={async () => {
              await onAddTimeLog(task.id, Number(hoursDraft), timeLogDraft, logDateDraft);
              setTimeLogDraft("");
              setHoursDraft("1");
            }}
          >
            Log time
          </button>
        </div>
        <div className="divider" />
        {task.timeLogs.length === 0 && <p className="muted">Chưa có time log.</p>}
        {task.timeLogs.map((entry) => (
          <div key={entry.id} className="activity-row">
            <span className="tag">{entry.hours}h</span>
            <span>{formatDate(entry.loggedDate.slice(0, 10))}</span>
            <span className="muted">{entry.description || "Không có mô tả"}</span>
          </div>
        ))}
      </Card>

      <Card>
        <SectionTitle>Dependencies</SectionTitle>
        <div className="row">
          <select
            className="select"
            value={dependencyDraft}
            onChange={(event) => setDependencyDraft(event.target.value)}
            style={{ flex: 1 }}
          >
            <option value="">Chọn task phụ thuộc</option>
            {availableDependencies.map((dependency) => (
              <option key={dependency.id} value={dependency.id}>
                {dependency.code} · {dependency.title}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="button"
            onClick={async () => {
              await onAddDependency(task.id, dependencyDraft);
              setDependencyDraft("");
            }}
          >
            Link dependency
          </button>
        </div>
        <div className="divider" />
        {task.dependencies.length === 0 && <p className="muted">Chưa có dependency.</p>}
        {task.dependencies.map((dependencyId) => {
          const dependency = tasks.find((item) => item.id === dependencyId);
          return (
            <div key={dependencyId} className="activity-row">
              <span className="legend-dot" style={{ background: "var(--warning)" }} />
              <span>{dependency?.code}</span>
              <span className="muted">{dependency?.title}</span>
            </div>
          );
        })}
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
