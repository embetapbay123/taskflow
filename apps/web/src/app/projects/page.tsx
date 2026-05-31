import Link from "next/link";
import { createProjectAction } from "@/app/actions";
import { Topbar } from "@/components/topbar";
import { Card, ProgressBar } from "@/components/ui";
import { getProjects, getUsers } from "@/lib/repository";
import { formatDate } from "@/lib/utils";

export default async function ProjectsPage() {
  const [projects, users] = await Promise.all([getProjects(), getUsers()]);

  return (
    <>
      <Topbar
        title="Dự án"
        subtitle="Project hub gom các initiative đang chạy, bám theo hierarchy Organization → Department → Project → Task trong plan."
      />
      <div className="page-grid">
        <Card>
          <div className="toolbar">
            <div>
              <div className="section-kicker">Create project</div>
              <h3 style={{ margin: "8px 0" }}>Khởi tạo workspace mới</h3>
            </div>
          </div>
          <form action={createProjectAction} className="project-grid">
            <input className="input" name="name" placeholder="Tên dự án" />
            <input className="input" name="departmentName" placeholder="Phòng ban" defaultValue="Product" />
            <input className="input" name="objective" placeholder="Mục tiêu / objective" />
            <select className="select" name="ownerId" defaultValue={users[0]?.id}>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} · {user.department}
                </option>
              ))}
            </select>
            <button className="button" type="submit">
              Tạo dự án
            </button>
          </form>
        </Card>

        <Card>
          <div className="project-grid">
            {projects.map((project) => (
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
                  <span>Owner {users.find((user) => user.id === project.ownerId)?.name}</span>
                  <span>Due {formatDate(project.dueDate)}</span>
                </div>
                <div style={{ marginTop: 14 }}>
                  <Link href={`/projects/${project.id}`} className="button">
                    Mở workspace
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

