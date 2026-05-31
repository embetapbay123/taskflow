import { getReportExport } from "@/lib/repository";

export async function GET(
  _request: Request,
  context: { params: Promise<{ exportId: string }> }
) {
  const { exportId } = await context.params;
  const exportJob = await getReportExport(exportId);

  return new Response(exportJob.content, {
    headers: {
      "Content-Type": exportJob.format === "CSV" ? "text/csv; charset=utf-8" : "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${exportJob.fileName}"`
    }
  });
}
