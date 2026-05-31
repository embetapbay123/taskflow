"use client";

import { useMemo, useState } from "react";
import type { Priority, Task } from "@/lib/types";

type Props = {
  tasks: Task[];
  today: string;
};

const priorityColor: Record<Priority, string> = {
  Urgent: "var(--danger)",
  High: "var(--accent)",
  Normal: "var(--info)",
  Low: "var(--success)"
};

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function buildMonthGrid(year: number, month: number) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startPad = firstDay.getDay();
  const days: (number | null)[] = [];
  for (let i = 0; i < startPad; i++) days.push(null);
  for (let d = 1; d <= lastDay.getDate(); d++) days.push(d);
  return days;
}

export function CalendarGrid({ tasks, today }: Props) {
  const now = new Date(today);
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());


  const days = useMemo(() => buildMonthGrid(year, month), [year, month]);

  const taskMap = useMemo(() => {
    const map: Record<string, Task[]> = {};
    tasks.forEach((t) => {
      if (!t.dueDate) return;
      if (!map[t.dueDate]) map[t.dueDate] = [];
      map[t.dueDate].push(t);
    });
    return map;
  }, [tasks]);

  function goMonth(delta: number) {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  }

  return (
    <div>
      <div className="toolbar" style={{ marginBottom: 16 }}>
        <button type="button" className="ghost-button" onClick={() => goMonth(-1)}>&lt; Prev</button>
        <strong style={{ margin: "0 16px", fontSize: 16 }}>{MONTHS[month]} {year}</strong>
        <button type="button" className="ghost-button" onClick={() => goMonth(1)}>Next &gt;</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 1, background: "var(--border)" }}>
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} style={{ background: "var(--surface)", padding: 8, textAlign: "center", fontSize: 12, fontWeight: 600 }}>{d}</div>
        ))}
        {days.map((day, idx) => {
          if (day === null) return <div key={`empty-${idx}`} style={{ background: "var(--surface)", minHeight: 80, padding: 4 }} />;
          const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const dayTasks = taskMap[dateStr] ?? [];
          const isToday = dateStr === today;
          return (
            <div key={dateStr} style={{ background: "var(--surface)", minHeight: 80, padding: 4, border: isToday ? "2px solid var(--brand)" : undefined }}>
              <div style={{ fontSize: 11, fontWeight: isToday ? 700 : 400, marginBottom: 4, color: isToday ? "var(--brand)" : "var(--muted)" }}>
                {day}
              </div>
              {dayTasks.slice(0, 3).map((t) => (
                <div
                  key={t.id}
                  title={`${t.code}: ${t.title} (${t.progress}%)`}

                  style={{
                    fontSize: 10,
                    padding: "2px 4px",
                    marginBottom: 2,
                    borderRadius: 3,
                    background: `${priorityColor[t.priority]}22`,
                    borderLeft: `3px solid ${priorityColor[t.priority]}`,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    cursor: "pointer"
                  }}
                >
                  {t.code}
                </div>
              ))}
              {dayTasks.length > 3 && <div style={{ fontSize: 10, color: "var(--muted)" }}>+{dayTasks.length - 3} more</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
