import Link from "next/link";
import { Topbar } from "@/components/topbar";
import { Card, SectionTitle } from "@/components/ui";
import { getSearchOverview } from "@/lib/repository";

export default async function SearchPage({
  searchParams
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const query = params.q ?? "";
  const overview = await getSearchOverview(query);

  return (
    <>
      <Topbar
        title="Tìm kiếm"
        subtitle="Global search foundation cho projects, tasks, documents, KPI, OKR và users theo đúng hướng search service trong master plan."
      />
      <div className="page-grid">
        <Card>
          <form action="/search" className="row">
            <input
              className="input"
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Tìm theo task, dự án, KPI, document hoặc người dùng"
              style={{ minWidth: 320, flex: 1 }}
            />
            <button className="button" type="submit">
              Tìm
            </button>
          </form>
        </Card>

        <Card>
          <SectionTitle>Snapshot</SectionTitle>
          <div className="stat-grid">
            <div className="mini-card"><div className="metric-value">{overview.counts.projects}</div><div className="muted">Projects</div></div>
            <div className="mini-card"><div className="metric-value">{overview.counts.tasks}</div><div className="muted">Tasks</div></div>
            <div className="mini-card"><div className="metric-value">{overview.counts.documents}</div><div className="muted">Documents</div></div>
            <div className="mini-card"><div className="metric-value">{overview.counts.kpis}</div><div className="muted">KPIs</div></div>
            <div className="mini-card"><div className="metric-value">{overview.counts.objectives}</div><div className="muted">Objectives</div></div>
            <div className="mini-card"><div className="metric-value">{overview.counts.users}</div><div className="muted">Users</div></div>
          </div>
        </Card>

        <div className="split-grid">
          <Card>
            <SectionTitle>Projects & Tasks</SectionTitle>
            {overview.projects.map((item) => (
              <Link key={item.id} href="/projects" className="task-card" style={{ display: "block" }}>
                <strong>{item.name}</strong>
                <div className="muted" style={{ marginTop: 6 }}>{item.objective || "No objective"}</div>
              </Link>
            ))}
            {overview.tasks.map((item) => (
              <Link key={item.id} href={`/projects/${item.projectId}`} className="task-card" style={{ display: "block" }}>
                <div className="row">
                  <strong>{item.code}</strong>
                  <span className="tag">{item.status}</span>
                </div>
                <div className="muted" style={{ marginTop: 6 }}>{item.title}</div>
              </Link>
            ))}
          </Card>

          <Card>
            <SectionTitle>Docs, KPI & OKR</SectionTitle>
            {overview.documents.map((item) => (
              <Link key={item.id} href={`/projects/${item.projectId}`} className="task-card" style={{ display: "block" }}>
                <div className="row">
                  <strong>{item.title}</strong>
                  <span className="tag">{item.status}</span>
                </div>
              </Link>
            ))}
            {overview.kpis.map((item) => (
              <Link key={item.id} href="/kpi" className="task-card" style={{ display: "block" }}>
                <strong>{item.name}</strong>
                <div className="muted" style={{ marginTop: 6 }}>{item.updateFrequency}</div>
              </Link>
            ))}
            {overview.objectives.map((item) => (
              <Link key={item.id} href="/okr" className="task-card" style={{ display: "block" }}>
                <div className="row">
                  <strong>{item.title}</strong>
                  <span className="tag">{item.status}</span>
                </div>
              </Link>
            ))}
          </Card>
        </div>

        <Card>
          <SectionTitle>People</SectionTitle>
          {overview.users.map((item) => (
            <Link key={item.id} href="/organization" className="task-card" style={{ display: "block" }}>
              <strong>{item.name}</strong>
              <div className="muted" style={{ marginTop: 6 }}>{item.department}</div>
            </Link>
          ))}
          {!query ? <p className="muted">Nhập từ khóa để bắt đầu tìm kiếm.</p> : null}
        </Card>
      </div>
    </>
  );
}
