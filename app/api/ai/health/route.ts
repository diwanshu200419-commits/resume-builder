import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { requireAdmin } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  // SECURITY: Restrict live multi-model Gemini probes to verified AAL2 admins
  // to prevent unauthenticated quota drain and billing abuse.
  const { error: authError, admin } = await requireAdmin();
  if (authError || !admin) {
    return authError!;
  }

  const apiKey = process.env.GEMINI_API_KEY || "";
  if (!apiKey) {
    return NextResponse.json(
      {
        status: "failed",
        error: "GEMINI_API_KEY not configured",
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const startTime = Date.now();
  let status: "working" | "degraded" | "failed" = "failed";
  let modelName = "";
  let success = false;

  // Try models in order
  const models = ["gemini-2.0-flash", "gemini-1.5-flash", "gemini-1.0-pro"];

  for (const model of models) {
    try {
      const geminiModel = genAI.getGenerativeModel({ model });
      const result = await geminiModel.generateContent("Reply with 'OK'");
      const text = result.response.text();
      if (text.trim().includes("OK")) {
        modelName = model;
        status = "working";
        success = true;
        break;
      }
    } catch (e) {
      console.warn(`Model ${model} failed:`, e);
    }
  }

  const latency = Date.now() - startTime;
  if (!success && latency > 10000) status = "failed";
  else if (!success) status = "degraded";

  return NextResponse.json({
    status,
    model: modelName,
    latency: `${latency}ms`,
    timestamp: new Date().toISOString(),
  });
}
