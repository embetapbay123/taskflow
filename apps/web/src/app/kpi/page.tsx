import { Topbar } from "@/components/topbar";
import { Card, ProgressBar, SectionTitle } from "@/components/ui";
import { getKpiOverview } from "@/lib/repository";

export default async function KpiPage() {
  const overview = await getKpiOverview();

  return (
    <>
      <Topbar
        title="KPI"
        subtitle="Nền cho Phase 2: KPI categories, KPI definitions và assignment tracking đã được nối vào persistence thật."
      />
      <div className="page-grid">
        <Card>
          <SectionTitle>KPI categories</SectionTitle>
          <div className="project-grid">
            {overview.categories.map((category) => (
              <div key={category.id} className="task-card">
                <strong>{category.name}</strong>
                <div className="muted">{category.color}</div>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <SectionTitle>KPI library</SectionTitle>
          {overview.kpis.map((kpi) => (
            <div key={kpi.id} className="task-card">
              <div className="row">
                <strong>{kpi.name}</strong>
                <span className="tag">{kpi.category?.name}</span>
              </div>
              <p className="muted">{kpi.description}</p>
              <div className="task-meta">
                <span>{kpi.department?.name}</span>
                <span>{kpi.updateFrequency}</span>
                <span>{kpi.calculationType}</span>
              </div>
            </div>
          ))}
        </Card>
        <Card>
          <SectionTitle>KPI assignments</SectionTitle>
          {overview.assignments.map((assignment) => (
            <div key={assignment.id} className="task-card">
              <div className="row">
                <strong>{assignment.kpi.name}</strong>
                <span className="tag">{assignment.status}</span>
              </div>
              <div className="task-meta">
                <span>Owner {assignment.owner.fullName}</span>
                <span>Approver {assignment.approver?.fullName ?? "N/A"}</span>
                <span>Period {assignment.periodLabel}</span>
              </div>
              <div style={{ marginTop: 12 }}>
                <ProgressBar value={assignment.score} />
              </div>
            </div>
          ))}
        </Card>
      </div>
    </>
  );
}

