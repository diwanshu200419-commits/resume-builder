import { NextRequest, NextResponse } from "next/server";
import { parseResumeFile } from "@/lib/parse-resume";
import { validateResumeBuffer } from "@/lib/validate-resume";
import { withRateLimit } from "@/lib/rate-limit";

export const maxDuration = 60;

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(request: NextRequest) {
  return withRateLimit(request, async () => {
    try {
      const formData = await request.formData();
      const file = formData.get("file") as File;

      if (!file) {
        return NextResponse.json({ error: "No file provided" }, { status: 400 });
      }

      if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
        return NextResponse.json(
          { error: "File size must be under 5 MB." },
          { status: 413 }
        );
      }

      const buffer = Buffer.from(await file.arrayBuffer());

      // Deep Magic Byte & File Header Validation
      const validation = validateResumeBuffer(buffer, file.name);
      if (!validation.valid) {
        return NextResponse.json({ error: validation.error || "Invalid file format." }, { status: 400 });
      }

      const text = await parseResumeFile(buffer, file.name);

      if (!text.trim()) {
        return NextResponse.json(
          {
            error:
              "Could not extract readable text from this file (it may be a scanned/image-only PDF). Try a text-based PDF/DOCX/TXT or paste your resume text directly.",
          },
          { status: 400 }
        );
      }

      return NextResponse.json({ text });
    } catch (error) {
      console.error("Public parse error:", error);
      return NextResponse.json(
        { error: "Failed to parse resume" },
        { status: 500 }
      );
    }
  });
}
