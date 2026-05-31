import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserRecord } from "@/lib/auth";
import { addTaskAttachment } from "@/lib/repository";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ taskId: string }> }
) {
  const { taskId } = await params;
  const user = await getCurrentUserRecord();
  const body = (await request.json()) as {
    name?: string;
    kind?: "FILE" | "IMAGE" | "LINK";
    url?: string;
    mimeType?: string;
    sizeBytes?: number;
  };

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!body.name?.trim() || !body.url?.trim() || !body.kind) {
    return NextResponse.json({ error: "name, kind and url are required" }, { status: 400 });
  }

  await addTaskAttachment({
    taskId,
    uploadedById: user.id,
    name: body.name.trim(),
    kind: body.kind,
    url: body.url.trim(),
    mimeType: body.mimeType?.trim() ?? "",
    sizeBytes: Number(body.sizeBytes) || 0
  });

  return NextResponse.json({ ok: true });
}
