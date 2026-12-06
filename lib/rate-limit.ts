import { NextRequest, NextResponse } from "next/server";

// Pack-tiered daily fair-use thresholds to distribute compute fairly across plans
const TIER_DAILY_AI_LIMITS: Record<string, number> = {
  free: 15,
  pro: 50,
  premium: 120,
  career_pack: 300,
};

const DEFAULT_DAILY_MAX_AI_CALLS = 50;

export function getDailyLimitForPlan(plan?: string | null): number {
  if (!plan) return DEFAULT_DAILY_MAX_AI_CALLS;
  const normalized = plan.toLowerCase().replace("-", "_");
  if (normalized === "career") return TIER_DAILY_AI_LIMITS.career_pack;
  return TIER_DAILY_AI_LIMITS[normalized] ?? DEFAULT_DAILY_MAX_AI_CALLS;
}

// In-memory fallback map for fast per-instance rate limiting
const memoryRateMap = new Map<string, { count: number; resetAt: number }>();

export async function checkDailyRateLimit(
  userId: string,
  plan?: string | null
): Promise<{ success: boolean; limit: number; remaining: number; message?: string }> {
  const dailyMax = getDailyLimitForPlan(plan);
  if (!userId) return { success: true, limit: dailyMax, remaining: dailyMax };

  const todayWindow = new Date().setUTCHours(0, 0, 0, 0);

  const userMem = memoryRateMap.get(userId);
  if (userMem) {
    if (userMem.resetAt < todayWindow) {
      memoryRateMap.set(userId, { count: 1, resetAt: todayWindow });
      return { success: true, limit: dailyMax, remaining: Math.max(0, dailyMax - 1) };
    } else if (userMem.count >= dailyMax) {
      return {
        success: false,
        limit: dailyMax,
        remaining: 0,
        message: `Daily AI fair-use limit reached (${dailyMax} calls/day for your plan). Resets at midnight UTC.`,
      };
    } else {
      userMem.count += 1;
      return { success: true, limit: dailyMax, remaining: Math.max(0, dailyMax - userMem.count) };
    }
  } else {
    memoryRateMap.set(userId, { count: 1, resetAt: todayWindow });
    return { success: true, limit: dailyMax, remaining: Math.max(0, dailyMax - 1) };
  }
}

// Next.js Route Handler wrapper used by analyze and public routes: withRateLimit(req, handler)
export async function withRateLimit(
  req: NextRequest,
  handler: () => Promise<NextResponse>
): Promise<NextResponse> {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "127.0.0.1";
  const rateCheck = await checkDailyRateLimit(ip);
  if (!rateCheck.success) {
    return NextResponse.json({ error: rateCheck.message }, { status: 429 });
  }
  return handler();
}
