import { NextRequest, NextResponse } from "next/server";
import { createReportExport } from "@/lib/repository";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as {
    type?: "DASHBOARD" | "TASKS" | "KPI" | "OKR" | "WORKLOAD" | "PERFORMANCE";
    format?: "CSV" | "JSON";
  };

  if (!body.type || !body.format) {
    return NextResponse.json({ error: "type and format are required" }, { status: 400 });
  }

  const exportId = await createReportExport({
    type: body.type,
    format: body.format
  });

  return NextResponse.json({ exportId, status: "COMPLETED" });
}
