"use client";

import { useState } from "react";

type OrgNode = {
  id: string;
  name: string;
  role: string;
  avatar?: string;
  children?: OrgNode[];
};

type Props = { data: OrgNode[] };

function OrgTreeNode({ node, depth = 0 }: { node: OrgNode; depth?: number }) {
  const [expanded, setExpanded] = useState(depth < 1);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div>
      <div
        className="task-card"
        style={{ marginLeft: depth * 28, cursor: hasChildren ? "pointer" : undefined, display: "flex", alignItems: "center", gap: 12 }}
        onClick={() => { if (hasChildren) setExpanded(!expanded); }}
      >
        <span className="avatar">{node.name.slice(0, 1)}</span>
        <div>
          <strong>{node.name}</strong>
          <div className="muted" style={{ fontSize: 12 }}>{node.role}</div>
        </div>
        {hasChildren && <span style={{ marginLeft: "auto", fontSize: 12 }}>{expanded ? "▼" : "▶"}</span>}
      </div>
      {expanded && hasChildren && (
        <div style={{ borderLeft: "2px solid var(--border)", marginLeft: 24 }}>
          {node.children!.map((child) => (
            <OrgTreeNode key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export function OrgChart({ data }: Props) {
  if (data.length === 0) return <p className="muted">No organization data available.</p>;
  return <div>{data.map((node) => <OrgTreeNode key={node.id} node={node} />)}</div>;
}
