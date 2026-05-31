import { NextRequest, NextResponse } from "next/server";
import { bulkUpdateTasks } from "@/lib/repository";
import type { Priority } from "@/lib/types";

export async function PATCH(request: NextRequest) {
  const body = (await request.json()) as {
    taskIds?: string[];
    statusId?: string;
    assigneeId?: string;
    priority?: Priority;
  };

  const updatedCount = await bulkUpdateTasks({
    taskIds: body.taskIds ?? [],
    statusId: body.statusId,
    assigneeId: body.assigneeId,
    priority: body.priority
  });

  return NextResponse.json({ ok: true, updatedCount });
}
