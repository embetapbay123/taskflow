import Link from "next/link";
import { Topbar } from "@/components/topbar";
import { Card, ProgressBar } from "@/components/ui";
import { projects } from "@/lib/mock-data";
import { formatDate, getUser } from "@/lib/utils";

export default function ProjectsPage() {
  return (
    <>
      <Topbar
        title="Dự án"
        subtitle="Project hub gom các initiative đang chạy, bám theo hierarchy Organization → Department → Project → Task trong plan."
      />
      <Card>
        <div className="project-grid">
          {projects.map((project) => {
            const owner = getUser(project.ownerId);
            return (
              <article key={project.id} className="task-card">
                <div className="row">
                  <span className="tag">{project.department}</span>
                  <span className="tag">{project.health}</span>
                </div>
                <h3 style={{ marginBottom: 8 }}>{project.name}</h3>
                <p className="muted">{project.objective}</p>
                <ProgressBar value={project.progress} />
                <div className="divider" />
                <div className="task-meta">
                  <span>Owner {owner?.name}</span>
                  <span>Due {formatDate(project.dueDate)}</span>
                </div>
                <div style={{ marginTop: 14 }}>
                  <Link href={`/projects/${project.id}`} className="button">
                    Mở workspace
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </Card>
    </>
  );
}

