"use client";

import { useState } from "react";
import { createKeyResultAction, createObjectiveAction } from "@/app/actions";
import { Card, ProgressBar, SectionTitle } from "@/components/ui";
import type { User } from "@/lib/types";

type OkrWorkspaceProps = {
  currentUser: User;
  periods: {
    id: string;
    name: string;
    type: string;
    startDate: string;
    endDate: string;
  }[];
  objectives: {
    id: string;
    title: string;
    description: string;
    status: string;
    progress: number;
    health: "RED" | "YELLOW" | "GREEN";
    owner: User;
    approver: User | null;
    parentId: string | null;
    periodName: string;
    departmentName: string;
    keyResults: {
      id: string;
      title: string;
      description: string;
      targetValue: number;
      currentValue: number;
      unit: string;
      progress: number;
      health: "RED" | "YELLOW" | "GREEN";
      linkedKpiId: string | null;
      linkedKpiName: string | null;
      checkIns: {
        id: string;
        value: number;
        progress: number;
        confidence: string;
        note: string;
        health: string;
        createdAt: string;
        userId: string;
      }[];
      linkedTasks: {
        id: string;
        title: string;
      }[];
    }[];
  }[];
  users: User[];
};

const tone: Record<string, string> = {
  GREEN: "var(--success)",
  YELLOW: "var(--warning)",
  RED: "var(--danger)"
};

export function OkrWorkspace(props: OkrWorkspaceProps) {
  const [objectives, setObjectives] = useState(props.objectives);
  const [activeObjectiveId, setActiveObjectiveId] = useState(props.objectives[0]?.id ?? "");
  const [activeKeyResultId, setActiveKeyResultId] = useState(props.objectives[0]?.keyResults[0]?.id ?? "");
  const [valueDraft, setValueDraft] = useState("");
  const [noteDraft, setNoteDraft] = useState("");
  const [confidenceDraft, setConfidenceDraft] = useState<"LOW" | "MEDIUM" | "HIGH">("MEDIUM");

  const activeObjective = objectives.find((objective) => objective.id === activeObjectiveId) ?? objectives[0];
  const activeKeyResult =
    activeObjective?.keyResults.find((keyResult) => keyResult.id === activeKeyResultId) ??
    activeObjective?.keyResults[0];

  async function handleCheckIn() {
    if (!activeKeyResult || !valueDraft) {
      return;
    }

    const value = Number(valueDraft);
    await fetch(`/api/okr/key-results/${activeKeyResult.id}/check-ins`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        value,
        note: noteDraft,
        confidence: confidenceDraft
      })
    });

    const progress = Math.max(0, Math.min(100, Math.round((value / Math.max(activeKeyResult.targetValue, 1)) * 100)));
    const health: "RED" | "YELLOW" | "GREEN" = progress >= 85 ? "GREEN" : progress >= 60 ? "YELLOW" : "RED";

    setObjectives((current) =>
      current.map((objective) => {
        if (objective.id !== activeObjective?.id) {
          return objective;
        }

        const nextKeyResults = objective.keyResults.map((kr) =>
          kr.id === activeKeyResult.id
            ? {
                ...kr,
                currentValue: value,
                progress,
                health,
                checkIns: [
                  {
                    id: `okr-${Date.now()}`,
                    value,
                    progress,
                    confidence: confidenceDraft,
                    note: noteDraft,
                    health,
                    createdAt: new Date().toISOString(),
                    userId: props.currentUser.id
                  },
                  ...kr.checkIns
                ]
              }
            : kr
        );

        const objectiveProgress =
          nextKeyResults.length === 0
            ? 0
            : Math.round(nextKeyResults.reduce((sum, kr) => sum + kr.progress, 0) / nextKeyResults.length);

        return {
          ...objective,
          progress: objectiveProgress,
          health: (objectiveProgress >= 85 ? "GREEN" : objectiveProgress >= 60 ? "YELLOW" : "RED") as "RED" | "YELLOW" | "GREEN",
          keyResults: nextKeyResults
        };
      })
    );

    setValueDraft("");
    setNoteDraft("");
    setConfidenceDraft("MEDIUM");
  }

  return (
    <div className="page-grid">
      <Card>
        <SectionTitle>OKR periods</SectionTitle>
        <div className="project-grid">
          {props.periods.map((period) => (
            <div key={period.id} className="task-card">
              <strong>{period.name}</strong>
              <div className="muted">{period.type}</div>
              <div className="muted">
                {new Date(period.startDate).toLocaleDateString("vi-VN")} - {new Date(period.endDate).toLocaleDateString("vi-VN")}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <SectionTitle>Tạo objective</SectionTitle>
        <form action={createObjectiveAction} className="project-grid">
          <select className="select" name="periodId" defaultValue={props.periods[0]?.id}>
            {props.periods.map((period) => (
              <option key={period.id} value={period.id}>
                {period.name}
              </option>
            ))}
          </select>
          <select className="select" name="ownerId" defaultValue={props.currentUser.id}>
            {props.users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
          <select className="select" name="approverId" defaultValue={props.users[0]?.id}>
            {props.users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
          <input className="input" name="departmentId" placeholder="DepartmentId (optional)" />
          <select className="select" name="parentId" defaultValue="">
            <option value="">No parent objective</option>
            {props.objectives.map((objective) => (
              <option key={objective.id} value={objective.id}>
                {objective.title}
              </option>
            ))}
          </select>
          <input className="input" name="title" placeholder="Objective title" />
          <input className="input" name="description" placeholder="Objective description" />
          <button className="button" type="submit">
            Tạo objective
          </button>
        </form>
      </Card>

      <Card>
        <SectionTitle>Tạo key result</SectionTitle>
        <form action={createKeyResultAction} className="project-grid">
          <select className="select" name="objectiveId" defaultValue={props.objectives[0]?.id}>
            {props.objectives.map((objective) => (
              <option key={objective.id} value={objective.id}>
                {objective.title}
              </option>
            ))}
          </select>
          <input className="input" name="title" placeholder="Key result title" />
          <input className="input" name="description" placeholder="Key result description" />
          <input className="input" type="number" name="targetValue" defaultValue={100} placeholder="Target value" />
          <input className="input" name="unit" placeholder="% / users / deals" defaultValue="%" />
          <input className="input" name="linkedKpiId" placeholder="Linked KPI ID (optional)" />
          <button className="button" type="submit">
            Tạo key result
          </button>
        </form>
      </Card>

      <div className="split-grid">
        <Card>
          <SectionTitle>Objectives</SectionTitle>
          {objectives.map((objective) => (
            <div
              key={objective.id}
              className="task-card"
              onClick={() => {
                setActiveObjectiveId(objective.id);
                setActiveKeyResultId(objective.keyResults[0]?.id ?? "");
              }}
              style={{
                cursor: "pointer",
                outline: activeObjective?.id === objective.id ? "2px solid rgba(13,107,99,0.25)" : undefined
              }}
            >
              <div className="row">
                <strong>{objective.title}</strong>
                <span className="tag" style={{ background: `${tone[objective.health]}22`, color: tone[objective.health] }}>
                  {objective.health}
                </span>
              </div>
              <p className="muted">{objective.description}</p>
              <div className="task-meta">
                <span>{objective.periodName}</span>
                <span>{objective.departmentName}</span>
                <span>Owner {objective.owner.name}</span>
                <span>{objective.parentId ? "Aligned" : "Top level"}</span>
              </div>
              <div style={{ marginTop: 12 }}>
                <ProgressBar value={objective.progress} />
              </div>
            </div>
          ))}
        </Card>

        <Card>
          <SectionTitle>Key Results</SectionTitle>
          {!activeObjective && <p className="muted">Chưa có objective.</p>}
          {activeObjective && (
            <div className="stack-sm">
              <div className="mini-card">
                <strong>{activeObjective.title}</strong>
                <p className="muted" style={{ marginBottom: 0 }}>{activeObjective.description}</p>
              </div>

              {activeObjective.keyResults.map((kr) => (
                <div
                  key={kr.id}
                  className="task-card"
                  onClick={() => setActiveKeyResultId(kr.id)}
                  style={{
                    cursor: "pointer",
                    outline: activeKeyResult?.id === kr.id ? "2px solid rgba(13,107,99,0.25)" : undefined
                  }}
                >
                  <div className="row">
                    <strong>{kr.title}</strong>
                    <span className="tag" style={{ background: `${tone[kr.health]}22`, color: tone[kr.health] }}>
                      {kr.health}
                    </span>
                  </div>
                  <p className="muted">{kr.description}</p>
                  <div className="task-meta">
                    <span>
                      {kr.currentValue}/{kr.targetValue} {kr.unit}
                    </span>
                    <span>{kr.linkedKpiName ?? "No KPI link"}</span>
                    <span>{kr.linkedTasks.length} linked tasks</span>
                  </div>
                  <div style={{ marginTop: 12 }}>
                    <ProgressBar value={kr.progress} />
                  </div>
                </div>
              ))}

              {activeKeyResult && (
                <>
                  <div className="divider" />
                  <strong>Weekly check-in</strong>
                  <div className="project-grid">
                    <input
                      className="input"
                      type="number"
                      value={valueDraft}
                      onChange={(event) => setValueDraft(event.target.value)}
                      placeholder="Current value"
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
                      placeholder="Check-in note"
                    />
                    <button
                      type="button"
                      className="button"
                      disabled={activeObjective.owner.id !== props.currentUser.id}
                      onClick={() => void handleCheckIn()}
                    >
                      Submit check-in
                    </button>
                  </div>

                  <div className="divider" />
                  <strong>Check-in history</strong>
                  {activeKeyResult.checkIns.length === 0 && <p className="muted">Chưa có check-in.</p>}
                  {activeKeyResult.checkIns.map((checkIn) => (
                    <div key={checkIn.id} className="task-card">
                      <div className="row">
                        <strong>{new Date(checkIn.createdAt).toLocaleDateString("vi-VN")}</strong>
                        <span className="tag" style={{ background: `${tone[checkIn.health]}22`, color: tone[checkIn.health] }}>
                          {checkIn.health}
                        </span>
                      </div>
                      <div className="task-meta">
                        <span>Value {checkIn.value}</span>
                        <span>Progress {checkIn.progress}%</span>
                        <span>{checkIn.confidence}</span>
                      </div>
                      <p className="muted" style={{ marginBottom: 0 }}>{checkIn.note || "Không có ghi chú"}</p>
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
