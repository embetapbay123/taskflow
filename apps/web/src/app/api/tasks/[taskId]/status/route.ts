import { NextRequest, NextResponse } from "next/server";
import { updateTaskStatus } from "@/lib/repository";
import { emitTaskflowEvent } from "@/lib/event-bus";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ taskId: string }> }
) {
  const { taskId } = await params;
  const body = (await request.json()) as { statusId?: string };

  if (!body.statusId) {
    return NextResponse.json({ error: "statusId is required" }, { status: 400 });
  }

  await updateTaskStatus(taskId, body.statusId);
  emitTaskflowEvent("task:status_changed", { taskId, newStatus: body.statusId });
  return NextResponse.json({ ok: true });
}

