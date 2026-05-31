import { Topbar } from "@/components/topbar";
import { KpiWorkspace } from "@/components/kpi-workspace";
import { getKpiOverview } from "@/lib/repository";

export default async function KpiPage() {
  const overview = await getKpiOverview();

  return (
    <>
      <Topbar
        title="KPI"
        subtitle="Phase 2 workflow đã lên một nấc: tạo assignment, target approval, weekly check-in, auto score và traffic light."
      />
      <KpiWorkspace {...overview} />
    </>
  );
}

