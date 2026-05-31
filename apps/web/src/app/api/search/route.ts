import { NextRequest, NextResponse } from "next/server";
import { getSearchOverview } from "@/lib/repository";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q") ?? "";
  const data = await getSearchOverview(query);
  return NextResponse.json(data);
}
