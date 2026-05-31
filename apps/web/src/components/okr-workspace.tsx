"use client";

import { useMemo, useState } from "react";
import { createKeyResultAction, createObjectiveAction } from "@/app/actions";
import { Card, ProgressBar, SectionTitle } from "@/components/ui";
import { LineChart, RadarChart } from "@/components/charts";
import { OkrAlignmentTree } from "@/components/okr-alignment-tree";
import type { User } from "@/lib/types";

type OkrWorkspaceProps = {
  currentUser: User;
  periods: { id: string; name: string; type: string; startDate: string; endDate: string }[];
  objectives: {
    id: string; title: string; description: string; status: string; progress: number;
    health: "RED" | "YELLOW" | "GREEN";
    owner: User; approver: User | null; parentId: string | null;
    periodName: string; departmentName: string;
    keyResults: {
      id: string; title: string; description: string; targetValue: number; currentValue: number;
      unit: string; progress: number; health: "RED" | "YELLOW" | "GREEN";
      linkedKpiId: string | null; linkedKpiName: string | null;
      checkIns: { id: string; value: number; progress: number; confidence: string; note: string; health: string; createdAt: string; userId: string; }[];
      linkedTasks: { id: string; title: string; }[];
    }[];
  }[];
  users: User[];
};

const tone: Record<string, string> = { GREEN: "var(--success)", YELLOW: "var(--warning)", RED: "var(--danger)" };

export function OkrWorkspace(props: OkrWorkspaceProps) {
  const [objectives, setObjectives] = useState(props.objectives);
  const [activeObjectiveId, setActiveObjectiveId] = useState(props.objectives[0]?.id ?? "");
  const [activeKeyResultId, setActiveKeyResultId] = useState(props.objectives[0]?.keyResults[0]?.id ?? "");
  const [valueDraft, setValueDraft] = useState("");
  const [noteDraft, setNoteDraft] = useState("");
  const [confidenceDraft, setConfidenceDraft] = useState<"LOW" | "MEDIUM" | "HIGH">("MEDIUM");
  const [showAlignment, setShowAlignment] = useState(false);

  const activeObjective = objectives.find((o) => o.id === activeObjectiveId) ?? objectives[0];
  const activeKeyResult = activeObjective?.keyResults.find((kr) => kr.id === activeKeyResultId) ?? activeObjective?.keyResults[0];

  const radarData = useMemo(() => {
    if (!activeObjective) return [];
    return activeObjective.keyResults.map((kr) => ({ category: kr.title.slice(0, 20), score: kr.progress }));
  }, [activeObjective]);

  const okrTreeNodes = useMemo(() => {
    interface OkrNode {
      id: string; title: string; level: "COMPANY" | "DEPARTMENT" | "TEAM" | "INDIVIDUAL";
      status: string; progress: number; health: "RED" | "YELLOW" | "GREEN";
      ownerName: string; departmentName: string; children: OkrNode[];
    }

    const nodeMap = new Map<string, OkrNode>();
    const roots: OkrNode[] = [];

    for (const obj of objectives) {
      const level = obj.parentId
        ? (objectives.find((p) => p.id === obj.parentId)?.parentId ? "INDIVIDUAL" as const : "DEPARTMENT" as const)
        : "COMPANY" as const;
      nodeMap.set(obj.id, {
        id: obj.id, title: obj.title, level,
        status: obj.status, progress: obj.progress, health: obj.health,
        ownerName: obj.owner.name, departmentName: obj.departmentName,
        children: []
      });
    }

    for (const [, node] of nodeMap) {
      const obj = objectives.find((o) => o.id === node.id)!;
      if (obj.parentId && nodeMap.has(obj.parentId)) {
        nodeMap.get(obj.parentId)!.children.push(node);
      } else {
        roots.push(node);
      }
    }

    return roots;
  }, [objectives]);

  const alignmentTree = useMemo(() => {
    const roots = objectives.filter((o) => !o.parentId);
    const children = (parentId: string) => objectives.filter((o) => o.parentId === parentId);
    return roots.map((r) => ({ ...r, children: children(r.id) }));
  }, [objectives]);

  async function handleCheckIn() {
    if (!activeKeyResult || !valueDraft) return;
    const value = Number(valueDraft);
    await fetch(`/api/okr/key-results/${activeKeyResult.id}/check-ins`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ value, note: noteDraft, confidence: confidenceDraft })
    });
    const progress = Math.max(0, Math.min(100, Math.round((value / Math.max(activeKeyResult.targetValue, 1)) * 100)));
    const health: "RED" | "YELLOW" | "GREEN" = progress >= 85 ? "GREEN" : progress >= 60 ? "YELLOW" : "RED";
    setObjectives((current) => current.map((obj) => {
      if (obj.id !== activeObjective?.id) return obj;
      const nextKR = obj.keyResults.map((kr) => kr.id === activeKeyResult.id
        ? { ...kr, currentValue: value, progress, health, checkIns: [{ id: `okr-${Date.now()}`, value, progress, confidence: confidenceDraft, note: noteDraft, health, createdAt: new Date().toISOString(), userId: props.currentUser.id }, ...kr.checkIns] }
        : kr);
      const avg = nextKR.length === 0 ? 0 : Math.round(nextKR.reduce((s, kr) => s + kr.progress, 0) / nextKR.length);
      return { ...obj, progress: avg, health: (avg >= 85 ? "GREEN" : avg >= 60 ? "YELLOW" : "RED") as "RED" | "YELLOW" | "GREEN", keyResults: nextKR };
    }));
    setValueDraft(""); setNoteDraft(""); setConfidenceDraft("MEDIUM");
  }

  return (
    <div className="page-grid">
      <Card>
        <div className="toolbar">
          <SectionTitle>OKR periods</SectionTitle>
          <button type="button" className="ghost-button" onClick={() => setShowAlignment(!showAlignment)}>
            {showAlignment ? "Hide" : "Show"} alignment
          </button>
        </div>
        <div className="project-grid">
          {props.periods.map((p) => (
            <div key={p.id} className="task-card">
              <strong>{p.name}</strong>
              <div className="muted">{p.type}</div>
              <div className="muted">{new Date(p.startDate).toLocaleDateString("vi-VN")} - {new Date(p.endDate).toLocaleDateString("vi-VN")}</div>
            </div>
          ))}
        </div>
      </Card>

      {showAlignment && (
        <Card>
          <SectionTitle>Alignment map</SectionTitle>
          <OkrAlignmentTree nodes={okrTreeNodes} />
        </Card>
      )}

      <Card>
        <SectionTitle>Tạo objective</SectionTitle>
        <form action={createObjectiveAction} className="project-grid">
          <select className="select" name="periodId" defaultValue={props.periods[0]?.id}>
            {props.periods.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select className="select" name="ownerId" defaultValue={props.currentUser.id}>
            {props.users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
          <select className="select" name="approverId" defaultValue={props.users[0]?.id}>
            {props.users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
          <input className="input" name="departmentId" placeholder="DepartmentId" />
          <select className="select" name="parentId" defaultValue="">
            <option value="">No parent</option>
            {props.objectives.map((o) => <option key={o.id} value={o.id}>{o.title}</option>)}
          </select>
          <input className="input" name="title" placeholder="Objective title" />
          <input className="input" name="description" placeholder="Description" />
          <button className="button" type="submit">Create</button>
        </form>
      </Card>

      <Card>
        <SectionTitle>Tạo key result</SectionTitle>
        <form action={createKeyResultAction} className="project-grid">
          <select className="select" name="objectiveId" defaultValue={props.objectives[0]?.id}>
            {props.objectives.map((o) => <option key={o.id} value={o.id}>{o.title}</option>)}
          </select>
          <input className="input" name="title" placeholder="Key result title" />
          <input className="input" name="description" placeholder="Description" />
          <input className="input" type="number" name="targetValue" defaultValue={100} />
          <input className="input" name="unit" placeholder="%" defaultValue="%" />
          <input className="input" name="linkedKpiId" placeholder="Linked KPI ID" />
          <button className="button" type="submit">Create</button>
        </form>
      </Card>

      <div className="split-grid">
        <Card>
          <SectionTitle>Objectives</SectionTitle>
          {alignmentTree.map((root) => (
            <div key={root.id}>
              <div className="task-card" onClick={() => { setActiveObjectiveId(root.id); setActiveKeyResultId(root.keyResults[0]?.id ?? ""); }}
                style={{ cursor: "pointer", outline: activeObjective?.id === root.id ? "2px solid rgba(13,107,99,0.25)" : undefined, borderLeft: `4px solid ${tone[root.health]}` }}>
                <div className="row"><strong>{root.title}</strong><span className="tag">{root.health}</span></div>
                <ProgressBar value={root.progress} />
              </div>
              {root.children.map((child) => (
                <div key={child.id} className="task-card" onClick={() => { setActiveObjectiveId(child.id); setActiveKeyResultId(child.keyResults[0]?.id ?? ""); }}
                  style={{ marginLeft: 20, cursor: "pointer", outline: activeObjective?.id === child.id ? "2px solid rgba(13,107,99,0.25)" : undefined, borderLeft: `4px solid ${tone[child.health]}` }}>
                  <div className="row"><strong>{child.title}</strong><span className="tag">{child.health}</span></div>
                  <ProgressBar value={child.progress} />
                </div>
              ))}
            </div>
          ))}
        </Card>

        <Card>
          <SectionTitle>Key Results</SectionTitle>
          {!activeObjective && <p className="muted">No objective selected.</p>}
          {activeObjective && (
            <div className="stack-sm">
              <div className="mini-card">
                <strong>{activeObjective.title}</strong>
                <p className="muted">{activeObjective.description}</p>
              </div>

              {radarData.length > 0 && <RadarChart data={radarData} height={200} />}

              {activeObjective.keyResults.map((kr) => (
                <div key={kr.id} className="task-card" onClick={() => setActiveKeyResultId(kr.id)}
                  style={{ cursor: "pointer", outline: activeKeyResult?.id === kr.id ? "2px solid rgba(13,107,99,0.25)" : undefined, borderLeft: `4px solid ${tone[kr.health]}` }}>
                  <div className="row"><strong>{kr.title}</strong><span className="tag">{kr.health}</span></div>
                  <div className="task-meta"><span>{kr.currentValue}/{kr.targetValue} {kr.unit}</span><span>{kr.linkedKpiName ?? "No KPI"}</span></div>
                  <ProgressBar value={kr.progress} />
                  {kr.checkIns.length > 0 && (
                    <LineChart data={kr.checkIns.slice().reverse().map((c) => ({ label: new Date(c.createdAt).toLocaleDateString("vi-VN"), value: c.progress }))} height={80} />
                  )}
                </div>
              ))}

              {activeKeyResult && (
                <>
                  <div className="divider" />
                  <strong>Weekly check-in</strong>
                  <div className="project-grid">
                    <input className="input" type="number" value={valueDraft} onChange={(e) => setValueDraft(e.target.value)} placeholder="Current value" />
                    <select className="select" value={confidenceDraft} onChange={(e) => setConfidenceDraft(e.target.value as "LOW" | "MEDIUM" | "HIGH")}>
                      <option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option>
                    </select>
                    <input className="input" value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} placeholder="Note" />
                    <button type="button" className="button" disabled={activeObjective.owner.id !== props.currentUser.id} onClick={() => void handleCheckIn()}>Submit</button>
                  </div>
                  <div className="divider" />
                  {activeKeyResult.checkIns.map((c) => (
                    <div key={c.id} className="task-card">
                      <div className="row"><strong>{new Date(c.createdAt).toLocaleDateString("vi-VN")}</strong><span className="tag">{c.health}</span></div>
                      <div className="task-meta"><span>Value {c.value}</span><span>Progress {c.progress}%</span><span>{c.confidence}</span></div>
                    </div>
                  ))}
                </>
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
