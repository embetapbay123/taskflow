import { createTaskAction, createTaskTemplateAction } from "@/app/actions";
import { notFound } from "next/navigation";
import { ProjectWorkspace } from "@/components/project-workspace";
import { Topbar } from "@/components/topbar";
import { Card, ProgressBar } from "@/components/ui";
import {
  getCurrentUser,
  getProjectById,
  getProjectDocuments,
  getTaskStatusOptions,
  getTaskTemplates,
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

  const [users, projectTasks, projectDocuments, taskTemplates, statusOptions, currentUser] = await Promise.all([
    getUsers(),
    getTasks(project.id),
    getProjectDocuments(project.id),
    getTaskTemplates(project.id),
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
              <h3 style={{ margin: "8px 0" }}>Thêm task mới hoặc subtask</h3>
            </div>
          </div>
          <form action={createTaskAction} className="project-grid">
            <input type="hidden" name="projectId" value={project.id} />
            <select className="select" name="templateId" defaultValue="">
              <option value="">Không dùng template</option>
              {taskTemplates.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.title}
                </option>
              ))}
            </select>
            <select className="select" name="parentTaskId" defaultValue="">
              <option value="">Task cấp gốc</option>
              {projectTasks.filter((task) => !task.parentTaskId).map((task) => (
                <option key={task.id} value={task.id}>
                  {task.code} · {task.title}
                </option>
              ))}
            </select>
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
            <input className="input" name="tags" placeholder="Tags, phân tách bằng dấu phẩy" />
            <input className="input" name="recurringPattern" placeholder="Recurring: DAILY / WEEKLY:MON / MONTHLY:1" />
            <textarea
              className="input"
              name="checklistItems"
              placeholder="Checklist, mỗi dòng một mục"
              style={{ minHeight: 92, paddingTop: 12 }}
            />
            <textarea
              className="input"
              name="customFields"
              placeholder="Custom fields, ví dụ: SLA:24h"
              style={{ minHeight: 92, paddingTop: 12 }}
            />
            <button className="button" type="submit">
              Tạo task
            </button>
          </form>
        </Card>

        <Card>
          <div className="toolbar">
            <div>
              <div className="section-kicker">Template library</div>
              <h3 style={{ margin: "8px 0" }}>Tạo task template cho các luồng lặp lại</h3>
            </div>
          </div>
          <form action={createTaskTemplateAction} className="project-grid">
            <input type="hidden" name="projectId" value={project.id} />
            <input type="hidden" name="createdById" value={currentUser.id} />
            <input className="input" name="title" placeholder="Tên template" />
            <input className="input" name="description" placeholder="Mô tả ngắn" />
            <select className="select" name="defaultAssigneeId" defaultValue="">
              <option value="">Không có assignee mặc định</option>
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
            <input className="input" type="number" name="estimateHours" placeholder="Estimate mặc định" defaultValue={4} />
            <input className="input" name="tags" placeholder="Tags mặc định" />
            <input className="input" name="recurringPattern" placeholder="Recurring pattern (optional)" />
            <textarea
              className="input"
              name="checklistItems"
              placeholder="Checklist blueprint, mỗi dòng một mục"
              style={{ minHeight: 92, paddingTop: 12 }}
            />
            <textarea
              className="input"
              name="customFields"
              placeholder="Custom fields blueprint, ví dụ: Channel:Web"
              style={{ minHeight: 92, paddingTop: 12 }}
            />
            <button className="button" type="submit">
              Lưu template
            </button>
          </form>
        </Card>

        <ProjectWorkspace
          project={project}
          tasks={projectTasks}
          documents={projectDocuments}
          taskTemplates={taskTemplates}
          users={users}
          statusOptions={statusOptions}
          currentUserId={currentUser.id}
        />
      </div>
    </>
  );
}
