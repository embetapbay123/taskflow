import { Topbar } from "@/components/topbar";
import { Card, ProgressBar, SectionTitle } from "@/components/ui";
import { BarChart, DonutChart } from "@/components/charts";
import { getReportsOverview } from "@/lib/repository";

export default async function AnalyticsPage() {
  const overview = await getReportsOverview();

  const taskBreakdown = [
    { name: "Done", value: overview.dashboard.completedTasks, color: "var(--success)" },
    { name: "Open", value: overview.dashboard.totalTasks - overview.dashboard.completedTasks, color: "var(--accent)" }
  ].filter((s) => s.value > 0);

  const workloadData = overview.workload.slice(0, 8).map((w) => ({
    label: w.userName.length > 10 ? w.userName.slice(0, 10) + "…" : w.userName,
    value: w.openTasks
  }));

  return (
    <>
      <Topbar title="Analytics" subtitle="Cross-module performance analytics" />
      <div className="page-grid">
        <Card>
          <SectionTitle>Overview</SectionTitle>
          <div className="stat-grid">
            <div className="mini-card"><div className="section-kicker">Tasks</div><div className="metric-value">{overview.dashboard.completedTasks}/{overview.dashboard.totalTasks}</div></div>
            <div className="mini-card"><div className="section-kicker">KPI</div><div className="metric-value">{overview.dashboard.avgKpiScore}</div></div>
            <div className="mini-card"><div className="section-kicker">OKR</div><div className="metric-value">{overview.dashboard.avgOkrProgress}</div></div>
            <div className="mini-card"><div className="section-kicker">Performance</div><div className="metric-value">{overview.dashboard.avgPerformanceScore}</div></div>
          </div>
        </Card>

        <div className="split-grid">
          <Card>
            <SectionTitle>Task completion</SectionTitle>
            <DonutChart data={taskBreakdown} height={180} innerRadius={55} />
          </Card>

          <Card>
            <SectionTitle>Workload (top 8)</SectionTitle>
            <BarChart data={workloadData} height={180} />
          </Card>
        </div>

        <Card>
          <SectionTitle>Project health</SectionTitle>
          <div className="project-grid">
            {overview.projectHealth.map((p) => (
              <div key={p.projectId} className="task-card">
                <div className="row"><strong>{p.name}</strong><span className="tag">{p.health}</span></div>
                <ProgressBar value={p.progress} />
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <SectionTitle>KPI report</SectionTitle>
          {overview.kpiReport.map((item) => (
            <div key={item.ownerName} className="task-card">
              <div className="row"><strong>{item.ownerName}</strong><span className="tag">{item.assignmentCount} assignments</span></div>
              <ProgressBar value={item.avgScore} />
            </div>
          ))}
        </Card>

        <Card>
          <SectionTitle>Performance report</SectionTitle>
          {overview.performanceReport.map((item) => (
            <div key={`${item.revieweeName}-${item.cycleName}`} className="task-card">
              <div className="row"><strong>{item.revieweeName}</strong><span className="tag">{item.cycleName}</span></div>
              <div className="task-meta"><span>Score {item.performanceScore}</span><span>Bonus {item.bonusAmount}</span></div>
            </div>
          ))}
        </Card>
      </div>
    </>
  );
}
