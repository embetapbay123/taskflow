import { NextRequest, NextResponse } from "next/server";
import { simulateBonusPool } from "@/lib/repository";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as { multiplier?: number };
  const multiplier = typeof body.multiplier === "number" ? body.multiplier : 1;
  const preview = await simulateBonusPool({ multiplier });
  return NextResponse.json(preview);
}

