import { Topbar } from "@/components/topbar";
import { Card } from "@/components/ui";
import { tasks } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";

const week = [
  { day: "Mon", date: "2026-06-01" },
  { day: "Tue", date: "2026-06-02" },
  { day: "Wed", date: "2026-06-03" },
  { day: "Thu", date: "2026-06-04" },
  { day: "Fri", date: "2026-06-05" },
  { day: "Sat", date: "2026-06-06" },
  { day: "Sun", date: "2026-06-07" }
];

export default function CalendarPage() {
  return (
    <>
      <Topbar
        title="Lịch công việc"
        subtitle="Calendar view đơn giản cho Phase 1, đủ để nhìn các due date chính trước khi nâng cấp sang drag-and-drop scheduling."
      />
      <Card>
        <div className="calendar-grid">
          {week.map((item) => {
            const dayTasks = tasks.filter((task) => task.dueDate === item.date);
            return (
              <div key={item.date} className="calendar-cell">
                <div className="calendar-day">
                  {item.day} · {formatDate(item.date)}
                </div>
                {dayTasks.length === 0 && <p className="muted" style={{ margin: 0 }}>Không có deadline</p>}
                {dayTasks.map((task) => (
                  <div key={task.id} className="mini-card">
                    <strong>{task.code}</strong>
                    <div className="muted">{task.title}</div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </Card>
    </>
  );
}

