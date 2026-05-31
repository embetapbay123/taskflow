import { NextResponse } from "next/server";
import { runScheduledReportNow } from "@/lib/repository";

export async function POST(
  _request: Request,
  context: { params: Promise<{ reportId: string }> }
) {
  const { reportId } = await context.params;
  const exportId = await runScheduledReportNow(reportId);
  return NextResponse.json({ ok: true, exportId });
}
