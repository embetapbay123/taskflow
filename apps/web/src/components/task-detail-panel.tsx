"use client";

import { useState } from "react";
import { Card, PriorityBadge, SectionTitle, StatusBadge } from "@/components/ui";
import { RichTextEditor } from "@/components/rich-text-editor";
import { formatDate } from "@/lib/utils";
import type { Task, User } from "@/lib/types";

type Props = {
  task?: Task;
  tasks: Task[];
  users: User[];
  currentUserId: string;
  onUpdateTask: (taskId: string, updater: (task: Task) => Task) => void;
};

export function TaskDetailPanel({ task, tasks, users, currentUserId, onUpdateTask }: Props) {
  const [commentDraft, setCommentDraft] = useState("");
  const [descriptionDraft, setDescriptionDraft] = useState("");
  const [hoursDraft, setHoursDraft] = useState("1");
  const [timeLogDraft, setTimeLogDraft] = useState("");
  const [logDateDraft, setLogDateDraft] = useState(new Date().toISOString().slice(0, 10));
  const [dependencyDraft, setDependencyDraft] = useState("");
  const [checklistDraft, setChecklistDraft] = useState("");
  const [activeTab, setActiveTab] = useState<string>("details");
  const [attachmentNameDraft, setAttachmentNameDraft] = useState("");
  const [attachmentUrlDraft, setAttachmentUrlDraft] = useState("");

  if (!task) {
    return (
      <div className="mini-card">
        <p className="muted" style={{ margin: 0 }}>No task matched the current filter.</p>
      </div>
    );
  }

  const t = task;
  const assignee = users.find((u) => u.id === t.assigneeId);
  const tabs = ["details", "comments", "time", "attachments", "dependencies", "activity"];

  const handleSaveDescription = async () => {
    if (!descriptionDraft.trim()) return;
    await fetch(`/api/tasks/${t.id}/description`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ description: descriptionDraft })
    });
    onUpdateTask(t.id, (x) => ({ ...x, description: descriptionDraft }));
    setDescriptionDraft("");
  };

  const handleAddComment = async () => {
    if (!commentDraft.trim()) return;
    await fetch(`/api/tasks/${t.id}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: commentDraft })
    });
    onUpdateTask(t.id, (x) => ({
      ...x,
      comments: [...x.comments, { id: `local-${Date.now()}`, authorId: currentUserId, content: commentDraft, createdAt: new Date().toISOString() }]
    }));
    setCommentDraft("");
  };

  const handleAddTimeLog = async () => {
    const hours = Number(hoursDraft);
    if (!hours || hours <= 0 || !logDateDraft) return;
    await fetch(`/api/tasks/${t.id}/time-logs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hours, description: timeLogDraft, loggedDate: logDateDraft })
    });
    onUpdateTask(t.id, (x) => ({
      ...x,
      actualHours: x.actualHours + hours,
      timeLogs: [{ id: `time-${Date.now()}`, userId: currentUserId, hours, description: timeLogDraft, loggedDate: new Date(logDateDraft).toISOString() }, ...x.timeLogs]
    }));
    setHoursDraft("1");
    setTimeLogDraft("");
  };

  const handleAddDependency = async () => {
    if (!dependencyDraft) return;
    await fetch(`/api/tasks/${t.id}/dependencies`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dependsOnTaskId: dependencyDraft })
    });
    onUpdateTask(t.id, (x) => x.dependencies.includes(dependencyDraft) ? x : { ...x, dependencies: [...x.dependencies, dependencyDraft] });
    setDependencyDraft("");
  };

  const handleToggleChecklist = async (itemId: string) => {
    await fetch(`/api/tasks/${t.id}/checklist/${itemId}`, { method: "PATCH" });
    onUpdateTask(t.id, (x) => {
      const items = x.checklistItems.map((i) => i.id === itemId ? { ...i, isDone: !i.isDone } : i);
      return { ...x, checklistItems: items, checklistDone: items.filter((i) => i.isDone).length, checklistTotal: items.length };
    });
  };

  const handleAddChecklistItem = async () => {
    if (!checklistDraft.trim()) return;
    await fetch(`/api/tasks/${t.id}/checklist`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: checklistDraft })
    });
    onUpdateTask(t.id, (x) => {
      const items = [...x.checklistItems, { id: `check-${Date.now()}`, title: checklistDraft, isDone: false }];
      return { ...x, checklistItems: items, checklistDone: items.filter((i) => i.isDone).length, checklistTotal: items.length };
    });
    setChecklistDraft("");
  };

  const handleAddAttachment = async () => {
    if (!attachmentNameDraft.trim() || !attachmentUrlDraft.trim()) return;
    await fetch(`/api/tasks/${t.id}/attachments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: attachmentNameDraft, kind: "LINK", url: attachmentUrlDraft, mimeType: "", sizeBytes: 0 })
    });
    onUpdateTask(t.id, (x) => ({
      ...x,
      attachments: [{ id: `att-${Date.now()}`, name: attachmentNameDraft, kind: "LINK", url: attachmentUrlDraft, mimeType: "", sizeBytes: 0, uploadedById: currentUserId, createdAt: new Date().toISOString() }, ...x.attachments]
    }));
    setAttachmentNameDraft("");
    setAttachmentUrlDraft("");
  };

  return (
    <div className="stack-sm">
      <div className="toolbar" style={{ gap: 4 }}>
        {tabs.map((tab) => (
          <button key={tab} type="button" className={`ghost-button ${activeTab === tab ? "active" : ""}`} onClick={() => setActiveTab(tab)}>
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {activeTab === "details" && (
        <>
          <Card>
            <SectionTitle>{task.code}</SectionTitle>
            <h4 style={{ margin: "0 0 8px" }}>{task.title}</h4>
            <RichTextEditor value={descriptionDraft || task.description} onChange={setDescriptionDraft} placeholder="Edit description..." minHeight={100} />
            {descriptionDraft && (
              <div className="row" style={{ marginTop: 8 }}>
                <button type="button" className="button" onClick={() => void handleSaveDescription()}>Save</button>
                <button type="button" className="ghost-button" onClick={() => setDescriptionDraft("")}>Cancel</button>
              </div>
            )}
            <div className="pill-row" style={{ marginTop: 12 }}>
              <div className="mini-card"><strong>Owner</strong><div className="muted">{assignee?.name}</div></div>
              <div className="mini-card"><strong>Schedule</strong><div className="muted">{formatDate(task.startDate)} - {formatDate(task.dueDate)}</div></div>
              <div className="mini-card"><strong>Priority</strong><div className="muted"><PriorityBadge priority={task.priority} /></div></div>
              <div className="mini-card"><strong>Recurring</strong><div className="muted">{task.recurringPattern || "One-off"}</div></div>
            </div>
          </Card>

          <Card>
            <SectionTitle>Checklist ({task.checklistDone}/{task.checklistTotal})</SectionTitle>
            {task.checklistItems.map((item) => (
              <label key={item.id} className="activity-row" style={{ justifyContent: "flex-start", gap: 10 }}>
                <input type="checkbox" checked={item.isDone} onChange={() => void handleToggleChecklist(item.id)} />
                <span style={item.isDone ? { textDecoration: "line-through", opacity: 0.7 } : undefined}>{item.title}</span>
              </label>
            ))}
            <div className="row" style={{ marginTop: 8 }}>
              <input className="input" value={checklistDraft} onChange={(e) => setChecklistDraft(e.target.value)} placeholder="Add checklist item" />
              <button type="button" className="button" onClick={() => void handleAddChecklistItem()}>Add</button>
            </div>
          </Card>

          <Card>
            <SectionTitle>Custom fields</SectionTitle>
            {task.customFields.length === 0 ? <p className="muted">No custom fields.</p> : null}
            <div className="pill-row">
              {task.customFields.map((f) => (
                <div key={f.key} className="mini-card"><strong>{f.key}</strong><div className="muted">{f.value}</div></div>
              ))}
            </div>
          </Card>

          <Card>
            <SectionTitle>Subtasks ({task.subtasks.length})</SectionTitle>
            {task.subtasks.map((sub) => (
              <div key={sub.id} className="task-card">
                <div className="row"><strong>{sub.code} · {sub.title}</strong><StatusBadge status={sub.status} /></div>
                <div className="task-meta">
                  <span>{users.find((u) => u.id === sub.assigneeId)?.name ?? "Unassigned"}</span>
                  <span>{sub.progress}%</span>
                </div>
              </div>
            ))}
          </Card>
        </>
      )}

      {activeTab === "comments" && (
        <Card>
          <SectionTitle>Comments</SectionTitle>
          <RichTextEditor value="" onChange={setCommentDraft} placeholder="Write a comment..." minHeight={80} />
          <button type="button" className="button" style={{ marginTop: 8 }} onClick={() => void handleAddComment()}>Send</button>
          <div className="divider" />
          {task.comments.length === 0 && <p className="muted">No comments yet.</p>}
          {task.comments.map((c) => (
            <div key={c.id} className="comment-row" style={{ alignItems: "flex-start" }}>
              <span className="avatar">{users.find((u) => u.id === c.authorId)?.name?.slice(0, 1)}</span>
              <div>
                <strong>{users.find((u) => u.id === c.authorId)?.name}{c.authorId === currentUserId ? " (You)" : ""}</strong>
                <div className="muted" style={{ whiteSpace: "pre-wrap" }}>{c.content}</div>
              </div>
            </div>
          ))}
        </Card>
      )}

      {activeTab === "time" && (
        <Card>
          <SectionTitle>Time logs</SectionTitle>
          <div className="project-grid">
            <input className="input" type="number" min="0.5" step="0.5" value={hoursDraft} onChange={(e) => setHoursDraft(e.target.value)} placeholder="Hours" />
            <input className="input" type="date" value={logDateDraft} onChange={(e) => setLogDateDraft(e.target.value)} />
            <input className="input" value={timeLogDraft} onChange={(e) => setTimeLogDraft(e.target.value)} placeholder="Description" />
            <button type="button" className="button" onClick={() => void handleAddTimeLog()}>Log time</button>
          </div>
          <div className="divider" />
          {task.timeLogs.map((entry) => (
            <div key={entry.id} className="activity-row">
              <span className="tag">{entry.hours}h</span>
              <span>{formatDate(entry.loggedDate.slice(0, 10))}</span>
              <span className="muted">{entry.description || "No description"}</span>
            </div>
          ))}
        </Card>
      )}

      {activeTab === "attachments" && (
        <Card>
          <SectionTitle>Attachments</SectionTitle>
          <div className="row">
            <input className="input" value={attachmentNameDraft} onChange={(e) => setAttachmentNameDraft(e.target.value)} placeholder="Name" />
            <input className="input" value={attachmentUrlDraft} onChange={(e) => setAttachmentUrlDraft(e.target.value)} placeholder="URL" />
            <button type="button" className="button" onClick={() => void handleAddAttachment()}>Add</button>
          </div>
          <div className="divider" />
          {task.attachments.map((att) => (
            <div key={att.id} className="task-card">
              <div className="row"><strong>{att.name}</strong><span className="tag">{att.kind}</span></div>
              <a href={att.url} target="_blank" rel="noreferrer" className="nav-link">Open</a>
            </div>
          ))}
        </Card>
      )}

      {activeTab === "dependencies" && (
        <Card>
          <SectionTitle>Dependencies</SectionTitle>
          <div className="row">
            <select className="select" value={dependencyDraft} onChange={(e) => setDependencyDraft(e.target.value)} style={{ flex: 1 }}>
              <option value="">Select dependency</option>
              {tasks.filter((t) => t.id !== task.id && !task.dependencies.includes(t.id)).map((t) => (
                <option key={t.id} value={t.id}>{t.code} · {t.title}</option>
              ))}
            </select>
            <button type="button" className="button" onClick={() => void handleAddDependency()}>Link</button>
          </div>
          <div className="divider" />
          {task.dependencies.map((depId) => {
            const dep = tasks.find((t) => t.id === depId);
            return (
              <div key={depId} className="activity-row">
                <span className="legend-dot" style={{ background: "var(--warning)" }} />
                <span>{dep?.code}</span>
                <span className="muted">{dep?.title}</span>
              </div>
            );
          })}
        </Card>
      )}

      {activeTab === "activity" && (
        <Card>
          <SectionTitle>Activity log</SectionTitle>
          {task.activities.map((a) => (
            <div key={a.id} className="activity-row" style={{ alignItems: "center" }}>
              <span className="legend-dot" style={{ background: "var(--brand)" }} />
              <span>{a.content}</span>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
