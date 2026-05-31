import { NextRequest, NextResponse } from "next/server";
import { addTaskDependency } from "@/lib/repository";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ taskId: string }> }
) {
  const { taskId } = await params;
  const body = (await request.json()) as { dependsOnTaskId?: string };

  if (!body.dependsOnTaskId) {
    return NextResponse.json({ error: "dependsOnTaskId is required" }, { status: 400 });
  }

  await addTaskDependency({
    taskId,
    dependsOnTaskId: body.dependsOnTaskId
  });

  return NextResponse.json({ ok: true });
}

