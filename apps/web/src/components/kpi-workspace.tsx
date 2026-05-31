"use client";

import { useState } from "react";
import { createKpiAssignmentAction } from "@/app/actions";
import { Card, ProgressBar, SectionTitle } from "@/components/ui";
import type { User } from "@/lib/types";

type KpiOverviewProps = {
  currentUser: User;
  categories: {
    id: string;
    name: string;
    color: string | null;
  }[];
  kpis: {
    id: string;
    name: string;
    description: string | null;
    categoryName: string | null;
    departmentName: string | null;
    updateFrequency: string;
    calculationType: string;
    unit: string | null;
  }[];
  assignments: {
    id: string;
    kpiId: string;
    kpiName: string;
    status: string;
    owner: User;
    approver: User | null;
    periodLabel: string;
    targetValue: number;
    currentValue: number;
    score: number;
    weight: number;
    trafficLight: "RED" | "YELLOW" | "GREEN";
    latestNote: string;
    checkIns: {
      id: string;
      value: number;
      progress: number;
      confidence: string;
      note: string;
      trafficLight: string;
      scoreSnapshot: number;
      createdAt: string;
      userId: string;
    }[];
  }[];
  users: User[];
};

const trafficTone: Record<string, string> = {
  GREEN: "var(--success)",
  YELLOW: "var(--warning)",
  RED: "var(--danger)"
};

export function KpiWorkspace(props: KpiOverviewProps) {
  const [assignments, setAssignments] = useState(props.assignments);
  const [activeAssignmentId, setActiveAssignmentId] = useState(props.assignments[0]?.id ?? "");
  const [valueDraft, setValueDraft] = useState("");
  const [noteDraft, setNoteDraft] = useState("");
  const [confidenceDraft, setConfidenceDraft] = useState<"LOW" | "MEDIUM" | "HIGH">("MEDIUM");

  const activeAssignment =
    assignments.find((assignment) => assignment.id === activeAssignmentId) ?? assignments[0];

  async function handleApprove(assignmentId: string) {
    await fetch(`/api/kpi/assignments/${assignmentId}/approve`, {
      method: "POST"
    });

    setAssignments((current) =>
      current.map((assignment) =>
        assignment.id === assignmentId
          ? {
              ...assignment,
              status: "ACTIVE"
            }
          : assignment
      )
    );
  }

  async function handleCheckIn() {
    if (!activeAssignment || !valueDraft) {
      return;
    }

    const value = Number(valueDraft);
    await fetch(`/api/kpi/assignments/${activeAssignment.id}/check-ins`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        value,
        note: noteDraft,
        confidence: confidenceDraft
      })
    });

    const score = Math.max(0, Math.min(100, Math.round((value / Math.max(activeAssignment.targetValue, 1)) * 100)));
    const trafficLight = score >= 85 ? "GREEN" : score >= 60 ? "YELLOW" : "RED";

    setAssignments((current) =>
      current.map((assignment) =>
        assignment.id === activeAssignment.id
          ? {
              ...assignment,
              currentValue: value,
              score,
              trafficLight,
              latestNote: noteDraft,
              checkIns: [
                {
                  id: `local-${Date.now()}`,
                  value,
                  progress: score,
                  confidence: confidenceDraft,
                  note: noteDraft,
                  trafficLight,
                  scoreSnapshot: score,
                  createdAt: new Date().toISOString(),
                  userId: props.currentUser.id
                },
                ...assignment.checkIns
              ]
            }
          : assignment
      )
    );

    setValueDraft("");
    setNoteDraft("");
    setConfidenceDraft("MEDIUM");
  }

  return (
    <div className="page-grid">
      <Card>
        <SectionTitle>KPI categories</SectionTitle>
        <div className="project-grid">
          {props.categories.map((category) => (
            <div key={category.id} className="task-card">
              <strong>{category.name}</strong>
              <div className="muted">{category.color}</div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <SectionTitle>Tạo KPI assignment</SectionTitle>
        <form action={createKpiAssignmentAction} className="project-grid">
          <select className="select" name="kpiId" defaultValue={props.kpis[0]?.id}>
            {props.kpis.map((kpi) => (
              <option key={kpi.id} value={kpi.id}>
                {kpi.name} · {kpi.categoryName ?? "General"}
              </option>
            ))}
          </select>
          <select className="select" name="ownerId" defaultValue={props.currentUser.id}>
            {props.users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} · {user.department}
              </option>
            ))}
          </select>
          <select className="select" name="approverId" defaultValue={props.users[0]?.id}>
            {props.users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} · {user.role}
              </option>
            ))}
          </select>
          <input className="input" name="periodLabel" placeholder="2026-W24 / 2026-Q3" defaultValue="2026-W24" />
          <input className="input" name="targetValue" type="number" defaultValue={100} placeholder="Target" />
          <input className="input" name="weight" type="number" defaultValue={20} placeholder="Weight %" />
          <button className="button" type="submit">
            Tạo assignment
          </button>
        </form>
      </Card>

      <Card>
        <SectionTitle>KPI library</SectionTitle>
        {props.kpis.map((kpi) => (
          <div key={kpi.id} className="task-card">
            <div className="row">
              <strong>{kpi.name}</strong>
              <span className="tag">{kpi.categoryName}</span>
            </div>
            <p className="muted">{kpi.description}</p>
            <div className="task-meta">
              <span>{kpi.departmentName}</span>
              <span>{kpi.updateFrequency}</span>
              <span>{kpi.calculationType}</span>
              <span>{kpi.unit}</span>
            </div>
          </div>
        ))}
      </Card>

      <div className="split-grid">
        <Card>
          <SectionTitle>KPI assignments</SectionTitle>
          {assignments.map((assignment) => (
            <div
              key={assignment.id}
              className="task-card"
              onClick={() => setActiveAssignmentId(assignment.id)}
              style={{
                cursor: "pointer",
                outline: activeAssignment?.id === assignment.id ? "2px solid rgba(13,107,99,0.25)" : undefined
              }}
            >
              <div className="row">
                <strong>{assignment.kpiName}</strong>
                <span
                  className="tag"
                  style={{
                    background: `${trafficTone[assignment.trafficLight]}22`,
                    color: trafficTone[assignment.trafficLight]
                  }}
                >
                  {assignment.trafficLight}
                </span>
              </div>
              <div className="task-meta">
                <span>{assignment.status}</span>
                <span>Owner {assignment.owner.name}</span>
                <span>Approver {assignment.approver?.name ?? "N/A"}</span>
                <span>{assignment.periodLabel}</span>
              </div>
              <div style={{ marginTop: 12 }}>
                <ProgressBar value={assignment.score} />
              </div>
              <div className="task-meta" style={{ marginTop: 8 }}>
                <span>
                  {assignment.currentValue}/{assignment.targetValue}
                </span>
                <span>Weight {assignment.weight}%</span>
              </div>
              {assignment.status === "PENDING_APPROVAL" && assignment.approver?.id === props.currentUser.id && (
                <button
                  type="button"
                  className="button"
                  style={{ marginTop: 12 }}
                  onClick={(event) => {
                    event.stopPropagation();
                    void handleApprove(assignment.id);
                  }}
                >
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
                <div className="task-meta" style={{ marginTop: 8 }}>
                  <span>Status {activeAssignment.status}</span>
                  <span>Target {activeAssignment.targetValue}</span>
                  <span>Current {activeAssignment.currentValue}</span>
                </div>
                <p className="muted" style={{ marginBottom: 0 }}>
                  {activeAssignment.latestNote || "Chưa có ghi chú mới."}
                </p>
              </div>

              <div className="project-grid">
                <input
                  className="input"
                  type="number"
                  value={valueDraft}
                  onChange={(event) => setValueDraft(event.target.value)}
                  placeholder="Giá trị check-in mới"
                />
                <select
                  className="select"
                  value={confidenceDraft}
                  onChange={(event) => setConfidenceDraft(event.target.value as "LOW" | "MEDIUM" | "HIGH")}
                >
                  <option value="LOW">Low confidence</option>
                  <option value="MEDIUM">Medium confidence</option>
                  <option value="HIGH">High confidence</option>
                </select>
                <input
                  className="input"
                  value={noteDraft}
                  onChange={(event) => setNoteDraft(event.target.value)}
                  placeholder="Comment / note khi check-in"
                />
                <button
                  type="button"
                  className="button"
                  disabled={activeAssignment.owner.id !== props.currentUser.id}
                  onClick={() => void handleCheckIn()}
                >
                  Submit check-in
                </button>
              </div>

              <div className="divider" />
              <strong>Lịch sử check-in</strong>
              {activeAssignment.checkIns.length === 0 && <p className="muted">Chưa có check-in.</p>}
              {activeAssignment.checkIns.map((checkIn) => (
                <div key={checkIn.id} className="task-card">
                  <div className="row">
                    <strong>{new Date(checkIn.createdAt).toLocaleDateString("vi-VN")}</strong>
                    <span
                      className="tag"
                      style={{
                        background: `${trafficTone[checkIn.trafficLight]}22`,
                        color: trafficTone[checkIn.trafficLight]
                      }}
                    >
                      {checkIn.trafficLight}
                    </span>
                  </div>
                  <div className="task-meta">
                    <span>Value {checkIn.value}</span>
                    <span>Progress {checkIn.progress}%</span>
                    <span>{checkIn.confidence}</span>
                  </div>
                  <p className="muted" style={{ marginBottom: 0 }}>
                    {checkIn.note || "Không có ghi chú"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

