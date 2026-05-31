"use client";

import { useState } from "react";
import { Card, ProgressBar, SectionTitle } from "@/components/ui";
import type { User } from "@/lib/types";

type ReportsWorkspaceProps = {
  currentUser: User;
  dashboard: {
    totalTasks: number;
    completedTasks: number;
    activeProjects: number;
    avgKpiScore: number;
    avgOkrProgress: number;
    avgPerformanceScore: number;
  };
  workload: {
    userId: string;
    userName: string;
    openTasks: number;
    estimateHours: number;
    actualHours: number;
  }[];
  projectHealth: {
    projectId: string;
    name: string;
    progress: number;
    health: string;
  }[];
  kpiReport: {
    ownerName: string;
    assignmentCount: number;
    avgScore: number;
  }[];
  okrReport: {
    ownerName: string;
    objectiveCount: number;
    avgProgress: number;
  }[];
  performanceReport: {
    revieweeName: string;
    performanceScore: number;
    bonusAmount: number;
    cycleName: string;
  }[];
  exports: {
    id: string;
    type: string;
    format: string;
    status: string;
    fileName: string;
    createdAt: string;
    completedAt: string | null;
    requestedByName: string;
  }[];
  scheduledReports: {
    id: string;
    name: string;
    type: string;
    format: string;
    frequency: string;
    recipientMode: string;
    isActive: boolean;
    nextRunAt: string | null;
    lastRunAt: string | null;
  }[];
};

type BonusPreview = {
  multiplier: number;
  totalCurrent: number;
  totalSimulated: number;
  rows: {
    revieweeName: string;
    cycleName: string;
    baseSalary: number;
    currentBonus: number;
    simulatedBonus: number;
    performanceScore: number;
  }[];
} | null;

export function ReportsWorkspace(props: ReportsWorkspaceProps) {
  const [multiplier, setMultiplier] = useState("1");
  const [bonusPreview, setBonusPreview] = useState<BonusPreview>(null);
  const [exportType, setExportType] = useState("DASHBOARD");
  const [exportFormat, setExportFormat] = useState("JSON");
  const [exportFeedback, setExportFeedback] = useState("");
  const [scheduleName, setScheduleName] = useState("");
  const [scheduleType, setScheduleType] = useState("DASHBOARD");
  const [scheduleFormat, setScheduleFormat] = useState("JSON");
  const [scheduleFrequency, setScheduleFrequency] = useState("WEEKLY");
  const [scheduleRecipientMode, setScheduleRecipientMode] = useState("self");
  const [scheduleDayOfWeek, setScheduleDayOfWeek] = useState("1");
  const [scheduleDayOfMonth, setScheduleDayOfMonth] = useState("1");
  const [scheduleFeedback, setScheduleFeedback] = useState("");

  async function runSimulation() {
    const response = await fetch("/api/reports/bonus-simulate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        multiplier: Number(multiplier)
      })
    });
    const data = (await response.json()) as BonusPreview;
    setBonusPreview(data);
  }

  async function createExport() {
    setExportFeedback("Đang tạo export...");
    const response = await fetch("/api/reports/export", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        type: exportType,
        format: exportFormat
      })
    });

    if (!response.ok) {
      setExportFeedback("Tạo export thất bại.");
      return;
    }

    const data = (await response.json()) as { exportId: string; status: string };
    setExportFeedback(
      data.status === "PENDING"
        ? `Export ${data.exportId.slice(0, 8)} da vao queue va se duoc worker xu ly.`
        : `Đã tạo export ${data.exportId.slice(0, 8)} với trạng thái ${data.status}. Tải lại trang để thấy file mới nhất.`
    );
  }

  async function createScheduledReport() {
    setScheduleFeedback("Đang tạo lịch báo cáo...");
    const response = await fetch("/api/reports/scheduled", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: scheduleName,
        type: scheduleType,
        format: scheduleFormat,
        frequency: scheduleFrequency,
        recipientMode: scheduleRecipientMode,
        dayOfWeek: Number(scheduleDayOfWeek),
        dayOfMonth: Number(scheduleDayOfMonth)
      })
    });

    if (!response.ok) {
      setScheduleFeedback("Tạo lịch báo cáo thất bại.");
      return;
    }

    setScheduleFeedback("Đã tạo scheduled report. Tải lại trang để thấy item mới.");
    setScheduleName("");
  }

  async function runScheduledReport(reportId: string) {
    setScheduleFeedback("Đang chạy lịch báo cáo...");
    const response = await fetch(`/api/reports/scheduled/${reportId}/run`, {
      method: "POST"
    });
    if (!response.ok) {
      setScheduleFeedback("Chạy lịch báo cáo thất bại.");
      return;
    }
    const data = (await response.json()) as { status: string };
    setScheduleFeedback(
      data.status === "QUEUED"
        ? "Lịch báo cáo đã được đưa vào background queue."
        : "Đã chạy lịch báo cáo. Tải lại trang để thấy export và notification mới."
    );
  }

  async function toggleScheduledReport(reportId: string) {
    setScheduleFeedback("Đang cập nhật lịch báo cáo...");
    const response = await fetch(`/api/reports/scheduled/${reportId}`, {
      method: "PATCH"
    });
    if (!response.ok) {
      setScheduleFeedback("Cập nhật lịch báo cáo thất bại.");
      return;
    }
    setScheduleFeedback("Đã cập nhật trạng thái scheduled report. Tải lại trang để thấy thay đổi.");
  }

  return (
    <div className="page-grid">
      <Card>
        <SectionTitle>Executive dashboard</SectionTitle>
        <div className="stat-grid">
          <div className="mini-card">
            <div className="section-kicker">Tasks</div>
            <div className="metric-value">{props.dashboard.completedTasks}/{props.dashboard.totalTasks}</div>
            <div className="muted">Completed / total tasks</div>
          </div>
          <div className="mini-card">
            <div className="section-kicker">Projects</div>
            <div className="metric-value">{props.dashboard.activeProjects}</div>
            <div className="muted">Active projects</div>
          </div>
          <div className="mini-card">
            <div className="section-kicker">KPI</div>
            <div className="metric-value">{props.dashboard.avgKpiScore}</div>
            <div className="muted">Average KPI score</div>
          </div>
          <div className="mini-card">
            <div className="section-kicker">OKR</div>
            <div className="metric-value">{props.dashboard.avgOkrProgress}</div>
            <div className="muted">Average OKR progress</div>
          </div>
          <div className="mini-card">
            <div className="section-kicker">Performance</div>
            <div className="metric-value">{props.dashboard.avgPerformanceScore}</div>
            <div className="muted">Average review performance score</div>
          </div>
        </div>
      </Card>

      <div className="split-grid">
        <Card>
          <SectionTitle>Project health</SectionTitle>
          {props.projectHealth.map((project) => (
            <div key={project.projectId} className="task-card">
              <div className="row">
                <strong>{project.name}</strong>
                <span className="tag">{project.health}</span>
              </div>
              <div style={{ marginTop: 12 }}>
                <ProgressBar value={project.progress} />
              </div>
            </div>
          ))}
        </Card>

        <Card>
          <SectionTitle>Workload report</SectionTitle>
          {props.workload.map((item) => (
            <div key={item.userId} className="task-card">
              <div className="row">
                <strong>{item.userName}</strong>
                <span className="tag">{item.openTasks} open</span>
              </div>
              <div className="task-meta">
                <span>Estimate {item.estimateHours}h</span>
                <span>Actual {item.actualHours}h</span>
              </div>
            </div>
          ))}
        </Card>
      </div>

      <div className="split-grid">
        <Card>
          <SectionTitle>KPI report</SectionTitle>
          {props.kpiReport.map((item) => (
            <div key={item.ownerName} className="task-card">
              <div className="row">
                <strong>{item.ownerName}</strong>
                <span className="tag">{item.assignmentCount} assignments</span>
              </div>
              <div style={{ marginTop: 12 }}>
                <ProgressBar value={item.avgScore} />
              </div>
            </div>
          ))}
        </Card>

        <Card>
          <SectionTitle>OKR report</SectionTitle>
          {props.okrReport.map((item) => (
            <div key={item.ownerName} className="task-card">
              <div className="row">
                <strong>{item.ownerName}</strong>
                <span className="tag">{item.objectiveCount} objectives</span>
              </div>
              <div style={{ marginTop: 12 }}>
                <ProgressBar value={item.avgProgress} />
              </div>
            </div>
          ))}
        </Card>
      </div>

      <Card>
        <SectionTitle>Report export</SectionTitle>
        <div className="row">
          <select className="select" value={exportType} onChange={(event) => setExportType(event.target.value)}>
            <option value="DASHBOARD">DASHBOARD</option>
            <option value="TASKS">TASKS</option>
            <option value="KPI">KPI</option>
            <option value="OKR">OKR</option>
            <option value="WORKLOAD">WORKLOAD</option>
            <option value="PERFORMANCE">PERFORMANCE</option>
          </select>
          <select className="select" value={exportFormat} onChange={(event) => setExportFormat(event.target.value)}>
            <option value="JSON">JSON</option>
            <option value="CSV">CSV</option>
            <option value="EXCEL">Excel</option>
          </select>
          <button type="button" className="button" onClick={() => void createExport()}>
            Tạo export
          </button>
        </div>
        {exportFeedback ? <p className="muted">{exportFeedback}</p> : null}
        <div className="divider" />
        {props.exports.map((item) => (
          <div key={item.id} className="task-card">
            <div className="row">
              <strong>{item.fileName}</strong>
              <span className="tag">
                {item.type} · {item.format} · {item.status}
              </span>
            </div>
            <div className="task-meta">
              <span>Requested by {item.requestedByName}</span>
              <span>{new Date(item.createdAt).toLocaleString("vi-VN")}</span>
              {item.completedAt ? <span>Completed</span> : <span>Pending</span>}
            </div>
            {item.status === "COMPLETED" ? (
              <a
                href={`/api/reports/exports/${item.id}/download`}
                className="nav-link"
                style={{ display: "inline-flex", marginTop: 10 }}
              >
                Download
              </a>
            ) : null}
          </div>
        ))}
      </Card>

      <Card>
        <SectionTitle>Scheduled reports</SectionTitle>
        <div className="project-grid">
          <input
            className="input"
            value={scheduleName}
            onChange={(event) => setScheduleName(event.target.value)}
            placeholder="Tên lịch báo cáo"
          />
          <select className="select" value={scheduleType} onChange={(event) => setScheduleType(event.target.value)}>
            <option value="DASHBOARD">DASHBOARD</option>
            <option value="TASKS">TASKS</option>
            <option value="KPI">KPI</option>
            <option value="OKR">OKR</option>
            <option value="WORKLOAD">WORKLOAD</option>
            <option value="PERFORMANCE">PERFORMANCE</option>
          </select>
          <select className="select" value={scheduleFormat} onChange={(event) => setScheduleFormat(event.target.value)}>
            <option value="JSON">JSON</option>
            <option value="CSV">CSV</option>
          </select>
          <select className="select" value={scheduleFrequency} onChange={(event) => setScheduleFrequency(event.target.value)}>
            <option value="DAILY">DAILY</option>
            <option value="WEEKLY">WEEKLY</option>
            <option value="MONTHLY">MONTHLY</option>
          </select>
          <select className="select" value={scheduleRecipientMode} onChange={(event) => setScheduleRecipientMode(event.target.value)}>
            <option value="self">self</option>
            <option value="department">department</option>
          </select>
          <input
            className="input"
            type="number"
            min="0"
            max="6"
            value={scheduleDayOfWeek}
            onChange={(event) => setScheduleDayOfWeek(event.target.value)}
            placeholder="Day of week"
          />
          <input
            className="input"
            type="number"
            min="1"
            max="31"
            value={scheduleDayOfMonth}
            onChange={(event) => setScheduleDayOfMonth(event.target.value)}
            placeholder="Day of month"
          />
          <button type="button" className="button" onClick={() => void createScheduledReport()}>
            Tạo lịch báo cáo
          </button>
        </div>
        {scheduleFeedback ? <p className="muted">{scheduleFeedback}</p> : null}
        <div className="divider" />
        {props.scheduledReports.map((item) => (
          <div key={item.id} className="task-card">
            <div className="row">
              <strong>{item.name}</strong>
              <span className="tag">
                {item.frequency} · {item.isActive ? "ACTIVE" : "PAUSED"}
              </span>
            </div>
            <div className="task-meta">
              <span>{item.type}</span>
              <span>{item.format}</span>
              <span>{item.recipientMode}</span>
              <span>{item.nextRunAt ? new Date(item.nextRunAt).toLocaleString("vi-VN") : "No next run"}</span>
            </div>
            <div className="row" style={{ marginTop: 12 }}>
              <button type="button" className="ghost-button" onClick={() => void toggleScheduledReport(item.id)}>
                {item.isActive ? "Tạm dừng" : "Kích hoạt"}
              </button>
              <button type="button" className="button" onClick={() => void runScheduledReport(item.id)}>
                Run now
              </button>
            </div>
          </div>
        ))}
      </Card>

      <Card>
        <SectionTitle>Bonus simulation wizard</SectionTitle>
        {props.currentUser.permissions?.includes("salary.view") ? (
          <div className="stack-sm">
            <div className="row">
              <input
                className="input"
                type="number"
                step="0.1"
                value={multiplier}
                onChange={(event) => setMultiplier(event.target.value)}
                placeholder="Simulation multiplier"
                style={{ maxWidth: 200 }}
              />
              <button type="button" className="button" onClick={() => void runSimulation()}>
                Chạy simulation
              </button>
            </div>

            {bonusPreview && (
              <>
                <div className="mini-card">
                  <div className="task-meta">
                    <span>Total current {bonusPreview.totalCurrent}</span>
                    <span>Total simulated {bonusPreview.totalSimulated}</span>
                    <span>Multiplier {bonusPreview.multiplier}</span>
                  </div>
                </div>
                {bonusPreview.rows.map((row) => (
                  <div key={`${row.revieweeName}-${row.cycleName}`} className="task-card">
                    <div className="row">
                      <strong>{row.revieweeName}</strong>
                      <span className="tag">{row.cycleName}</span>
                    </div>
                    <div className="task-meta">
                      <span>Base {row.baseSalary}</span>
                      <span>Current bonus {row.currentBonus}</span>
                      <span>Simulated {row.simulatedBonus}</span>
                      <span>Performance {row.performanceScore}</span>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        ) : (
          <p className="muted">Bạn không có quyền xem dữ liệu bonus.</p>
        )}
      </Card>

      <Card>
        <SectionTitle>Performance report</SectionTitle>
        {props.performanceReport.map((item) => (
          <div key={`${item.revieweeName}-${item.cycleName}`} className="task-card">
            <div className="row">
              <strong>{item.revieweeName}</strong>
              <span className="tag">{item.cycleName}</span>
            </div>
            <div className="task-meta">
              <span>Performance {item.performanceScore}</span>
              <span>Bonus {item.bonusAmount}</span>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}
