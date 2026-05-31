import Link from "next/link";
import { Topbar } from "@/components/topbar";
import { Card, ProgressBar, SectionTitle } from "@/components/ui";
import { BarChart, DonutChart, GaugeChart } from "@/components/charts";
import { getDashboardData } from "@/lib/repository";

export default async function HomePage() {
  const { currentUser, projects, tasks, kpiSummary } = await getDashboardData();
  const myTasks = tasks.filter((t) => t.assigneeId === currentUser.id);
  const overdue = myTasks.filter((t) => new Date(t.dueDate) < new Date("2026-05-31"));

  const taskBreakdown = [
    { name: "Done", value: tasks.filter((t) => t.status === "Done").length, color: "var(--success)" },
    { name: "In Progress", value: tasks.filter((t) => t.status === "In Progress").length, color: "var(--accent)" },
    { name: "Review", value: tasks.filter((t) => t.status === "Review").length, color: "var(--warning)" },
    { name: "Backlog", value: tasks.filter((t) => t.status === "Backlog").length, color: "var(--muted)" }
  ].filter((s) => s.value > 0);

  const workloadData = projects.map((p) => ({
    label: p.name.length > 12 ? p.name.slice(0, 12) + "…" : p.name,
    value: tasks.filter((t) => t.projectId === p.id).length
  })).slice(0, 6);

  return (
    <>
      <Topbar
        title="Dashboard"
        subtitle={`Welcome, ${currentUser.name}`}
        actions={<Link href={projects[0] ? `/projects/${projects[0].id}` : "/projects"} className="button">Open workspace</Link>}
      />

      <div className="page-grid">
        <Card>
          <div className="stat-grid">
            <div className="mini-card"><div className="section-kicker">Projects</div><div className="metric-value">{projects.length}</div></div>
            <div className="mini-card"><div className="section-kicker">Tasks</div><div className="metric-value">{tasks.length}</div></div>
            <div className="mini-card"><div className="section-kicker">My tasks</div><div className="metric-value">{myTasks.length}<span className="muted" style={{ marginLeft: 6 }}>{overdue.length} overdue</span></div></div>
            <div className="mini-card"><div className="section-kicker">KPI score</div><GaugeChart value={kpiSummary.averageScore} size={80} /></div>
          </div>
        </Card>

        <div className="split-grid">
          <Card>
            <SectionTitle>Task status breakdown</SectionTitle>
            <DonutChart data={taskBreakdown} height={180} innerRadius={55} />
          </Card>

          <Card>
            <SectionTitle>Task distribution by project</SectionTitle>
            <BarChart data={workloadData} height={180} />
          </Card>
        </div>

        <Card>
          <div className="toolbar">
            <SectionTitle>Projects in flight</SectionTitle>
            <Link href="/projects" className="ghost-button">View all</Link>
          </div>
          <div className="project-grid">
            {projects.map((p) => (
              <article key={p.id} className="task-card">
                <div className="row"><div className="section-kicker">{p.department}</div><span className="tag">{p.health}</span></div>
                <h4>{p.name}</h4>
                <p className="muted">{p.objective}</p>
                <ProgressBar value={p.progress} />
                <div className="row" style={{ marginTop: 12 }}>
                  <span className="muted">{p.progress}%</span>
                  <Link href={`/projects/${p.id}`} className="ghost-button">Open</Link>
                </div>
              </article>
            ))}
          </div>
        </Card>

        {overdue.length > 0 && (
          <Card>
            <SectionTitle>Overdue tasks ({overdue.length})</SectionTitle>
            {overdue.map((t) => (
              <div key={t.id} className="task-card">
                <div className="row"><strong>{t.code}</strong><span className="tag" style={{ color: "var(--danger)" }}>Overdue</span></div>
                <span className="muted">{t.title}</span>
              </div>
            ))}
          </Card>
        )}
      </div>
    </>
  );
}
