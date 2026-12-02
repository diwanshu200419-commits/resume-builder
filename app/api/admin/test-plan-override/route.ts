import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

// POST /api/admin/test-plan-override
// Body: { plan: "free" | "pro" | "premium" | "career_pack" | "real" }
// Sets a session cookie TEST_PLAN_OVERRIDE — requires verified AAL2 admin session.
export async function POST(request: NextRequest) {
  const { error: authError, admin } = await requireAdmin();
  if (authError || !admin) {
    return authError!;
  }

  const body = await request.json().catch(() => ({}));
  const plan = String(body.plan || "real").toLowerCase();

  const validPlans = ["free", "pro", "premium", "career_pack", "career-pack", "real"];
  if (!validPlans.includes(plan)) {
    return NextResponse.json({ error: "Invalid plan value" }, { status: 400 });
  }

  const res = NextResponse.json({ success: true, override: plan === "real" ? null : plan });

  if (plan === "real") {
    res.cookies.delete("test_plan_override");
  } else {
    res.cookies.set("test_plan_override", plan, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
  }

  return res;
}

// GET — return current override value for a verified AAL2 admin session
export async function GET(request: NextRequest) {
  const { error: authError, admin } = await requireAdmin();
  if (authError || !admin) {
    return authError!;
  }
  const override = request.cookies.get("test_plan_override")?.value || null;
  return NextResponse.json({ override });
}
