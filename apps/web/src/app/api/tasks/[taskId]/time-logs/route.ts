import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserRecord } from "@/lib/auth";
import { addTaskTimeLog } from "@/lib/repository";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ taskId: string }> }
) {
  const { taskId } = await params;
  const user = await getCurrentUserRecord();
  const body = (await request.json()) as {
    hours?: number;
    description?: string;
    loggedDate?: string;
  };

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!body.hours || body.hours <= 0 || !body.loggedDate) {
    return NextResponse.json({ error: "hours and loggedDate are required" }, { status: 400 });
  }

  await addTaskTimeLog({
    taskId,
    userId: user.id,
    hours: Number(body.hours),
    description: body.description?.trim() ?? "",
    loggedDate: body.loggedDate
  });

  return NextResponse.json({ ok: true });
}

