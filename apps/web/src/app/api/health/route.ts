import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getQueueHealth } from "@/lib/queue";
import { getRedisHealth } from "@/lib/redis";

export async function GET() {
  const [organizationCount, redis, queue] = await Promise.all([
    prisma.organization.count(),
    getRedisHealth(),
    getQueueHealth()
  ]);

  return NextResponse.json({
    ok: true,
    service: "taskflow-kpi-web",
    organizationCount,
    redis,
    queue,
    checkedAt: new Date().toISOString()
  });
}
