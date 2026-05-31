import Link from "next/link";
import { Topbar } from "@/components/topbar";
import { Card, ProgressBar, SectionTitle } from "@/components/ui";
import { getReportsOverview } from "@/lib/repository";

export default async function AnalyticsPage() {
  const overview = await getReportsOverview();

  return (
    <>
      <Topbar
        title="Phân tích thực thi"
        subtitle="Snapshot nhanh cho lãnh đạo và quản lý; báo cáo chi tiết và bonus simulation nằm trong report hub."
        actions={
          <Link href="/reports" className="button">
            Mở Report Hub
          </Link>
        }
      />
      <div className="page-grid">
        <Card>
          <SectionTitle>Delivery snapshot</SectionTitle>
          <div className="stat-grid">
            <div className="mini-card">
              <div className="section-kicker">Tasks</div>
              <div className="metric-value">{overview.dashboard.completedTasks}/{overview.dashboard.totalTasks}</div>
              <div className="muted">Completed / total</div>
            </div>
            <div className="mini-card">
              <div className="section-kicker">KPI</div>
              <div className="metric-value">{overview.dashboard.avgKpiScore}</div>
              <div className="muted">Average KPI score</div>
            </div>
            <div className="mini-card">
              <div className="section-kicker">OKR</div>
              <div className="metric-value">{overview.dashboard.avgOkrProgress}</div>
              <div className="muted">Average OKR progress</div>
            </div>
            <div className="mini-card">
              <div className="section-kicker">Performance</div>
              <div className="metric-value">{overview.dashboard.avgPerformanceScore}</div>
              <div className="muted">Average review score</div>
            </div>
          </div>
        </Card>

        <div className="split-grid">
          <Card>
            <SectionTitle>Top project health</SectionTitle>
            {overview.projectHealth.map((project) => (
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
            <SectionTitle>Workload signal</SectionTitle>
            {overview.workload.map((user) => (
              <div key={user.userId} className="task-card">
                <div className="row">
                  <strong>{user.userName}</strong>
                  <span className="tag">{user.openTasks} open</span>
                </div>
                <div className="task-meta">
                  <span>Estimate {user.estimateHours}h</span>
                  <span>Actual {user.actualHours}h</span>
                </div>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </>
  );
}

