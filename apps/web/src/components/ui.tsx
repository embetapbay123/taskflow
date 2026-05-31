import { ReactNode } from "react";
import { getPriorityTone, getStatusTone } from "@/lib/utils";
import type { Priority, TaskStatus } from "@/lib/types";

export function Card({ children }: { children: ReactNode }) {
  return <section className="card glass">{children}</section>;
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h3 className="section-title">{children}</h3>;
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  const tone = getPriorityTone(priority);
  return (
    <span
      className="tag"
      style={{ background: `${tone.color}1F`, color: tone.color, fontWeight: 700 }}
    >
      {tone.label}
    </span>
  );
}

export function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <span className="tag" style={{ background: getStatusTone(status), color: "var(--text)" }}>
      {status}
    </span>
  );
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <div className="progress-track">
      <div className="progress-bar" style={{ width: `${value}%` }} />
    </div>
  );
}

