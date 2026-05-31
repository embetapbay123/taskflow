import { NextResponse } from "next/server";
import { toggleTaskChecklistItem } from "@/lib/repository";

export async function PATCH(
  _request: Request,
  context: {
    params: Promise<{ taskId: string; itemId: string }>;
  }
) {
  const { taskId, itemId } = await context.params;

  await toggleTaskChecklistItem({
    taskId,
    itemId
  });

  return NextResponse.json({ ok: true });
}
