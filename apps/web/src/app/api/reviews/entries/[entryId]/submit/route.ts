import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserRecord } from "@/lib/auth";
import { submitReviewEntry } from "@/lib/repository";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ entryId: string }> }
) {
  const { entryId } = await params;
  const user = await getCurrentUserRecord();
  const body = (await request.json()) as {
    rating?: number;
    achievements?: string;
    nextGoals?: string;
    answers?: { question: string; answer: string }[];
  };

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (typeof body.rating !== "number") {
    return NextResponse.json({ error: "rating is required" }, { status: 400 });
  }

  await submitReviewEntry({
    entryId,
    rating: body.rating,
    achievements: body.achievements?.trim() ?? "",
    nextGoals: body.nextGoals?.trim() ?? "",
    answers: body.answers ?? []
  });

  return NextResponse.json({ ok: true });
}

