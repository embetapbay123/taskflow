import { NextRequest, NextResponse } from "next/server";
import { getTasks } from "@/lib/repository";

export async function GET(request: NextRequest) {
  const projectId = request.nextUrl.searchParams.get("projectId") ?? undefined;
  const tasks = await getTasks(projectId);
  return NextResponse.json({ tasks });
}

