import { NextResponse } from "next/server";
import { markNotificationRead } from "@/lib/repository";
import { emitTaskflowEvent } from "@/lib/event-bus";

export async function POST(
  _request: Request,
  context: { params: Promise<{ notificationId: string }> }
) {
  const { notificationId } = await context.params;
  await markNotificationRead(notificationId);
  emitTaskflowEvent("notification:read", { notificationId });
  return NextResponse.json({ ok: true });
}
