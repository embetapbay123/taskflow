import { NextResponse } from "next/server";
import { getReportExport } from "@/lib/repository";

export async function GET(
  _request: Request,
  context: { params: Promise<{ exportId: string }> }
) {
  const { exportId } = await context.params;
  const exportJob = await getReportExport(exportId);
  return NextResponse.json(exportJob);
}
