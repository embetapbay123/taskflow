import Link from "next/link";
import { Topbar } from "@/components/topbar";
import { Card, ProgressBar, SectionTitle } from "@/components/ui";
import { currentUser, projects, tasks } from "@/lib/mock-data";
import { countTasks, sumActualHours, sumEstimateHours } from "@/lib/utils";

export default function HomePage() {
  const myTasks = tasks.filter((task) => task.assigneeId === currentUser.id);
  const overdue = myTasks.filter((task) => new Date(task.dueDate) < new Date("2026-05-31"));

  return (
    <>
      <Topbar
        title="Điều phối công việc theo KPI"
        subtitle="Trang tổng quan bám theo master plan: có hierarchy dự án, task execution, my tasks, board/timeline và sẵn nền cho KPI/OKR phase sau."
        actions={
          <div className="row">
            <Link href="/projects/p1" className="button">
              Mở workspace MVP
            </Link>
          </div>
        }
      />

      <div className="page-grid">
        <section className="hero-grid">
          <Card>
            <div className="section-kicker">MVP health</div>
            <h3 style={{ fontSize: "2rem", margin: "6px 0 12px" }}>
              Phase 1 đang đi đúng trọng tâm: list, kanban, timeline và my tasks.
            </h3>
            <p className="muted">
              Bản build này ưu tiên một web app có thể demo end-to-end thay vì ôm toàn bộ microservices từ ngày đầu.
            </p>
            <div className="pill-row" style={{ marginTop: 18 }}>
              <div className="mini-card">
                <div className="section-kicker">Projects</div>
                <div className="metric-value">{projects.length}</div>
                <div className="muted">Đang vận hành trong workspace demo</div>
              </div>
              <div className="mini-card">
                <div className="section-kicker">Tasks</div>
                <div className="metric-value">{countTasks()}</div>
                <div className="muted">Bao phủ các trạng thái chính</div>
              </div>
              <div className="mini-card">
                <div className="section-kicker">My load</div>
                <div className="metric-value">{myTasks.length}</div>
                <div className="muted">{overdue.length} overdue cần xử lý</div>
              </div>
            </div>
          </Card>

          <Card>
            <SectionTitle>Execution snapshot</SectionTitle>
            <div className="stack-sm">
              <div className="mini-card">
                <div className="row">
                  <strong>Estimate vs actual</strong>
                  <span className="tag">{sumActualHours(tasks)}/{sumEstimateHours(tasks)}h</span>
                </div>
                <div style={{ marginTop: 10 }}>
                  <ProgressBar value={Math.round((sumActualHours(tasks) / sumEstimateHours(tasks)) * 100)} />
                </div>
              </div>
              <div className="mini-card">
                <strong>Theme từ plan</strong>
                <p className="muted" style={{ marginBottom: 0 }}>
                  Alignment first, transparency, accountability và automation-ready cho các sprint tiếp theo.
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

