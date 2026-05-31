import Link from "next/link";
import { Topbar } from "@/components/topbar";
import { Card, ProgressBar, SectionTitle } from "@/components/ui";
import { getDashboardData } from "@/lib/repository";
import { sumActualHours, sumEstimateHours } from "@/lib/utils";

export default async function HomePage() {
  const { currentUser, projects, tasks, kpiSummary } = await getDashboardData();
  const myTasks = tasks.filter((task) => task.assigneeId === currentUser.id);
  const overdue = myTasks.filter((task) => new Date(task.dueDate) < new Date("2026-05-31"));

  return (
    <>
      <Topbar
        title="Điều phối công việc theo KPI"
        subtitle="Trang tổng quan đã nối dữ liệu thật: hierarchy dự án, task execution, my tasks, KPI summary và sẵn nền để mở rộng OKR phase sau."
        actions={
          <div className="row">
            <Link href={projects[0] ? `/projects/${projects[0].id}` : "/projects"} className="button">
              Mở workspace
            </Link>
          </div>
        }
      />

      <div className="page-grid">
        <section className="hero-grid">
          <Card>
            <div className="section-kicker">Build health</div>
            <h3 style={{ fontSize: "2rem", margin: "6px 0 12px" }}>
              App đã đi từ mock UI sang fullstack foundation với project, task và KPI persistence.
            </h3>
            <p className="muted">
              Đây là bước cần thiết để tiếp tục bám roadmap lớn mà không bị mắc kẹt ở giao diện tĩnh.
            </p>
            <div className="pill-row" style={{ marginTop: 18 }}>
              <div className="mini-card">
                <div className="section-kicker">Projects</div>
                <div className="metric-value">{projects.length}</div>
                <div className="muted">Workspace đang vận hành</div>
              </div>
              <div className="mini-card">
                <div className="section-kicker">Tasks</div>
                <div className="metric-value">{tasks.length}</div>
                <div className="muted">Luồng thực thi đang theo dõi</div>
              </div>
              <div className="mini-card">
                <div className="section-kicker">My load</div>
                <div className="metric-value">{myTasks.length}</div>
                <div className="muted">{overdue.length} overdue cần xử lý</div>
              </div>
              <div className="mini-card">
                <div className="section-kicker">KPI</div>
                <div className="metric-value">{kpiSummary.averageScore}</div>
                <div className="muted">{kpiSummary.pendingApprovals} chờ duyệt</div>
              </div>
            </div>
          </Card>

          <Card>
            <SectionTitle>Execution snapshot</SectionTitle>
            <div className="stack-sm">
              <div className="mini-card">
                <div className="row">
                  <strong>Estimate vs actual</strong>
                  <span className="tag">
                    {sumActualHours(tasks)}/{sumEstimateHours(tasks)}h
                  </span>
                </div>
                <div style={{ marginTop: 10 }}>
                  <ProgressBar value={Math.round((sumActualHours(tasks) / Math.max(sumEstimateHours(tasks), 1)) * 100)} />
                </div>
              </div>
              <div className="mini-card">
                <strong>Theme từ plan</strong>
                <p className="muted" style={{ marginBottom: 0 }}>
                  Alignment first, transparency, accountability và KPI-linked execution cho các sprint tiếp theo.
                </p>
              </div>
              <div className="mini-card">
                <strong>KPI summary</strong>
                <p className="muted" style={{ marginBottom: 0 }}>
                  {kpiSummary.activeAssignments} assignment đang active, average score {kpiSummary.averageScore}.
                </p>
              </div>
            </div>
          </Card>
        </section>

        <Card>
          <div className="toolbar">
            <SectionTitle>Projects in flight</SectionTitle>
            <Link href="/projects" className="ghost-button">
              Xem tất cả
            </Link>
          </div>
          <div className="project-grid">
            {projects.map((project) => (
              <article key={project.id} className="task-card">
                <div className="row">
                  <div className="section-kicker">{project.department}</div>
                  <span className="tag">{project.health}</span>
                </div>
                <h4 style={{ marginBottom: 8 }}>{project.name}</h4>
                <p className="muted">{project.objective}</p>
                <ProgressBar value={project.progress} />
                <div className="row" style={{ marginTop: 12 }}>
                  <span className="muted">Progress {project.progress}%</span>
                  <Link href={`/projects/${project.id}`} className="ghost-button">
                    Mở
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}

