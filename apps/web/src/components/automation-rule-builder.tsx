"use client";

import { useState } from "react";
import { createAutomationRuleAction } from "@/app/actions";
import { Card, SectionTitle } from "@/components/ui";
import type { User } from "@/lib/types";

type RuleDraft = {
  name: string;
  description: string;
  triggerType: string;
  actionType: string;
  audience: string;
  conditionField: string;
  conditionValue: string;
  titleTemplate: string;
  messageTemplate: string;
  cronExpression: string;
  runAsUserId: string;
};

type Props = { users: User[] };

const triggers = [
  { value: "TASK_CREATED", label: "Task is created" },
  { value: "TASK_STATUS_CHANGED", label: "Task status changes to" },
  { value: "TASK_COMPLETED", label: "Task is completed" },
  { value: "KPI_BELOW_THRESHOLD", label: "KPI score falls below" },
  { value: "REVIEW_CYCLE_STARTED", label: "Review cycle starts" },
  { value: "SCHEDULED", label: "Scheduled (cron)" }
];

const actions = [
  { value: "SEND_NOTIFICATION", label: "Send in-app notification" },
  { value: "SEND_EMAIL", label: "Send email" },
  { value: "CALL_WEBHOOK", label: "Call webhook" },
  { value: "CHANGE_TASK_STATUS", label: "Change task status" }
];

const audiences = [
  { value: "task_assignee", label: "Task assignee" },
  { value: "task_reporter", label: "Task reporter" },
  { value: "kpi_owner_and_approver", label: "KPI owner & approver" },
  { value: "review_participants", label: "Review participants" }
];

export function AutomationRuleBuilder({ users }: Props) {
  const [draft, setDraft] = useState<RuleDraft>({
    name: "", description: "", triggerType: "TASK_CREATED", actionType: "SEND_NOTIFICATION",
    audience: "task_assignee", conditionField: "", conditionValue: "",
    titleTemplate: "", messageTemplate: "", cronExpression: "", runAsUserId: ""
  });

  function set<K extends keyof RuleDraft>(key: K, value: RuleDraft[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <Card>
      <SectionTitle>Visual rule builder</SectionTitle>
      <div className="stack-sm">
        <div className="mini-card" style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <strong>WHEN</strong>
          <select className="select" value={draft.triggerType} onChange={(e) => set("triggerType", e.target.value)}>
            {triggers.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          {draft.triggerType === "KPI_BELOW_THRESHOLD" && (
            <input className="input" type="number" placeholder="Threshold score" style={{ maxWidth: 120 }}
              value={draft.conditionValue} onChange={(e) => set("conditionValue", e.target.value)} />
          )}
        </div>

        <div className="mini-card" style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <strong>IF</strong>
          <select className="select" value={draft.conditionField} onChange={(e) => set("conditionField", e.target.value)}>
            <option value="">No condition</option>
            <option value="scoreBelow">Score is below</option>
          </select>
          {draft.conditionField === "scoreBelow" && (
            <input className="input" type="number" placeholder="Value" style={{ maxWidth: 100 }}
              value={draft.conditionValue} onChange={(e) => set("conditionValue", e.target.value)} />
          )}
        </div>

        <div className="mini-card" style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <strong>THEN</strong>
          <select className="select" value={draft.actionType} onChange={(e) => set("actionType", e.target.value)}>
            {actions.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
          </select>
          <select className="select" value={draft.audience} onChange={(e) => set("audience", e.target.value)}>
            {audiences.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
          </select>
        </div>

        <form action={createAutomationRuleAction} className="stack-sm">
          <input type="hidden" name="triggerType" value={draft.triggerType} />
          <input type="hidden" name="actionType" value={draft.actionType} />
          <input type="hidden" name="audience" value={draft.audience} />
          <input type="hidden" name="conditionField" value={draft.conditionField} />
          <input type="hidden" name="conditionValue" value={draft.conditionValue} />
          <input type="hidden" name="runAsUserId" value={draft.runAsUserId} />

          <input className="input" name="name" value={draft.name} onChange={(e) => set("name", e.target.value)} placeholder="Rule name" required />
          <input className="input" name="description" value={draft.description} onChange={(e) => set("description", e.target.value)} placeholder="Description" />
          <input className="input" name="titleTemplate" value={draft.titleTemplate} onChange={(e) => set("titleTemplate", e.target.value)} placeholder="Notification title" />
          <input className="input" name="messageTemplate" value={draft.messageTemplate} onChange={(e) => set("messageTemplate", e.target.value)} placeholder="Notification message" />
          {draft.triggerType === "SCHEDULED" && (
            <input className="input" name="cronExpression" placeholder="Cron expression (e.g. 0 8 * * 1)" />
          )}
          <select className="select" name="runAsUserId" value={draft.runAsUserId} onChange={(e) => set("runAsUserId", e.target.value)}>
            <option value="">Run as current user</option>
            {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
          <button type="submit" className="button">Create rule</button>
        </form>
      </div>
    </Card>
  );
}
