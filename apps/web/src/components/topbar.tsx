import { ReactNode } from "react";

export function Topbar({
  title,
  subtitle,
  actions
}: {
  title: string;
  subtitle: string;
  actions?: ReactNode;
}) {
  return (
    <header className="topbar glass">
      <div>
        <div className="section-kicker">Phase 0 + 1 MVP</div>
        <h2 style={{ margin: "4px 0 8px", fontSize: "1.9rem" }}>{title}</h2>
        <p className="muted" style={{ margin: 0, maxWidth: 760 }}>
          {subtitle}
        </p>
      </div>
      {actions}
    </header>
  );
}

