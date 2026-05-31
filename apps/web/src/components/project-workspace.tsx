"use client";

import { useMemo, useState } from "react";
import { createProjectDocumentAction, updateProjectDocumentAction } from "@/app/actions";
import { formatDate, t } from "@/lib/utils";
import { useLocale } from "@/components/app-shell";
import { Card, PriorityBadge, ProgressBar, SectionTitle, StatusBadge } from "@/components/ui";
import { TaskDetailPanel } from "@/components/task-detail-panel";
import { GanttView } from "@/components/gantt-view";
import { SortableList, KanbanColumn, KanbanCard } from "@/components/dnd";
import type {
  Priority,
  Project,
  ProjectDocument,
  Task,
  TaskStatus,
  TaskTemplate,
  User
} from "@/lib/types";

type ViewMode = "list" | "board" | "timeline" | "gantt";

type StatusOption = {
  id: string;
  name: TaskStatus;
  color?: string | null;
};

export function ProjectWorkspace({
  project,
  tasks,
  documents,
  taskTemplates,
  users,
  statusOptions,
  currentUserId
}: {
  project: Project;
  tasks: Task[];
  documents: ProjectDocument[];
  taskTemplates: TaskTemplate[];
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
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);
  const [bulkStatusId, setBulkStatusId] = useState("");
  const [bulkAssigneeId, setBulkAssigneeId] = useState("");
  const [bulkPriority, setBulkPriority] = useState<"" | Priority>("");
  const { locale } = useLocale();

  const visibleRootTasks = useMemo(() => {
    return localTasks.filter((task) => {
      if (task.parentTaskId) {
        return false;
      }
      const term = `${task.code} ${task.title} ${users.find((item) => item.id === task.assigneeId)?.name ?? ""}`.toLowerCase();
      const searchOk = term.includes(search.toLowerCase());
      const statusOk = status === "All" || task.status === status;
      return searchOk && statusOk;
    });
  }, [localTasks, search, status, users]);

  const selectedTask = localTasks.find((task) => task.id === selectedTaskId) ?? visibleRootTasks[0] ?? localTasks[0];
  const selectedDocument = documents.find((document) => document.id === selectedDocumentId) ?? documents[0];

  function updateLocalTask(taskId: string, updater: (task: Task) => Task) {
    setLocalTasks((current) => current.map((task) => (task.id === taskId ? updater(task) : task)));
  }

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

    updateLocalTask(taskId, (task) => ({
      ...task,
      status: targetStatus.name,
      progress: targetStatus.name === "Done" ? 100 : task.progress
    }));
  }

  async function handleBulkUpdate() {
    if (selectedTaskIds.length === 0) {
      return;
    }

    await fetch("/api/tasks/bulk", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        taskIds: selectedTaskIds,
        statusId: bulkStatusId || undefined,
        assigneeId: bulkAssigneeId || undefined,
        priority: bulkPriority || undefined
      })
    });

    const targetStatus = statusOptions.find((item) => item.id === bulkStatusId);
    setLocalTasks((current) =>
      current.map((task) =>
        selectedTaskIds.includes(task.id)
          ? {
              ...task,
              status: targetStatus?.name ?? task.status,
              assigneeId: bulkAssigneeId || task.assigneeId,
              priority: bulkPriority || task.priority,
              progress: targetStatus?.name === "Done" ? 100 : task.progress
            }
          : task
      )
    );
    setSelectedTaskIds([]);
    setBulkStatusId("");
    setBulkAssigneeId("");
    setBulkPriority("");
  }

  async function handleDragEnd(activeId: string, overId: string) {
    const isSameColumn = statusOptions.some((col) => col.name === overId);
    if (!isSameColumn) return;
    const task = localTasks.find((t) => t.id === activeId);
    if (!task || task.status === overId) return;
    const targetStatus = statusOptions.find((s) => s.name === overId);
    if (targetStatus) {
      await handleStatusChange(activeId, targetStatus.id);
    }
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
            {(["list", "board", "gantt"] as ViewMode[]).map((mode) => (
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

        <Card>
          <div className="toolbar">
            <div>
              <SectionTitle>Task templates</SectionTitle>
              <p className="muted" style={{ margin: "8px 0 0" }}>
                Reusable playbooks cho onboarding, recurring operations va handoff tasks.
              </p>
            </div>
            <span className="tag">{taskTemplates.length} templates</span>
          </div>
          <div className="board-grid">
            {taskTemplates.map((template) => (
              <div key={template.id} className="column-card">
                <div className="row">
                  <strong>{template.title}</strong>
                  <PriorityBadge priority={template.priority} />
                </div>
                <p className="muted" style={{ margin: "8px 0 12px" }}>{template.description || "No description"}</p>
                <div className="task-meta">
                  <span>{template.estimateHours}h</span>
                  <span>{template.recurringPattern || "One-off"}</span>
                  <span>{template.checklistItems.length} checklist</span>
                </div>
                <div className="pill-row" style={{ marginTop: 12 }}>
                  {template.tags.map((tag) => (
                    <span key={tag} className="tag">{tag}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="toolbar">
            <div>
              <SectionTitle>Bulk actions</SectionTitle>
              <p className="muted" style={{ margin: "8px 0 0" }}>
                Chọn nhiều task để đổi assignee, priority hoặc status cùng lúc.
              </p>
            </div>
            <span className="tag">{selectedTaskIds.length} selected</span>
          </div>
          <div className="project-grid">
            <select className="select" value={bulkStatusId} onChange={(event) => setBulkStatusId(event.target.value)}>
              <option value="">Giữ nguyên status</option>
              {statusOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </select>
            <select className="select" value={bulkAssigneeId} onChange={(event) => setBulkAssigneeId(event.target.value)}>
              <option value="">Giữ nguyên assignee</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
            <select
              className="select"
              value={bulkPriority}
              onChange={(event) => setBulkPriority(event.target.value as "" | Priority)}
            >
              <option value="">Giữ nguyên priority</option>
              <option value="Urgent">Urgent</option>
              <option value="High">High</option>
              <option value="Normal">Normal</option>
              <option value="Low">Low</option>
            </select>
            <button type="button" className="button" onClick={() => void handleBulkUpdate()}>
              Áp dụng bulk update
            </button>
          </div>
        </Card>

        {view === "list" && (
          <div className="split-grid">
            <div className="stack-sm">
              {visibleRootTasks.map((task) => (
                <TaskListCard
                  key={task.id}
                  task={task}
                  users={users}
                  statusOptions={statusOptions}
                  onStatusChange={handleStatusChange}
                  onSelect={() => setSelectedTaskId(task.id)}
                  isSelected={selectedTask?.id === task.id}
                  isChecked={selectedTaskIds.includes(task.id)}
                  onToggleChecked={() =>
                    setSelectedTaskIds((current) =>
                      current.includes(task.id) ? current.filter((id) => id !== task.id) : [...current, task.id]
                    )
                  }
                />
              ))}
            </div>
            <TaskDetailPanel
              task={selectedTask}
              tasks={localTasks}
              users={users}
              currentUserId={currentUserId}
              onUpdateTask={updateLocalTask}
            />
          </div>
        )}

        {view === "board" && (
          <div style={{ display: "flex", gap: 12, overflowX: "auto", minHeight: 300 }}>
            {project.statuses.map((lane) => {
              const laneTasks = visibleRootTasks.filter((task) => task.status === lane);
              return (
                <KanbanColumn key={lane} id={lane}>
                  <div className="column-card" style={{ minWidth: 260, maxWidth: 320 }}>
                    <div className="toolbar">
                      <strong>{lane}</strong>
                      <span className="tag">{laneTasks.length}</span>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "4px 0" }}>
                      <SortableList items={laneTasks.map((t) => t.id)} onDragEnd={handleDragEnd}>
                        {laneTasks.map((task) => (
                          <KanbanCard key={task.id} id={task.id}>
                            <TaskListCard
                              task={task}
                              users={users}
                              compact
                              statusOptions={statusOptions}
                              onStatusChange={handleStatusChange}
                              onSelect={() => setSelectedTaskId(task.id)}
                              isSelected={selectedTask?.id === task.id}
                              isChecked={selectedTaskIds.includes(task.id)}
                              onToggleChecked={() =>
                                setSelectedTaskIds((current) =>
                                  current.includes(task.id) ? current.filter((id) => id !== task.id) : [...current, task.id]
                                )
                              }
                            />
                          </KanbanCard>
                        ))}
                      </SortableList>
                    </div>
                  </div>
                </KanbanColumn>
              );
            })}
          </div>
        )}

        {view === "gantt" && (
          <GanttView tasks={visibleRootTasks} onSelectTask={(id) => setSelectedTaskId(id)} />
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
  isSelected,
  isChecked,
  onToggleChecked
}: {
  task: Task;
  users: User[];
  compact?: boolean;
  statusOptions: StatusOption[];
  onStatusChange: (taskId: string, statusId: string) => Promise<void>;
  onSelect: () => void;
  isSelected: boolean;
  isChecked: boolean;
  onToggleChecked: () => void;
}) {
  const assignee = users.find((user) => user.id === task.assigneeId);
  return (
    <article
      className="task-card"
      onClick={onSelect}
      style={{ cursor: "pointer", outline: isSelected ? "2px solid rgba(13,107,99,0.25)" : undefined }}
    >
      <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
        <input
          type="checkbox"
          checked={isChecked}
          onClick={(event) => event.stopPropagation()}
          onChange={onToggleChecked}
        />
        <div style={{ flex: 1 }}>
          <div className="row" style={{ justifyContent: "flex-start", gap: 8 }}>
            <span className="tag">{task.code}</span>
            <StatusBadge status={task.status} />
            {task.recurring ? <span className="tag">Recurring</span> : null}
            {task.sourceTemplateName ? <span className="tag">{task.sourceTemplateName}</span> : null}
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
        <span>{task.subtasks.length} subtasks</span>
        <span>
          {task.actualHours}/{task.estimateHours}h
        </span>
      </div>
      <div className="pill-row" style={{ marginTop: 10 }}>
        {task.tags.map((tag) => (
          <span key={tag} className="tag">{tag}</span>
        ))}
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


