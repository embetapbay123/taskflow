"use client";

import { useMemo, useState } from "react";
import { createKpiAssignmentAction } from "@/app/actions";
import { Card, ProgressBar, SectionTitle } from "@/components/ui";
import { LineChart, GaugeChart, DonutChart } from "@/components/charts";
import { KpiHeatmap } from "@/components/kpi-heatmap";
import { KpiCascadeTree, type CascadeNode } from "@/components/kpi-cascade-tree";
import type { User } from "@/lib/types";

type KpiOverviewProps = {
  currentUser: User;
  categories: { id: string; name: string; color: string | null }[];
  kpis: {
    id: string; name: string; description: string | null;
    categoryName: string | null; departmentName: string | null;
    updateFrequency: string; calculationType: string; unit: string | null;
  }[];
  assignments: {
    id: string; kpiId: string; kpiName: string; status: string;
    owner: User; approver: User | null;
    periodLabel: string; targetValue: number; currentValue: number;
    score: number; weight: number;
    trafficLight: "RED" | "YELLOW" | "GREEN";
    latestNote: string;
    checkIns: {
      id: string; value: number; progress: number; confidence: string;
      note: string; trafficLight: string; scoreSnapshot: number;
      createdAt: string; userId: string;
    }[];
  }[];
  users: User[];
};

const trafficTone: Record<string, string> = {
  GREEN: "var(--success)", YELLOW: "var(--warning)", RED: "var(--danger)"
};

const trafficOrder: Record<string, number> = { GREEN: 0, YELLOW: 1, RED: 2 };

export function KpiWorkspace(props: KpiOverviewProps) {
  const [assignments, setAssignments] = useState(props.assignments);
  const [activeAssignmentId, setActiveAssignmentId] = useState(props.assignments[0]?.id ?? "");
  const [valueDraft, setValueDraft] = useState("");
  const [noteDraft, setNoteDraft] = useState("");
  const [confidenceDraft, setConfidenceDraft] = useState<"LOW" | "MEDIUM" | "HIGH">("MEDIUM");
  const [activeTab, setActiveTab] = useState<string>("assignments");

  const activeAssignment = assignments.find((a) => a.id === activeAssignmentId) ?? assignments[0];

  const compositeScore = assignments.length === 0 ? 0 : Math.round(assignments.reduce((s, a) => s + a.score * (a.weight / 100), 0));

  const trafficDist = useMemo(() => {
    const dist: Record<string, number> = { GREEN: 0, YELLOW: 0, RED: 0 };
    assignments.forEach((a) => { dist[a.trafficLight] = (dist[a.trafficLight] ?? 0) + 1; });
    return Object.entries(dist).map(([name, value]) => ({ name, value, color: trafficTone[name] }));
  }, [assignments]);

  const heatmapData = useMemo(() => {
    const userSet = new Set<string>();
    const kpiSet = new Set<string>();
    const cellMap = new Map<string, number>();
    assignments.forEach((a) => {
      const userLabel = a.owner.name;
      const kpiLabel = a.kpiName;
      userSet.add(userLabel);
      kpiSet.add(kpiLabel);
      cellMap.set(`${userLabel}::${kpiLabel}`, a.score);
    });
    return {
      rows: [...userSet],
      cols: [...kpiSet],
      cells: [...cellMap.entries()].map(([key, value]) => {
        const [rowLabel, colLabel] = key.split("::");
        return { rowLabel, colLabel, value };
      })
    };
  }, [assignments]);

  const cascadeData = useMemo((): CascadeNode[] => {
    type TL = "RED" | "YELLOW" | "GREEN";
    const tl = (s: number): TL => s >= 85 ? "GREEN" : s >= 60 ? "YELLOW" : "RED";
    const deptMap = new Map<string, { total: number; count: number }>();
    assignments.forEach((a) => {
      const dept = a.owner.department;
      const prev = deptMap.get(dept) ?? { total: 0, count: 0 };
      deptMap.set(dept, { total: prev.total + a.score, count: prev.count + 1 });
    });
    const grandTotal = Math.max(assignments.reduce((s, a) => s + a.score, 0), 1);
    return [{
      id: "org", name: "Organization", score: compositeScore, trafficLight: tl(compositeScore),
      children: [...deptMap.entries()].map(([dept, agg]) => ({
        id: dept, name: dept, score: Math.round(agg.total / agg.count),
        trafficLight: tl(Math.round(agg.total / agg.count)),
        contributionPct: Math.round((agg.total / grandTotal) * 100),
        children: assignments.filter((a) => a.owner.department === dept).map((a) => ({
          id: a.id, name: `${a.owner.name} (${a.kpiName})`,
          score: a.score, trafficLight: a.trafficLight,
          contributionPct: Math.round((a.score / Math.max(agg.total, 1)) * 100)
        }))
      }))
    }];
  }, [assignments, compositeScore]);

  async function handleApprove(assignmentId: string) {
    await fetch(`/api/kpi/assignments/${assignmentId}/approve`, { method: "POST" });
    setAssignments((current) => current.map((a) => a.id === assignmentId ? { ...a, status: "ACTIVE" } : a));
  }

  async function handleCheckIn() {
    if (!activeAssignment || !valueDraft) return;
    const value = Number(valueDraft);
    await fetch(`/api/kpi/assignments/${activeAssignment.id}/check-ins`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ value, note: noteDraft, confidence: confidenceDraft })
    });
    const score = Math.max(0, Math.min(100, Math.round((value / Math.max(activeAssignment.targetValue, 1)) * 100)));
    const trafficLight = score >= 85 ? "GREEN" : score >= 60 ? "YELLOW" : "RED";
    setAssignments((current) => current.map((a) =>
      a.id === activeAssignment.id
        ? {
            ...a, currentValue: value, score, trafficLight,
            latestNote: noteDraft,
            checkIns: [{ id: `local-${Date.now()}`, value, progress: score, confidence: confidenceDraft, note: noteDraft, trafficLight, scoreSnapshot: score, createdAt: new Date().toISOString(), userId: props.currentUser.id }, ...a.checkIns]
          }
        : a
    ));
    setValueDraft(""); setNoteDraft(""); setConfidenceDraft("MEDIUM");
  }

  const tabs = ["assignments", "heatmap", "cascade"];

  return (
    <div className="page-grid">
      <Card>
        <div className="stat-grid">
          <div className="mini-card">
            <div className="section-kicker">Composite KPI</div>
            <GaugeChart value={compositeScore} />
          </div>
          <div className="mini-card">
            <div className="section-kicker">Traffic light distribution</div>
            <DonutChart data={trafficDist} height={140} innerRadius={40} />
          </div>
          <div className="mini-card">
            <div className="section-kicker">Active assignments</div>
            <div className="metric-value">{assignments.filter((a) => a.status === "ACTIVE" || a.status === "PENDING_APPROVAL").length}</div>
            <div className="muted">{assignments.filter((a) => a.status === "PENDING_APPROVAL").length} pending approval</div>
          </div>
        </div>
      </Card>

      <Card>
        <SectionTitle>KPI categories</SectionTitle>
        <div className="project-grid">
          {props.categories.map((cat) => (
            <div key={cat.id} className="task-card">
              <strong>{cat.name}</strong>
              <div className="muted">{cat.color}</div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <div className="toolbar" style={{ gap: 4 }}>
          {tabs.map((tab) => (
            <button key={tab} type="button" className={`ghost-button ${activeTab === tab ? "active" : ""}`} onClick={() => setActiveTab(tab)}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </Card>

      {activeTab === "assignments" && (
        <>
          <Card>
            <SectionTitle>Tạo KPI assignment</SectionTitle>
            <form action={createKpiAssignmentAction} className="project-grid">
              <select className="select" name="kpiId" defaultValue={props.kpis[0]?.id}>
                {props.kpis.map((kpi) => (
                  <option key={kpi.id} value={kpi.id}>{kpi.name} · {kpi.categoryName ?? "General"}</option>
                ))}
              </select>
              <select className="select" name="ownerId" defaultValue={props.currentUser.id}>
                {props.users.map((u) => (<option key={u.id} value={u.id}>{u.name} · {u.department}</option>))}
              </select>
              <select className="select" name="approverId" defaultValue={props.users[0]?.id}>
                {props.users.map((u) => (<option key={u.id} value={u.id}>{u.name} · {u.role}</option>))}
              </select>
              <input className="input" name="periodLabel" placeholder="2026-W24 / 2026-Q3" defaultValue="2026-W24" />
              <input className="input" name="targetValue" type="number" defaultValue={100} placeholder="Target" />
              <input className="input" name="weight" type="number" defaultValue={20} placeholder="Weight %" />
              <button className="button" type="submit">Tạo assignment</button>
            </form>
          </Card>

          <Card>
            <SectionTitle>KPI library</SectionTitle>
            {props.kpis.map((kpi) => (
              <div key={kpi.id} className="task-card">
                <div className="row"><strong>{kpi.name}</strong><span className="tag">{kpi.categoryName}</span></div>
                <p className="muted">{kpi.description}</p>
                <div className="task-meta">
                  <span>{kpi.departmentName}</span><span>{kpi.updateFrequency}</span><span>{kpi.calculationType}</span><span>{kpi.unit}</span>
                </div>
              </div>
            ))}
          </Card>

          <div className="split-grid">
            <Card>
              <SectionTitle>KPI assignments</SectionTitle>
              {assignments.sort((a, b) => trafficOrder[a.trafficLight] - trafficOrder[b.trafficLight]).map((a) => (
                <div key={a.id} className="task-card" onClick={() => setActiveAssignmentId(a.id)} style={{ cursor: "pointer", outline: activeAssignment?.id === a.id ? "2px solid rgba(13,107,99,0.25)" : undefined }}>
                  <div className="row">
                    <strong>{a.kpiName}</strong>
                    <span className="tag" style={{ background: `${trafficTone[a.trafficLight]}22`, color: trafficTone[a.trafficLight] }}>{a.trafficLight}</span>
                  </div>
                  <div className="task-meta">
                    <span>{a.status}</span><span>Owner {a.owner.name}</span><span>{a.periodLabel}</span>
                  </div>
                  <ProgressBar value={a.score} />
                  <div className="task-meta">
                    <span>{a.currentValue}/{a.targetValue}</span><span>Weight {a.weight}%</span>
                  </div>
                  {a.status === "PENDING_APPROVAL" && a.approver?.id === props.currentUser.id && (
                    <button type="button" className="button" style={{ marginTop: 12 }} onClick={(e) => { e.stopPropagation(); void handleApprove(a.id); }}>
                      Duyệt assignment
                    </button>
                  )}
                </div>
              ))}
            </Card>

            <Card>
              <SectionTitle>KPI check-in</SectionTitle>
              {!activeAssignment && <p className="muted">Chưa có assignment để check-in.</p>}
              {activeAssignment && (
                <div className="stack-sm">
                  <div className="mini-card">
                    <strong>{activeAssignment.kpiName}</strong>
                    <div className="task-meta"><span>Target {activeAssignment.targetValue}</span><span>Current {activeAssignment.currentValue}</span></div>
                  </div>

                  <div className="project-grid">
                    <input className="input" type="number" value={valueDraft} onChange={(e) => setValueDraft(e.target.value)} placeholder="Check-in value" />
                    <select className="select" value={confidenceDraft} onChange={(e) => setConfidenceDraft(e.target.value as "LOW" | "MEDIUM" | "HIGH")}>
                      <option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option>
                    </select>
                    <input className="input" value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} placeholder="Note" />
                    <button type="button" className="button" disabled={activeAssignment.owner.id !== props.currentUser.id} onClick={() => void handleCheckIn()}>
                      Submit check-in
                    </button>
                  </div>

                  {activeAssignment.checkIns.length > 0 && (
                    <>
                      <div className="divider" />
                      <strong>Trend</strong>
                      <LineChart
                        data={activeAssignment.checkIns.slice().reverse().map((c) => ({
                          label: new Date(c.createdAt).toLocaleDateString("vi-VN"),
                          value: c.scoreSnapshot,
                          target: activeAssignment.targetValue
                        }))}
                        height={160}
                      />
                    </>
                  )}

                  <div className="divider" />
                  <strong>Check-in history</strong>
                  {activeAssignment.checkIns.map((c) => (
                    <div key={c.id} className="task-card">
                      <div className="row">
                        <strong>{new Date(c.createdAt).toLocaleDateString("vi-VN")}</strong>
                        <span className="tag" style={{ background: `${trafficTone[c.trafficLight]}22`, color: trafficTone[c.trafficLight] }}>{c.trafficLight}</span>
                      </div>
                      <div className="task-meta">
                        <span>Value {c.value}</span><span>Progress {c.progress}%</span><span>{c.confidence}</span>
                      </div>
                      <p className="muted">{c.note || "No note"}</p>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </>
      )}

      {activeTab === "heatmap" && (
        <Card>
          <SectionTitle>KPI heatmap</SectionTitle>
          <KpiHeatmap data={heatmapData} />
        </Card>
      )}

      {activeTab === "cascade" && (
        <Card>
          <SectionTitle>KPI cascade</SectionTitle>
          <KpiCascadeTree data={cascadeData} />
        </Card>
      )}
    </div>
  );
}
