import { Topbar } from "@/components/topbar";
import { Card, PriorityBadge, ProgressBar, StatusBadge } from "@/components/ui";
import { getCurrentUser, getProjects, getTasks } from "@/lib/repository";
import { formatDate } from "@/lib/utils";

export default async function MyTasksPage() {
  const [currentUser, projects, tasks] = await Promise.all([getCurrentUser(), getProjects(), getTasks()]);
  const myTasks = tasks.filter((task) => task.assigneeId === currentUser.id);

  return (
    <>
      <Topbar
        title="Việc của tôi"
        subtitle={`Focus view cho ${currentUser.name}: gom overdue, việc đang chạy và phần việc chuẩn bị vào sprint kế tiếp.`}
      />
      <div className="page-grid">
        <Card>
          <div className="stat-grid">
            <div className="mini-card">
              <div className="section-kicker">Open load</div>
              <div className="metric-value">{myTasks.filter((task) => task.status !== "Done").length}</div>
              <div className="muted">Task chưa hoàn tất</div>
            </div>
            <div className="mini-card">
              <div className="section-kicker">In progress</div>
              <div className="metric-value">{myTasks.filter((task) => task.status === "In Progress").length}</div>
              <div className="muted">Việc đang active</div>
            </div>
            <div className="mini-card">
              <div className="section-kicker">Planned hours</div>
              <div className="metric-value">{myTasks.reduce((sum, task) => sum + task.estimateHours, 0)}h</div>
              <div className="muted">Khối lượng đã cam kết</div>
            </div>
          </div>
        </Card>

        <Card>
          {myTasks.map((task) => (
            <article key={task.id} className="task-card">
              <div className="task-row">
                <div>
                  <div className="row" style={{ justifyContent: "flex-start", gap: 8 }}>
                    <span className="tag">{task.code}</span>
                    <StatusBadge status={task.status} />
                    <PriorityBadge priority={task.priority} />
                  </div>
                  <h3 className="task-title">{task.title}</h3>
                  <p className="muted">{task.description}</p>
                </div>
                <div className="icon-badge">{task.progress}%</div>
              </div>
              <div className="task-meta">
                <span>{projects.find((project) => project.id === task.projectId)?.name}</span>
                <span>Due {formatDate(task.dueDate)}</span>
                <span>
                  {task.actualHours}/{task.estimateHours}h
                </span>
              </div>
              <div style={{ marginTop: 12 }}>
                <ProgressBar value={task.progress} />
              </div>
            </article>
          ))}
        </Card>
      </div>
    </>
  );
}

