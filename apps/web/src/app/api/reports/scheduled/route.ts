import { NextRequest, NextResponse } from "next/server";
import { createScheduledReport } from "@/lib/repository";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as {
    name?: string;
    type?: "DASHBOARD" | "TASKS" | "KPI" | "OKR" | "WORKLOAD" | "PERFORMANCE";
    format?: "CSV" | "JSON";
    frequency?: "DAILY" | "WEEKLY" | "MONTHLY";
    recipientMode?: string;
    dayOfWeek?: number;
    dayOfMonth?: number;
  };

  if (!body.name || !body.type || !body.format || !body.frequency) {
    return NextResponse.json({ error: "name, type, format and frequency are required" }, { status: 400 });
  }

  await createScheduledReport({
    name: body.name,
    type: body.type,
    format: body.format,
    frequency: body.frequency,
    recipientMode: body.recipientMode ?? "self",
    dayOfWeek: body.dayOfWeek,
    dayOfMonth: body.dayOfMonth
  });

  return NextResponse.json({ ok: true });
}
