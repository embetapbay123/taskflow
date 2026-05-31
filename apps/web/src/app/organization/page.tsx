import { Topbar } from "@/components/topbar";
import { Card, SectionTitle } from "@/components/ui";
import { getOrganizationOverview } from "@/lib/repository";

export default async function OrganizationPage() {
  const overview = await getOrganizationOverview();

  return (
    <>
      <Topbar
        title="Tổ chức"
        subtitle="Entry point cho module Organization theo plan: tenant, departments, people directory và workload visibility."
      />
      <div className="page-grid">
        <Card>
          <div className="stat-grid">
            <div className="mini-card">
              <div className="section-kicker">Organization</div>
              <div className="metric-value">{overview.organization?.name}</div>
              <div className="muted">{overview.organization?.timezone}</div>
            </div>
            <div className="mini-card">
              <div className="section-kicker">Departments</div>
              <div className="metric-value">{overview.departments.length}</div>
              <div className="muted">{overview.projectCount} projects active</div>
            </div>
            <div className="mini-card">
              <div className="section-kicker">Users</div>
              <div className="metric-value">{overview.users.length}</div>
              <div className="muted">{overview.taskCount} tasks tracked</div>
            </div>
          </div>
        </Card>
        <Card>
          <SectionTitle>Departments</SectionTitle>
          <div className="project-grid">
            {overview.departments.map((department) => (
              <div key={department.id} className="task-card">
                <strong>{department.name}</strong>
                <div className="muted">{department.description}</div>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <SectionTitle>People Directory</SectionTitle>
          <div className="project-grid">
            {overview.users.map((user) => (
              <div key={user.id} className="task-card">
                <strong>{user.name}</strong>
                <div className="muted">{user.role}</div>
                <div className="muted">{user.department}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}

