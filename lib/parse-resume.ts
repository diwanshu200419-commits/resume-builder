import mammoth from "mammoth";

export async function parseResumeFile(buffer: Buffer, filename: string): Promise<string> {
  const ext = filename.split(".").pop()?.toLowerCase();

  try {
    switch (ext) {
      case "pdf":
        return await parsePDF(buffer);
      case "docx":
        return await parseDOCX(buffer);
      case "txt":
        return buffer.toString("utf-8");
      default:
        return extractRawTextFromBuffer(buffer);
    }
  } catch (err) {
    console.warn("Primary resume parser warning, using fallback extractor:", err);
    return extractRawTextFromBuffer(buffer);
  }
}

async function parsePDF(buffer: Buffer): Promise<string> {
  try {
    const pdfParse = (await import("pdf-parse")).default;
    const data = await pdfParse(buffer);
    const extracted = (data?.text || "").trim();
    if (extracted.length >= 20) {
      return extracted;
    }
    // Valid PDF parsed with almost no text (likely an image-only scan or vector-outlined export)
    if (data && typeof data.numpages === "number") {
      return "";
    }
  } catch (e) {
    console.warn("pdf-parse failed, falling back to raw buffer extraction", e);
  }
  return extractRawTextFromBuffer(buffer);
}

async function parseDOCX(buffer: Buffer): Promise<string> {
  try {
    const result = await mammoth.extractRawText({ buffer });
    if (result && result.value && result.value.trim()) {
      return result.value.trim();
    }
  } catch (e) {
    console.warn("mammoth failed, falling back to raw buffer extraction", e);
  }
  return extractRawTextFromBuffer(buffer);
}

function extractRawTextFromBuffer(buffer: Buffer): string {
  // Reject binary PDF object structure strings when no real text layer exists
  const head = buffer.subarray(0, 5).toString("ascii");
  if (head === "%PDF-") {
    return "";
  }
  const rawStr = buffer.toString("binary");
  const matches = rawStr.match(/[\x20-\x7E\t\r\n]{3,}/g);
  if (matches && matches.length > 0) {
    const cleaned = matches
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
    if (cleaned.length > 30) return cleaned;
  }
  return "";
}
