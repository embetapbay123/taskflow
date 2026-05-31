"use client";

import { useState } from "react";

export type CascadeNode = {
  id: string;
  name: string;
  score: number;
  trafficLight: "RED" | "YELLOW" | "GREEN";
  contributionPct?: number;
  children?: CascadeNode[];
};

type Props = {
  data: CascadeNode[];
};

const tone: Record<string, string> = {
  GREEN: "var(--success)",
  YELLOW: "var(--warning)",
  RED: "var(--danger)"
};

function CascadeNodeRow({ node, depth = 0 }: { node: CascadeNode; depth?: number }) {
  const [expanded, setExpanded] = useState(depth < 2);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div>
      <div
        className="task-card"
        style={{ marginLeft: depth * 24, cursor: hasChildren ? "pointer" : undefined, display: "flex", alignItems: "center", justifyContent: "space-between" }}
        onClick={() => { if (hasChildren) setExpanded(!expanded); }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {hasChildren && <span style={{ fontSize: 12 }}>{expanded ? "▼" : "▶"}</span>}
          <strong style={{ fontSize: 14 }}>{node.name}</strong>
          {node.contributionPct !== undefined && (
            <span className="tag" style={{ fontSize: 11 }}>{node.contributionPct}% contribution</span>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontWeight: 600 }}>{node.score}</span>
          <span
            className="tag"
            style={{ background: `${tone[node.trafficLight]}22`, color: tone[node.trafficLight] }}
          >
            {node.trafficLight}
          </span>
        </div>
      </div>
      {expanded && hasChildren && (
        <div style={{ marginTop: 4 }}>
          {node.children!.map((child) => (
            <CascadeNodeRow key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export function KpiCascadeTree({ data }: Props) {
  if (data.length === 0) {
    return <p className="muted">No cascade data available.</p>;
  }

  return (
    <div>
      <p className="muted" style={{ marginBottom: 12, fontSize: 12 }}>
        Company KPI → Department KPI → Individual KPI
      </p>
      {data.map((node) => (
        <CascadeNodeRow key={node.id} node={node} depth={0} />
      ))}
    </div>
  );
}
