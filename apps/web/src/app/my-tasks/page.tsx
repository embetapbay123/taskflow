import { Topbar } from "@/components/topbar";
import { getCurrentUser, getProjects, getTasks } from "@/lib/repository";
import { MyTasksClient } from "@/components/my-tasks-client";

export default async function MyTasksPage() {
  const [currentUser, projects, tasks] = await Promise.all([getCurrentUser(), getProjects(), getTasks()]);
  const userTasks = tasks.filter((t) => t.assigneeId === currentUser.id);

  return (
    <>
      <Topbar
        title="My Tasks"
        subtitle={`${currentUser.name} · ${userTasks.length} tasks`}
      />
      <div className="page-grid">
        <MyTasksClient userTasks={userTasks} projects={projects} />
      </div>
    </>
  );
}

