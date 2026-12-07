import { NextRequest, NextResponse } from "next/server";
import { parseResumeFile } from "@/lib/parse-resume";
import { getUser } from "@/lib/auth";
import { validateResumeBuffer } from "@/lib/validate-resume";

export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.size <= 0 || file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "File size must be under 5 MB." }, { status: 413 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // Deep Magic Byte & File Header Validation
    const validation = validateResumeBuffer(buffer, file.name);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error || "Invalid file format." }, { status: 400 });
    }

    const text = await parseResumeFile(buffer, file.name);

    if (!text || !text.trim() || text.trim().length < 30) {
      return NextResponse.json(
        { error: "Could not extract readable text from the uploaded file. Please ensure the document is not an image scan or empty." },
        { status: 400 }
      );
    }

    return NextResponse.json({ text: text.trim() });
  } catch (error) {
    console.error("Parse error:", error);
    return NextResponse.json(
      { error: "Failed to parse resume document. Please check the file and try again." },
      { status: 500 }
    );
  }
}
