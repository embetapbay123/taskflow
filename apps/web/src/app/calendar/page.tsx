import { Topbar } from "@/components/topbar";
import { Card } from "@/components/ui";
import { getTasks } from "@/lib/repository";
import { CalendarGrid } from "@/components/calendar-grid";

export default async function CalendarPage() {
  const tasks = await getTasks();
  const today = "2026-05-31";

  return (
    <>
      <Topbar
        title="Lịch công việc"
        subtitle="Theo dõi deadline theo tháng — click task để xem chi tiết."
      />
      <Card>
        <CalendarGrid tasks={tasks} today={today} />
      </Card>
    </>
  );
}

