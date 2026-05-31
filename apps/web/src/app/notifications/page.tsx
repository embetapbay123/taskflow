import { Topbar } from "@/components/topbar";
import { NotificationsWorkspace } from "@/components/notifications-workspace";
import { getNotificationOverview } from "@/lib/repository";

export default async function NotificationsPage() {
  const overview = await getNotificationOverview();

  return (
    <>
      <Topbar
        title="Thông báo"
        subtitle="Notification center gom in-app, email, push preference va luồng event từ task, KPI, review cycle."
      />
      <NotificationsWorkspace {...overview} />
    </>
  );
}
