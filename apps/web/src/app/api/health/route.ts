import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const organizationCount = await prisma.organization.count();

  return NextResponse.json({
    ok: true,
    service: "taskflow-kpi-web",
    organizationCount,
    checkedAt: new Date().toISOString()
  });
}
