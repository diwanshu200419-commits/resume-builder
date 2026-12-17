import { NextRequest, NextResponse } from "next/server";
import { getProfile } from "@/lib/auth";
import { canDownloadDOCX } from "@/lib/plans";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { getCachedAnalysis } from "@/lib/analyze-cache";
import { generateResumeDOCX, generateCoverLetterDOCX } from "@/lib/generate-docx";

export async function POST(request: NextRequest) {
  try {
    const profile = await getProfile();
    if (!profile) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!canDownloadDOCX(profile)) {
      return NextResponse.json(
        { error: "DOCX export requires Pro or higher plan." },
        { status: 403 }
      );
    }
    const body = await request.json().catch(() => ({}));
    const { analysisId, jobTitle, type } = body || {};

    let analysis: any = null;

    if (analysisId) {
      try {
        const supabase = await createClient();
        const { data } = await supabase
          .from("analyses")
          .select("*")
          .eq("id", analysisId)
          .eq("user_id", profile.id)
          .single();
        analysis = data;
      } catch {}
      if (!analysis) {
        analysis = getCachedAnalysis(analysisId, profile.id);
      }
    }

    if (!analysis) {
      return NextResponse.json(
        { error: "Resume analysis not found. Please run an ATS scan first." },
        { status: 404 }
      );
    }

    const title = String(jobTitle || analysis.job_title || "Resume");
    const name = String(profile?.full_name?.split(" ")[0] || "VayloAI");
    const safeBase = `${name}-${title}-Resume`
      .replace(/[^a-zA-Z0-9._-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "VayloAI-Resume";
    const filename = `${safeBase}.docx`;

    let buffer: Buffer;
    if (type === "cover-letter") {
      const content = analysis.cover_letter || `Dear Hiring Manager,\n\nI am writing to express my strong interest in the ${title} position at your company. My background, domain skills, and track record of measurable results align directly with your requirements, and I am confident in my ability to contribute immediate value.\n\nSincerely,\n${name}`;
      buffer = await generateCoverLetterDOCX(content, title);
    } else {
      const content = analysis.optimized_resume_text || analysis.original_resume_text;
      buffer = await generateResumeDOCX(content, title);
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
        "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error: any) {
    console.error("DOCX download error:", error);
    return NextResponse.json({ error: "Failed to generate DOCX" }, { status: 500 });
  }
}
