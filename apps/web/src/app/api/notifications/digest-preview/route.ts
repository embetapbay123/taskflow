import { NextResponse } from "next/server";
import { sendDigestPreview } from "@/lib/repository";

export async function POST() {
  const result = await sendDigestPreview();
  return NextResponse.json(result);
}
