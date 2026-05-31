import { Topbar } from "@/components/topbar";
import { Card, ProgressBar, SectionTitle } from "@/components/ui";
import { projects, tasks } from "@/lib/mock-data";

export default function AnalyticsPage() {
  const done = tasks.filter((task) => task.status === "Done").length;
  const review = tasks.filter((task) => task.status === "Review").length;
  const inProgress = tasks.filter((task) => task.status === "In Progress").length;

  return (
    <>
      <Topbar
        title="Phân tích thực thi"
        subtitle="Dashboard tổng hợp theo tinh thần transparency của plan, ưu tiên số liệu vận hành task trước khi nối KPI formula engine."
      />
      <div className="page-grid">
        <Card>
          <SectionTitle>Workflow throughput</SectionTitle>
          <div className="stat-grid">
            <div className="mini-card">
              <div className="section-kicker">Done</div>
              <div className="metric-value">{done}</div>
              <ProgressBar value={(done / tasks.length) * 100} />
            </div>
            <div className="mini-card">
              <div className="section-kicker">Review</div>
              <div className="metric-value">{review}</div>
              <ProgressBar value={(review / tasks.length) * 100} />
            </div>
            <div className="mini-card">
              <div className="section-kicker">In progress</div>
              <div className="metric-value">{inProgress}</div>
              <ProgressBar value={(inProgress / tasks.length) * 100} />
            </div>
          </div>
        </Card>
        <Card>
          <SectionTitle>Project health</SectionTitle>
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
