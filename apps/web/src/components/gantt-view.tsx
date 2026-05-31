"use client";

import { useMemo } from "react";
import type { Priority, Task } from "@/lib/types";

type Props = {
  tasks: Task[];
  onSelectTask: (taskId: string) => void;
};

const priorityColor: Record<Priority, string> = {
  Urgent: "var(--danger)",
  High: "var(--accent)",
  Normal: "var(--info)",
  Low: "var(--success)"
};

const priorityOrder: Record<Priority, number> = { Urgent: 0, High: 1, Normal: 2, Low: 3 };

export function GanttView({ tasks, onSelectTask }: Props) {
  const { visibleTasks, dayColumns, dayWidth } = useMemo(() => {
    const sorted = [...tasks]
      .filter((t) => t.startDate && t.dueDate)
      .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

    if (sorted.length === 0) return { visibleTasks: [], dayColumns: [], dayWidth: 36 };

    const minDate = new Date(Math.min(...sorted.map((t) => new Date(t.startDate).getTime())));
    const maxDate = new Date(Math.max(...sorted.map((t) => new Date(t.dueDate).getTime())));
    minDate.setDate(minDate.getDate() - 1);

    const days: string[] = [];
    const cursor = new Date(minDate);
    while (cursor <= maxDate) {
      days.push(cursor.toISOString().slice(0, 10));
      cursor.setDate(cursor.getDate() + 1);
    }

    return { visibleTasks: sorted, dayColumns: days, dayWidth: Math.max(28, Math.min(48, 800 / days.length)) };
  }, [tasks]);

  if (visibleTasks.length === 0) {
    return <p className="muted">No tasks with date range to display on Gantt.</p>;
  }

  const timelineWidth = dayColumns.length * dayWidth;

  return (
    <div className="gantt-container" style={{ overflowX: "auto", border: "1px solid var(--border)", borderRadius: 8 }}>
      <div className="gantt-header" style={{ display: "flex", position: "sticky", top: 0, background: "var(--surface)", zIndex: 2, borderBottom: "1px solid var(--border)" }}>
        <div className="gantt-label-col" style={{ minWidth: 200, padding: 8, fontWeight: 600, fontSize: 12 }}>Task</div>
        <div style={{ display: "flex", width: timelineWidth }}>
          {dayColumns.map((day) => (
            <div key={day} style={{ width: dayWidth, minWidth: dayWidth, textAlign: "center", fontSize: 10, padding: "6px 0", color: "var(--muted)" }}>
              {new Date(day).getDate()}
            </div>
          ))}
        </div>
      </div>

      {visibleTasks.map((task) => {
        const startIdx = dayColumns.indexOf(task.startDate);
        const endIdx = dayColumns.indexOf(task.dueDate);
        const left = startIdx >= 0 ? startIdx * dayWidth : 0;
        const width = endIdx >= 0 ? (endIdx - startIdx + 1) * dayWidth : dayWidth;
        const barColor = priorityColor[task.priority];

        return (
          <div
            key={task.id}
            className="gantt-row"
            style={{ display: "flex", alignItems: "center", cursor: "pointer", borderBottom: "1px solid var(--border)" }}
            onClick={() => onSelectTask(task.id)}
          >
            <div className="gantt-label-col" style={{ minWidth: 200, padding: "6px 8px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: 13 }}>
              <span style={{ fontWeight: 600 }}>{task.code}</span>
              <span className="muted" style={{ marginLeft: 6 }}>{task.title}</span>
            </div>
            <div style={{ position: "relative", width: timelineWidth, height: 32 }}>
              <div
                title={`${task.code}: ${task.title} (${task.progress}%)`}
                style={{
                  position: "absolute",
                  left,
                  width: Math.max(width, 12),
                  top: 6,
                  height: 20,
                  background: barColor,
                  borderRadius: 4,
                  opacity: 0.7,
                  display: "flex",
                  alignItems: "center",
                  paddingLeft: 6,
                  fontSize: 10,
                  color: "#fff",
                  overflow: "hidden",
                  whiteSpace: "nowrap"
                }}
              >
                {width > 40 ? `${task.progress}%` : ""}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
