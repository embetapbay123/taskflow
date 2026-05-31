"use client";

import { useState } from "react";

type OkrNode = {
  id: string;
  title: string;
  level: "COMPANY" | "DEPARTMENT" | "TEAM" | "INDIVIDUAL";
  status: string;
  progress: number;
  health: "RED" | "YELLOW" | "GREEN";
  ownerName: string;
  departmentName: string;
  children: OkrNode[];
};

type Props = { nodes: OkrNode[] };

const levelColor: Record<string, string> = {
  COMPANY: "var(--brand)",
  DEPARTMENT: "var(--info)",
  TEAM: "var(--success)",
  INDIVIDUAL: "var(--muted)"
};

const healthDot: Record<string, string> = {
  GREEN: "\uD83D\uDFE2",
  YELLOW: "\uD83D\uDFE1",
  RED: "\uD83D\uDD34"
};

function AlignmentNode({ node, depth = 0 }: { node: OkrNode; depth?: number }) {
  const [expanded, setExpanded] = useState(depth < 2);
  const hasChildren = node.children.length > 0;

  return (
    <div>
      <div
        className="task-card"
        style={{
          marginLeft: depth * 32,
          borderLeft: `3px solid ${levelColor[node.level] ?? "var(--border)"}`,
          cursor: hasChildren ? "pointer" : undefined
        }}
        onClick={() => { if (hasChildren) setExpanded(!expanded); }}>
        <div className="row">
          <span className="tag" style={{ fontSize: 11, background: levelColor[node.level], color: "#fff" }}>
            {node.level}
          </span>
          <span>{healthDot[node.health]} {node.progress}%</span>
        </div>
        <strong style={{ display: "block", margin: "6px 0 2px" }}>{node.title}</strong>
        <div className="row" style={{ marginTop: 4 }}>
          <span className="muted" style={{ fontSize: 12 }}>{node.ownerName} &middot; {node.departmentName}</span>
          {hasChildren && (
            <span style={{ fontSize: 12, color: "var(--muted)" }}>
              {expanded ? "\u25BC" : "\u25B6"} {node.children.length} aligned
            </span>
          )}
        </div>
        <div style={{ marginTop: 8, height: 4, background: "var(--border)", borderRadius: 2 }}>
          <div style={{ height: "100%", width: `${node.progress}%`, background: levelColor[node.level], borderRadius: 2 }} />
        </div>
      </div>

      {expanded && hasChildren && (
        <div style={{ borderLeft: "1px dashed var(--border)", marginLeft: depth * 32 + 16 }}>
          {node.children.map((child) => (
            <AlignmentNode key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export function OkrAlignmentTree({ nodes }: Props) {
  if (nodes.length === 0) {
    return <p className="muted">Chưa có OKR nào được tạo.</p>;
  }
  return (
    <div className="stack-sm">
      {nodes.map((node) => (
        <AlignmentNode key={node.id} node={node} />
      ))}
    </div>
  );
}
