import { NextRequest, NextResponse } from "next/server";
import { addTaskChecklistItem } from "@/lib/repository";

export async function POST(
  request: NextRequest,
  context: {
    params: Promise<{ taskId: string }>;
  }
) {
  const { taskId } = await context.params;
  const body = (await request.json()) as {
    title?: string;
  };

  if (!body.title?.trim()) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  await addTaskChecklistItem({
    taskId,
    title: body.title.trim()
  });

  return NextResponse.json({ ok: true });
}
