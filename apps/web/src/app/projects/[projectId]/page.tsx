import { createTaskAction } from "@/app/actions";
import { notFound } from "next/navigation";
import { ProjectWorkspace } from "@/components/project-workspace";
import { Topbar } from "@/components/topbar";
import { Card, ProgressBar } from "@/components/ui";
import {
  getCurrentUser,
  getProjectById,
  getProjectDocuments,
  getTaskStatusOptions,
  getTasks,
  getUsers
} from "@/lib/repository";

export default async function ProjectDetailPage({
  params
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const project = await getProjectById(projectId);

  if (!project) {
    notFound();
  }

  const [users, projectTasks, projectDocuments, statusOptions, currentUser] = await Promise.all([
    getUsers(),
    getTasks(project.id),
    getProjectDocuments(project.id),
    getTaskStatusOptions(project.id),
    getCurrentUser()
  ]);
  const owner = users.find((user) => user.id === project.ownerId);

  return (
    <>
      <Topbar title={project.name} subtitle={project.objective} />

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

        <Card>
          <div className="toolbar">
            <div>
              <div className="section-kicker">Create task</div>
              <h3 style={{ margin: "8px 0" }}>Thêm task mới vào dự án</h3>
            </div>
          </div>
          <form action={createTaskAction} className="project-grid">
            <input type="hidden" name="projectId" value={project.id} />
            <input className="input" name="title" placeholder="Tên task" />
            <input className="input" name="description" placeholder="Mô tả ngắn" />
            <select className="select" name="assigneeId" defaultValue={users[0]?.id}>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} · {user.department}
                </option>
              ))}
            </select>
            <select className="select" name="priority" defaultValue="Normal">
              <option value="Urgent">Urgent</option>
              <option value="High">High</option>
              <option value="Normal">Normal</option>
              <option value="Low">Low</option>
            </select>
            <input className="input" type="number" name="estimateHours" placeholder="Estimate giờ" defaultValue={8} />
            <button className="button" type="submit">
              Tạo task
            </button>
          </form>
        </Card>

        <ProjectWorkspace
          project={project}
          tasks={projectTasks}
          documents={projectDocuments}
          users={users}
          statusOptions={statusOptions}
          currentUserId={currentUser.id}
        />
      </div>
    </>
  );
}
