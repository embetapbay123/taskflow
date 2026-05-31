import { NextResponse } from "next/server";
import { markNotificationRead } from "@/lib/repository";

export async function POST(
  _request: Request,
  context: { params: Promise<{ notificationId: string }> }
) {
  const { notificationId } = await context.params;
  await markNotificationRead(notificationId);
  return NextResponse.json({ ok: true });
}
