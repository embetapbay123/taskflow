import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserRecord } from "@/lib/auth";
import { addTaskComment } from "@/lib/repository";
import { emitTaskflowEvent } from "@/lib/event-bus";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ taskId: string }> }
) {
  const { taskId } = await params;
  const user = await getCurrentUserRecord();
  const body = (await request.json()) as { content?: string };

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!body.content?.trim()) {
    return NextResponse.json({ error: "content is required" }, { status: 400 });
  }

  await addTaskComment({
    taskId,
    content: body.content.trim(),
    authorId: user.id
  });

  emitTaskflowEvent("task:commented", { taskId, authorId: user.id });

  return NextResponse.json({ ok: true });
}

