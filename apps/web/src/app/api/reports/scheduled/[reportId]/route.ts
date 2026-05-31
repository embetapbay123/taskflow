import { NextResponse } from "next/server";
import { toggleScheduledReport } from "@/lib/repository";

export async function PATCH(
  _request: Request,
  context: { params: Promise<{ reportId: string }> }
) {
  const { reportId } = await context.params;
  await toggleScheduledReport(reportId);
  return NextResponse.json({ ok: true });
}
