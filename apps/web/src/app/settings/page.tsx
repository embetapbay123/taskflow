import { Topbar } from "@/components/topbar";
import { Card, SectionTitle } from "@/components/ui";

export default function SettingsPage() {
  return (
    <>
      <Topbar
        title="Cài đặt"
        subtitle="Scaffold cho các cấu hình nền trong plan: locale, timezone, workflow defaults, notification và automation presets."
      />
      <div className="page-grid">
        <Card>
          <SectionTitle>Workspace settings</SectionTitle>
          <div className="project-grid">
            <div className="task-card">
              <strong>Localization</strong>
              <div className="muted">Vietnamese-first, sẵn chỗ cho vi/en.</div>
            </div>
            <div className="task-card">
              <strong>Workflow defaults</strong>
              <div className="muted">Task statuses, priorities, estimate rules.</div>
            </div>
            <div className="task-card">
              <strong>Notifications</strong>
              <div className="muted">Daily digest, SLA reminders, approval nudges.</div>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
