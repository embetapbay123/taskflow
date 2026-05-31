"use client";

import { useMemo, useState } from "react";
import { createProjectDocumentAction, updateProjectDocumentAction } from "@/app/actions";
import { formatDate, t } from "@/lib/utils";
import { useLocale } from "@/components/app-shell";
import { Card, PriorityBadge, ProgressBar, SectionTitle, StatusBadge } from "@/components/ui";
import type { Project, ProjectDocument, Task, TaskStatus, User } from "@/lib/types";

type ViewMode = "list" | "board" | "timeline";

type StatusOption = {
  id: string;
  name: TaskStatus;
  color?: string | null;
};

export function ProjectWorkspace({
  project,
  tasks,
  documents,
  users,
  statusOptions,
  currentUserId
}: {
  project: Project;
  tasks: Task[];
  documents: ProjectDocument[];
  users: User[];
  statusOptions: StatusOption[];
  currentUserId: string;
}) {
  const [view, setView] = useState<ViewMode>("list");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"All" | TaskStatus>("All");
  const [localTasks, setLocalTasks] = useState(tasks);
  const [selectedTaskId, setSelectedTaskId] = useState(tasks[0]?.id ?? "");
  const [selectedDocumentId, setSelectedDocumentId] = useState(documents[0]?.id ?? "");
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
  const selectedDocument = documents.find((document) => document.id === selectedDocumentId) ?? documents[0];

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

  async function handleAddAttachment(
    taskId: string,
    payload: {
      name: string;
      kind: "FILE" | "IMAGE" | "LINK";
      url: string;
      mimeType: string;
      sizeBytes: number;
    }
  ) {
    if (!payload.name.trim() || !payload.url.trim()) {
      return;
    }

    await fetch(`/api/tasks/${taskId}/attachments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    setLocalTasks((current) =>
      current.map((task) =>
        task.id === taskId
          ? {
              ...task,
              attachments: [
                {
                  id: `attachment-${Date.now()}`,
                  name: payload.name,
                  kind: payload.kind,
                  url: payload.url,
                  mimeType: payload.mimeType,
                  sizeBytes: payload.sizeBytes,
                  uploadedById: currentUserId,
                  createdAt: new Date().toISOString()
                },
                ...task.attachments
              ]
            }
          : task
      )
    );
  }

  return (
    <div className="page-grid">
      <Card>
        <div className="toolbar">
          <div>
            <SectionTitle>Project documents</SectionTitle>
            <p className="muted" style={{ margin: "8px 0 0" }}>
              Foundation cho wiki/workdoc trong project, co linked task va revision history de tiep tuc mo rong collaboration.
            </p>
          </div>
        </div>

        <div className="split-grid">
          <div className="stack-sm">
            <form action={createProjectDocumentAction} className="stack-sm">
              <input type="hidden" name="projectId" value={project.id} />
              <input type="hidden" name="ownerId" value={currentUserId} />
              <input className="input" name="title" placeholder="Tên document" />
              <input className="input" name="summary" placeholder="Tóm tắt ngắn" />
              <select className="select" name="linkedTaskId" defaultValue="">
                <option value="">Không link task</option>
                {localTasks.map((task) => (
                  <option key={task.id} value={task.id}>
                    {task.code} · {task.title}
                  </option>
                ))}
              </select>
              <select className="select" name="status" defaultValue="DRAFT">
                <option value="DRAFT">DRAFT</option>
                <option value="PUBLISHED">PUBLISHED</option>
                <option value="ARCHIVED">ARCHIVED</option>
              </select>
              <textarea
                className="input"
                name="content"
                placeholder="Ghi release notes, wiki, handoff hoặc workdoc ở đây"
                style={{ minHeight: 132, paddingTop: 12 }}
              />
              <button className="button" type="submit">
                Tạo document
              </button>
            </form>

            <div className="divider" />

            {documents.length === 0 ? <p className="muted">Chưa có document nào trong project.</p> : null}
            {documents.map((document) => (
              <button
                key={document.id}
                type="button"
                className="task-card"
                onClick={() => setSelectedDocumentId(document.id)}
                style={{
                  textAlign: "left",
                  outline: selectedDocument?.id === document.id ? "2px solid rgba(13,107,99,0.25)" : undefined
                }}
              >
                <div className="row">
                  <strong>{document.title}</strong>
                  <span className="tag">{document.status}</span>
                </div>
                <div className="muted" style={{ marginTop: 6 }}>{document.summary || "No summary"}</div>
                <div className="task-meta" style={{ marginTop: 10 }}>
                  <span>v{document.version}</span>
                  <span>{document.linkedTaskId ? "Linked task" : "Project scope"}</span>
                  <span>{new Date(document.updatedAt).toLocaleDateString("vi-VN")}</span>
                </div>
              </button>
            ))}
          </div>

          <div className="stack-sm">
            {selectedDocument ? (
              <>
                <form action={updateProjectDocumentAction} className="stack-sm" key={selectedDocument.id}>
                  <input type="hidden" name="documentId" value={selectedDocument.id} />
                  <input type="hidden" name="projectId" value={project.id} />
                  <input type="hidden" name="editedById" value={currentUserId} />
                  <input className="input" name="title" defaultValue={selectedDocument.title} />
                  <input className="input" name="summary" defaultValue={selectedDocument.summary} />
                  <select className="select" name="linkedTaskId" defaultValue={selectedDocument.linkedTaskId}>
                    <option value="">Không link task</option>
                    {localTasks.map((task) => (
                      <option key={task.id} value={task.id}>
                        {task.code} · {task.title}
                      </option>
                    ))}
                  </select>
                  <select className="select" name="status" defaultValue={selectedDocument.status}>
                    <option value="DRAFT">DRAFT</option>
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
                  <textarea
                    className="input"
                    name="content"
                    defaultValue={selectedDocument.content}
                    style={{ minHeight: 180, paddingTop: 12 }}
                  />
                  <button className="button" type="submit">
                    Cập nhật document
                  </button>
                </form>

                <Card>
                  <SectionTitle>Revision history</SectionTitle>
                  {selectedDocument.revisions.map((revision) => (
                    <div key={revision.id} className="task-card">
                      <div className="row">
                        <strong>Version {revision.version}</strong>
                        <span className="tag">{users.find((user) => user.id === revision.editedById)?.name ?? "Unknown"}</span>
                      </div>
                      <div className="muted" style={{ marginTop: 6 }}>{revision.summary || revision.title}</div>
                      <div className="task-meta" style={{ marginTop: 10 }}>
                        <span>{new Date(revision.createdAt).toLocaleString("vi-VN")}</span>
                      </div>
                    </div>
                  ))}
                </Card>
              </>
            ) : (
              <div className="mini-card">
                <p className="muted" style={{ margin: 0 }}>Chọn một document để xem và cập nhật nội dung.</p>
              </div>
            )}
          </div>
        </div>
      </Card>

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
              onAddAttachment={handleAddAttachment}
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
  onAddAttachment,
  onAddTimeLog,
  onAddDependency
}: {
  task?: Task;
  tasks: Task[];
  users: User[];
  currentUserId: string;
  onAddComment: (taskId: string, content: string) => Promise<void>;
  onAddAttachment: (
    taskId: string,
    payload: {
      name: string;
      kind: "FILE" | "IMAGE" | "LINK";
      url: string;
      mimeType: string;
      sizeBytes: number;
    }
  ) => Promise<void>;
  onAddTimeLog: (taskId: string, hours: number, description: string, loggedDate: string) => Promise<void>;
  onAddDependency: (taskId: string, dependsOnTaskId: string) => Promise<void>;
}) {
  const [commentDraft, setCommentDraft] = useState("");
  const [attachmentNameDraft, setAttachmentNameDraft] = useState("");
  const [attachmentKindDraft, setAttachmentKindDraft] = useState<"FILE" | "IMAGE" | "LINK">("LINK");
  const [attachmentUrlDraft, setAttachmentUrlDraft] = useState("");
  const [attachmentMimeDraft, setAttachmentMimeDraft] = useState("");
  const [attachmentSizeDraft, setAttachmentSizeDraft] = useState("0");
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
        <SectionTitle>Attachments</SectionTitle>
        <div className="project-grid">
          <input
            className="input"
            value={attachmentNameDraft}
            onChange={(event) => setAttachmentNameDraft(event.target.value)}
            placeholder="Tên file/link"
          />
          <select
            className="select"
            value={attachmentKindDraft}
            onChange={(event) => setAttachmentKindDraft(event.target.value as "FILE" | "IMAGE" | "LINK")}
          >
            <option value="LINK">LINK</option>
            <option value="FILE">FILE</option>
            <option value="IMAGE">IMAGE</option>
          </select>
          <input
            className="input"
            value={attachmentUrlDraft}
            onChange={(event) => setAttachmentUrlDraft(event.target.value)}
            placeholder="URL hoặc file reference"
          />
          <input
            className="input"
            value={attachmentMimeDraft}
            onChange={(event) => setAttachmentMimeDraft(event.target.value)}
            placeholder="MIME type (optional)"
          />
          <input
            className="input"
            type="number"
            min="0"
            value={attachmentSizeDraft}
            onChange={(event) => setAttachmentSizeDraft(event.target.value)}
            placeholder="Size bytes"
          />
          <button
            type="button"
            className="button"
            onClick={async () => {
              await onAddAttachment(task.id, {
                name: attachmentNameDraft,
                kind: attachmentKindDraft,
                url: attachmentUrlDraft,
                mimeType: attachmentMimeDraft,
                sizeBytes: Number(attachmentSizeDraft) || 0
              });
              setAttachmentNameDraft("");
              setAttachmentUrlDraft("");
              setAttachmentMimeDraft("");
              setAttachmentSizeDraft("0");
            }}
          >
            Add attachment
          </button>
        </div>
        <div className="divider" />
        {task.attachments.length === 0 && <p className="muted">Chưa có attachment.</p>}
        {task.attachments.map((attachment) => (
          <div key={attachment.id} className="task-card">
            <div className="row">
              <strong>{attachment.name}</strong>
              <span className="tag">{attachment.kind}</span>
            </div>
            <div className="task-meta" style={{ marginTop: 10 }}>
              <span>{attachment.mimeType || "N/A"}</span>
              <span>{attachment.sizeBytes > 0 ? `${attachment.sizeBytes} bytes` : "No size"}</span>
              <span>{users.find((user) => user.id === attachment.uploadedById)?.name ?? "Unknown"}</span>
            </div>
            <a href={attachment.url} target="_blank" rel="noreferrer" className="nav-link" style={{ display: "inline-flex", marginTop: 10 }}>
              Mở attachment
            </a>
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
