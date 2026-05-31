import { Topbar } from "@/components/topbar";
import { OkrWorkspace } from "@/components/okr-workspace";
import { getOkrOverview } from "@/lib/repository";

export default async function OkrPage() {
  const overview = await getOkrOverview();

  return (
    <>
      <Topbar
        title="OKR"
        subtitle="Sprint 7 foundation: periods, objectives, key results, weekly check-in và progress grading đã được nối vào app."
      />
      <OkrWorkspace {...overview} />
    </>
  );
}

