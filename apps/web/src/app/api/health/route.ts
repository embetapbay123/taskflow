import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getRedisHealth } from "@/lib/redis";

export async function GET() {
  const [organizationCount, redis] = await Promise.all([
    prisma.organization.count(),
    getRedisHealth()
  ]);

  return NextResponse.json({
    ok: true,
    service: "taskflow-kpi-web",
    organizationCount,
    redis,
    checkedAt: new Date().toISOString()
  });
}
