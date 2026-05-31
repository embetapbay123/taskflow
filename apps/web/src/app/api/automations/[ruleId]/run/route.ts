import { NextResponse } from "next/server";
import { runAutomationRuleManually } from "@/lib/repository";

export async function POST(
  _request: Request,
  context: { params: Promise<{ ruleId: string }> }
) {
  const { ruleId } = await context.params;
  await runAutomationRuleManually(ruleId);
  return NextResponse.json({ ok: true });
}
