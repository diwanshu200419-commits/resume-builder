// app/api/ai/interview-mcq/route.ts
//
// VayloAI — Adaptive Multi-Field MCQ Practice Engine API
// Serves IRT-adaptive scenario drills across 15+ career fields and evaluates diagnostic mastery.

import { NextRequest, NextResponse } from "next/server";
import { MCQ_QUESTION_BANK } from "@/lib/interview/mcq-bank";
import {
  selectAdaptiveMCQBatch,
  computeMCQDiagnosticReport,
  resolveMCQRoleCategory,
} from "@/lib/interview/mcq-engine";
import { MCQ_FIELD_PAGES } from "@/lib/interview/mcq-fields";
import { FEATURE_FLAGS } from "@/lib/feature-flags";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    enabled: FEATURE_FLAGS.ENABLE_MCQ_MODE,
    totalQuestions: MCQ_QUESTION_BANK.length,
    fields: MCQ_FIELD_PAGES.map((f) => ({
      slug: f.slug,
      title: f.title,
      shortLabel: f.shortLabel,
      roleCategory: f.roleCategory || "all",
    })),
  });
}

export async function POST(req: NextRequest) {
  if (!FEATURE_FLAGS.ENABLE_MCQ_MODE) {
    return NextResponse.json({ error: "MCQ practice mode is currently disabled." }, { status: 403 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const {
      action = "get_questions",
      roleCategory = "software_engineering",
      customRole = "",
      subRole = "all",
      difficulty = "all",
      answers = {},
      history = [],
      adaptive = true,
    } = body;

    // ACTION 1: Get Adaptive or Filtered Questions
    if (action === "get_questions") {
      const resolvedCategory = resolveMCQRoleCategory(roleCategory, customRole);
      const batch = selectAdaptiveMCQBatch({
        roleCategory: resolvedCategory,
        subRole,
        difficulty,
        limit: Math.min(20, Math.max(1, Number(body.limit) || 5)),
        excludeIds: Array.isArray(body.excludeIds) ? body.excludeIds : [],
        history: Array.isArray(history) ? history : [],
        adaptive: Boolean(adaptive),
      });

      // Strip correctIndex from client payload during quiz session to prevent cheating
      const sanitized = batch.questions.map((q) => ({
        id: q.id,
        roleCategory: q.roleCategory,
        subRole: q.subRole,
        difficulty: q.difficulty,
        category: q.category,
        scenario: q.scenario,
        options: q.options,
        tags: q.tags,
      }));

      return NextResponse.json({
        success: true,
        resolvedCategory,
        abilityEstimate: batch.abilityEstimate,
        recommendedDifficulty: batch.recommendedDifficulty,
        questions: sanitized,
      });
    }

    // ACTION 2: Evaluate Answers with Difficulty-Weighted Proficiency & Weak-Area Report
    if (action === "evaluate_batch") {
      const submittedAnswers: Record<string, number> =
        answers && typeof answers === "object" ? answers : {};
      const expectedQuestionIds: string[] | undefined = Array.isArray(body.questionIds)
        ? body.questionIds.filter((id: unknown) => typeof id === "string")
        : undefined;
      const report = computeMCQDiagnosticReport(
        submittedAnswers,
        MCQ_QUESTION_BANK,
        expectedQuestionIds
      );

      return NextResponse.json({
        success: true,
        ...report,
      });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    console.error("[MCQ Route Error]:", error);
    return NextResponse.json({ error: error?.message || "Internal MCQ processing error" }, { status: 500 });
  }
}
