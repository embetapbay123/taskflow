import { NextResponse } from "next/server";
import { getCurrentUserRecord } from "@/lib/auth";
import { approveKpiAssignment } from "@/lib/repository";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ assignmentId: string }> }
) {
  const { assignmentId } = await params;
  const user = await getCurrentUserRecord();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await approveKpiAssignment({
    assignmentId,
    approverId: user.id
  });

  return NextResponse.json({ ok: true });
}

