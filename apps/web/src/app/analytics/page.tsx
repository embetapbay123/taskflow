import { Topbar } from "@/components/topbar";
import { Card, ProgressBar, SectionTitle } from "@/components/ui";
import { getDashboardData } from "@/lib/repository";

export default async function AnalyticsPage() {
  const { projects, tasks, kpiSummary } = await getDashboardData();
  const done = tasks.filter((task) => task.status === "Done").length;
  const review = tasks.filter((task) => task.status === "Review").length;
  const inProgress = tasks.filter((task) => task.status === "In Progress").length;

  return (
    <>
      <Topbar
        title="Phân tích thực thi"
        subtitle="Dashboard tổng hợp theo tinh thần transparency của plan, giờ đã có cả KPI summary và dữ liệu task thật."
      />
      <div className="page-grid">
        <Card>
          <SectionTitle>Workflow throughput</SectionTitle>
          <div className="stat-grid">
            <div className="mini-card">
              <div className="section-kicker">Done</div>
              <div className="metric-value">{done}</div>
              <ProgressBar value={(done / Math.max(tasks.length, 1)) * 100} />
            </div>
            <div className="mini-card">
              <div className="section-kicker">Review</div>
              <div className="metric-value">{review}</div>
              <ProgressBar value={(review / Math.max(tasks.length, 1)) * 100} />
            </div>
            <div className="mini-card">
              <div className="section-kicker">In progress</div>
              <div className="metric-value">{inProgress}</div>
              <ProgressBar value={(inProgress / Math.max(tasks.length, 1)) * 100} />
            </div>
          </div>
        </Card>
        <Card>
          <SectionTitle>Project health</SectionTitle>
          <div className="mini-card" style={{ marginBottom: 16 }}>
            <strong>KPI summary</strong>
            <div className="task-meta" style={{ marginTop: 8 }}>
              <span>Active assignments {kpiSummary.activeAssignments}</span>
              <span>Average score {kpiSummary.averageScore}</span>
              <span>Pending approvals {kpiSummary.pendingApprovals}</span>
            </div>
          </div>
          {projects.map((project) => (
            <div key={project.id} className="task-card">
              <div className="row">
                <strong>{project.name}</strong>
                <span className="tag">{project.health}</span>
              </div>
              <p className="muted">{project.objective}</p>
              <ProgressBar value={project.progress} />
            </div>
          ))}
        </Card>
      </div>
    </>
  );
}

