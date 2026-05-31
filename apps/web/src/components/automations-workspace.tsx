"use client";

import {
  createAutomationRuleAction,
  runAutomationRuleAction,
  toggleAutomationRuleAction
} from "@/app/actions";
import { Card, SectionTitle } from "@/components/ui";
import type { User } from "@/lib/types";

type AutomationsWorkspaceProps = {
  currentUser: User;
  rules: {
    id: string;
    name: string;
    description: string;
    triggerType: string;
    actionType: string;
    isActive: boolean;
    isSystem: boolean;
    cronExpression: string;
    lastRunAt: string | null;
    runAsUserName: string;
    conditionSummary: string;
    actionSummary: string;
  }[];
  executions: {
    id: string;
    ruleId: string;
    ruleName: string;
    status: string;
    resultSummary: string;
    errorMessage: string;
    createdAt: string;
  }[];
  users: User[];
};

export function AutomationsWorkspace(props: AutomationsWorkspaceProps) {
  const canManage = props.currentUser.permissions?.includes("automation.manage");

  return (
    <div className="page-grid">
      {!canManage ? (
        <Card>
          <SectionTitle>Automation access</SectionTitle>
          <p className="muted">
            Tài khoản hiện tại chưa có quyền cấu hình automation. Đăng nhập bằng manager, director hoặc admin để quản trị rule engine.
          </p>
        </Card>
      ) : (
        <>
          <div className="split-grid">
            <Card>
              <SectionTitle>Automation rules</SectionTitle>
              {props.rules.map((rule) => (
                <div key={rule.id} className="task-card">
                  <div className="row">
                    <strong>{rule.name}</strong>
                    <span className="tag">{rule.isActive ? "ACTIVE" : "PAUSED"}</span>
                  </div>
                  <p className="muted" style={{ marginBottom: 10 }}>{rule.description}</p>
                  <div className="task-meta">
                    <span>{rule.triggerType}</span>
                    <span>{rule.actionType}</span>
                    <span>{rule.actionSummary}</span>
                  </div>
                  <div className="task-meta" style={{ marginTop: 8 }}>
                    <span>Condition: {rule.conditionSummary}</span>
                    <span>Run as: {rule.runAsUserName}</span>
                    <span>{rule.lastRunAt ? new Date(rule.lastRunAt).toLocaleString("vi-VN") : "No runs yet"}</span>
                  </div>
                  <div className="row" style={{ marginTop: 12 }}>
                    <form action={toggleAutomationRuleAction}>
                      <input type="hidden" name="ruleId" value={rule.id} />
                      <button type="submit" className="ghost-button">
                        {rule.isActive ? "Tạm dừng" : "Kích hoạt"}
                      </button>
                    </form>
                    <form action={runAutomationRuleAction}>
                      <input type="hidden" name="ruleId" value={rule.id} />
                      <button type="submit" className="button">
                        Chạy thử
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </Card>

            <Card>
              <SectionTitle>Create rule</SectionTitle>
              <form action={createAutomationRuleAction} className="stack-sm">
                <input className="input" name="name" placeholder="Rule name" />
                <input className="input" name="description" placeholder="Description" />
                <select className="select" name="triggerType" defaultValue="TASK_CREATED">
                  <option value="TASK_CREATED">TASK_CREATED</option>
                  <option value="TASK_STATUS_CHANGED">TASK_STATUS_CHANGED</option>
                  <option value="TASK_COMPLETED">TASK_COMPLETED</option>
                  <option value="KPI_BELOW_THRESHOLD">KPI_BELOW_THRESHOLD</option>
                  <option value="REVIEW_CYCLE_STARTED">REVIEW_CYCLE_STARTED</option>
                  <option value="SCHEDULED">SCHEDULED</option>
                </select>
                <select className="select" name="actionType" defaultValue="SEND_NOTIFICATION">
                  <option value="SEND_NOTIFICATION">SEND_NOTIFICATION</option>
                  <option value="SEND_EMAIL">SEND_EMAIL</option>
                  <option value="CALL_WEBHOOK">CALL_WEBHOOK</option>
                  <option value="CHANGE_TASK_STATUS">CHANGE_TASK_STATUS</option>
                </select>
                <select className="select" name="audience" defaultValue="task_assignee">
                  <option value="task_assignee">task_assignee</option>
                  <option value="task_reporter">task_reporter</option>
                  <option value="task_assignee_and_reporter">task_assignee_and_reporter</option>
                  <option value="kpi_owner_and_approver">kpi_owner_and_approver</option>
                  <option value="review_participants">review_participants</option>
                  <option value="explicit">explicit</option>
                </select>
                <input className="input" name="conditionField" placeholder="Condition field, vd scoreBelow" />
                <input className="input" name="conditionValue" placeholder="Condition value, vd 60" />
                <input className="input" name="titleTemplate" placeholder="Title template" />
                <input className="input" name="messageTemplate" placeholder="Message template" />
                <input className="input" name="cronExpression" placeholder="Cron (optional)" />
                <select className="select" name="runAsUserId" defaultValue="">
                  <option value="">Current user</option>
                  {props.users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name}
                    </option>
                  ))}
                </select>
                <button type="submit" className="button">
                  Tạo automation rule
                </button>
              </form>
            </Card>
          </div>

          <Card>
            <SectionTitle>Execution history</SectionTitle>
            {props.executions.map((execution) => (
              <div key={execution.id} className="task-card">
                <div className="row">
                  <strong>{execution.ruleName}</strong>
                  <span className="tag">{execution.status}</span>
                </div>
                <p className="muted" style={{ marginBottom: 8 }}>{execution.resultSummary || "No summary"}</p>
                <div className="task-meta">
                  <span>{new Date(execution.createdAt).toLocaleString("vi-VN")}</span>
                  {execution.errorMessage ? <span>{execution.errorMessage}</span> : null}
                </div>
              </div>
            ))}
          </Card>
        </>
      )}
    </div>
  );
}
