import { NextRequest, NextResponse } from "next/server";
import { createTask } from "@/lib/repository";
import type { CustomFieldValue, Priority } from "@/lib/types";

function parseListField(raw: string) {
  return raw
    .split(/\r?\n|,/u)
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseCustomFieldsField(raw: string) {
  return parseListField(raw).map((entry) => {
    const [key, ...rest] = entry.split(":");
    return {
      key: key?.trim() ?? "",
      value: rest.join(":").trim()
    } satisfies CustomFieldValue;
  }).filter((item) => item.key);
}

export async function POST(
  request: NextRequest,
  context: {
    params: Promise<{ taskId: string }>;
  }
) {
  const { taskId } = await context.params;
  const body = (await request.json()) as {
    projectId?: string;
    title?: string;
    description?: string;
    assigneeId?: string;
    priority?: Priority;
    estimateHours?: number;
    tags?: string;
    customFields?: string;
    checklistItems?: string;
    recurringPattern?: string;
  };

  if (!body.projectId || !body.title || !body.assigneeId) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const createdTaskId = await createTask({
    projectId: body.projectId,
    parentTaskId: taskId,
    title: body.title,
    description: body.description ?? "",
    assigneeId: body.assigneeId,
    priority: body.priority ?? "Normal",
    estimateHours: Number(body.estimateHours ?? 0),
    tags: parseListField(body.tags ?? ""),
    checklistItems: parseListField(body.checklistItems ?? ""),
    customFields: parseCustomFieldsField(body.customFields ?? ""),
    recurringPattern: body.recurringPattern ?? ""
  });

  return NextResponse.json({ ok: true, taskId: createdTaskId });
}
