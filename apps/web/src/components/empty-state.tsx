"use client";

import type { ReactNode } from "react";

type Props = {
  icon?: string;
  title: string;
  description?: string;
  action?: ReactNode;
};

export function EmptyState({ icon = "📋", title, description, action }: Props) {
  return (
    <div style={{ textAlign: "center", padding: "48px 24px" }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>{icon}</div>
      <h3 style={{ margin: "0 0 8px" }}>{title}</h3>
      {description && <p className="muted" style={{ margin: "0 0 16px" }}>{description}</p>}
      {action}
    </div>
  );
}
