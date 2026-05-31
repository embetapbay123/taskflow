import { notFound } from "next/navigation";
import { ProjectWorkspace } from "@/components/project-workspace";
import { Topbar } from "@/components/topbar";
import { Card, ProgressBar } from "@/components/ui";
import { getProject, getTasksByProject, getUser } from "@/lib/utils";

export default async function ProjectDetailPage({
  params
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const project = getProject(projectId);

  if (!project) {
    notFound();
  }

  const owner = getUser(project.ownerId);
  const projectTasks = getTasksByProject(project.id);

  return (
    <>
      <Topbar
        title={project.name}
        subtitle={project.objective}
      />

      <div className="page-grid">
        <Card>
          <div className="pill-row">
            <div className="mini-card">
              <div className="section-kicker">Owner</div>
              <strong>{owner?.name}</strong>
            </div>
            <div className="mini-card">
              <div className="section-kicker">Task coverage</div>
              <strong>{projectTasks.length} tasks</strong>
            </div>
            <div className="mini-card">
              <div className="section-kicker">Health</div>
              <strong>{project.health}</strong>
            </div>
            <div className="mini-card">
              <div className="section-kicker">Completion</div>
              <strong>{project.progress}%</strong>
            </div>
          </div>
          <div style={{ marginTop: 14 }}>
            <ProgressBar value={project.progress} />
          </div>
        </Card>

        <ProjectWorkspace project={project} />
      </div>
    </>
  );
}

