import { Topbar } from "@/components/topbar";
import { ReportsWorkspace } from "@/components/reports-workspace";
import { getReportsOverview } from "@/lib/repository";

export default async function ReportsPage() {
  const overview = await getReportsOverview();

  return (
    <>
      <Topbar
        title="Báo cáo"
        subtitle="Report hub tổng hợp task, KPI, OKR, performance và bonus simulation theo đúng hướng dashboard/reporting trong plan."
      />
      <ReportsWorkspace {...overview} />
    </>
  );
}

