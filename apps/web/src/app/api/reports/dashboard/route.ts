import { NextResponse } from "next/server";
import { getReportsOverview } from "@/lib/repository";

export async function GET() {
  const overview = await getReportsOverview();
  return NextResponse.json(overview);
}

