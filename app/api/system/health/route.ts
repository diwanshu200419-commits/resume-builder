import { NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  let dbStatus = "failed";

  try {
    const supabase = await createSupabaseClient();
    const { error } = await supabase.from("profiles").select("id").limit(1);
    if (!error) {
      dbStatus = "connected";
    }
  } catch (e) {
    console.error("DB Health check failed:", e);
  }

  // SECURITY: Never trigger paid Gemini API calls or leak payment/UPI config on unauthenticated health checks.
  const aiStatus = process.env.GEMINI_API_KEY ? "configured" : "not configured";

  return NextResponse.json(
    {
      status: dbStatus === "connected" ? "ok" : "degraded",
      database: dbStatus,
      gemini: aiStatus,
      timestamp: new Date().toISOString(),
    },
    { status: dbStatus === "connected" ? 200 : 503 }
  );
}
