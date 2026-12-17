import { NextRequest, NextResponse } from "next/server";
import { getProfile } from "@/lib/auth";
import { getEffectivePlan } from "@/lib/plans";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { getCachedAnalysis } from "@/lib/analyze-cache";
import { generateResumePDF, generateCoverLetterPDF } from "@/lib/generate-pdf";

export async function POST(request: NextRequest) {
  try {
    const profile = await getProfile();
    if (!profile) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const { analysisId, jobTitle, type, content: directContent, candidateName } = body || {};

    let analysis: any = null;

    if (analysisId) {
      try {
        const supabase = await createClient();
        const { data, error } = await supabase
          .from("analyses")
          .select("*")
          .eq("id", analysisId)
          .eq("user_id", profile.id)
          .single();
        if (error) console.warn("[api/download/pdf] DB fetch warning:", error.message);
        analysis = data;
      } catch (err) {
        console.warn("[api/download/pdf] DB fetch exception:", err);
      }
      if (!analysis) {
        analysis = getCachedAnalysis(analysisId, profile.id);
      }
    }

    if (!analysis && !directContent) {
      return NextResponse.json(
        { error: "Resume content not found. Please provide resume text or run an ATS scan first." },
        { status: 404 }
      );
    }

    const title = String(jobTitle || analysis?.job_title || "Resume");
    const name = String(candidateName || profile?.full_name || analysis?.candidate_name || "Candidate");
    const firstName = name.split(" ")[0] || "VayloAI";
    const safeBase = `${firstName}-${title}-Resume`
      .replace(/[^a-zA-Z0-9._-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "VayloAI-Resume";
    const filename = `${safeBase}.pdf`;

    const isWatermarked = getEffectivePlan(profile) === "free";

    let buffer: Buffer;
    if (type === "cover-letter") {
      const content = directContent || analysis?.cover_letter || `Dear Hiring Manager,\n\nI am writing to express my strong interest in the ${title} position. My background, domain skills, and track record of measurable impact align directly with your requirements, and I am confident in my ability to contribute from day one.\n\nSincerely,\n${name}`;
      buffer = await generateCoverLetterPDF(content, title, name);
    } else {
      const content = directContent || analysis?.optimized_resume_text || analysis?.original_resume_text;
      buffer = await generateResumePDF(content, filename, isWatermarked);
    }

    // Track resume downloads & last activity for admin analytics
    try {
      const serviceClient = await createServiceClient();
      await serviceClient
        .from("profiles")
        .update({
          total_resume_downloads: (profile.total_resume_downloads || 0) + 1,
          last_seen_at: new Date().toISOString(),
        })
        .eq("id", profile.id);
    } catch {}

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error: any) {
    console.error("PDF download error:", error);
    return NextResponse.json({ error: "Failed to generate PDF" }, { status: 500 });
  }
}
