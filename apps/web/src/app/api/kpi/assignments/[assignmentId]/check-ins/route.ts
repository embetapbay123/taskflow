import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserRecord } from "@/lib/auth";
import { submitKpiCheckIn } from "@/lib/repository";
import { emitTaskflowEvent } from "@/lib/event-bus";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ assignmentId: string }> }
) {
  const { assignmentId } = await params;
  const user = await getCurrentUserRecord();
  const body = (await request.json()) as {
    value?: number;
    note?: string;
    confidence?: "LOW" | "MEDIUM" | "HIGH";
  };

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (typeof body.value !== "number" || !body.confidence) {
    return NextResponse.json({ error: "value and confidence are required" }, { status: 400 });
  }

  await submitKpiCheckIn({
    assignmentId,
    userId: user.id,
    value: body.value,
    note: body.note?.trim() ?? "",
    confidence: body.confidence
  });

  emitTaskflowEvent("kpi:checked_in", { assignmentId, value: body.value, confidence: body.confidence });

  return NextResponse.json({ ok: true });
}

