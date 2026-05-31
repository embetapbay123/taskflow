"use client";

import { useState } from "react";
import { toggleAutomationRuleAction, runAutomationRuleAction } from "@/app/actions";
import { Card, SectionTitle } from "@/components/ui";
import { AutomationRuleBuilder } from "@/components/automation-rule-builder";
import type { User } from "@/lib/types";

type Props = {
  currentUser: User;
  rules: {
    id: string; name: string; description: string; triggerType: string; actionType: string;
    isActive: boolean; isSystem: boolean; cronExpression: string; lastRunAt: string | null;
    runAsUserName: string; conditionSummary: string; actionSummary: string;
  }[];
  executions: {
    id: string; ruleId: string; ruleName: string; status: string;
    resultSummary: string; errorMessage: string; createdAt: string;
  }[];
  users: User[];
};

export function AutomationsWorkspace(props: Props) {
  const canManage = props.currentUser.permissions?.includes("automation.manage");
  const [showBuilder, setShowBuilder] = useState(false);

  return (
    <div className="page-grid">
      {!canManage ? (
        <Card>
          <SectionTitle>Access denied</SectionTitle>
          <p className="muted">You need automation.manage permission to configure rules.</p>
        </Card>
      ) : (
        <>
          <div className="toolbar">
            <button type="button" className="button" onClick={() => setShowBuilder(!showBuilder)}>
              {showBuilder ? "Close builder" : "New rule (visual)"}
            </button>
          </div>

          {showBuilder && <AutomationRuleBuilder users={props.users} />}

          <div className="split-grid">
            <Card>
              <SectionTitle>Rules ({props.rules.length})</SectionTitle>
              {props.rules.map((rule) => (
                <div key={rule.id} className="task-card">
                  <div className="row"><strong>{rule.name}</strong><span className="tag">{rule.isActive ? "ACTIVE" : "PAUSED"}</span></div>
                  <p className="muted">{rule.description}</p>
                  <div className="task-meta"><span>{rule.triggerType}</span><span>{rule.actionType}</span><span>{rule.actionSummary}</span></div>
                  <div className="task-meta"><span>Condition: {rule.conditionSummary}</span><span>Run as: {rule.runAsUserName}</span></div>
                  <div className="row" style={{ marginTop: 8 }}>
                    <form action={toggleAutomationRuleAction}><input type="hidden" name="ruleId" value={rule.id} /><button type="submit" className="ghost-button">{rule.isActive ? "Pause" : "Activate"}</button></form>
                    <form action={runAutomationRuleAction}><input type="hidden" name="ruleId" value={rule.id} /><button type="submit" className="button">Run now</button></form>
                  </div>
                </div>
              ))}
            </Card>

            <Card>
              <SectionTitle>Execution history</SectionTitle>
              {props.executions.map((ex) => (
                <div key={ex.id} className="task-card">
                  <div className="row"><strong>{ex.ruleName}</strong><span className="tag">{ex.status}</span></div>
                  <p className="muted">{ex.resultSummary}</p>
                  <div className="task-meta"><span>{new Date(ex.createdAt).toLocaleString("vi-VN")}</span>{ex.errorMessage ? <span style={{ color: "var(--danger)" }}>{ex.errorMessage}</span> : null}</div>
                </div>
              ))}
              {props.executions.length === 0 && <p className="muted">No executions yet.</p>}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
