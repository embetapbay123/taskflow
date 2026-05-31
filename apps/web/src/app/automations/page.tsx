import { Topbar } from "@/components/topbar";
import { AutomationsWorkspace } from "@/components/automations-workspace";
import { getAutomationOverview } from "@/lib/repository";

export default async function AutomationsPage() {
  const overview = await getAutomationOverview();

  return (
    <>
      <Topbar
        title="Automation"
        subtitle="Rule engine foundation cho trigger/action workflow: task events, KPI alert, review kickoff va manual test runs."
      />
      <AutomationsWorkspace {...overview} />
    </>
  );
}
