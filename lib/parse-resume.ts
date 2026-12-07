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

function isReadableExtractedText(text: string): boolean {
  const cleaned = text.replace(/\u0000/g, "").trim();
  if (cleaned.length < 30) return false;
  const alnumCount = (cleaned.match(/[a-zA-Z0-9]/g) || []).length;
  const replacementCount = (cleaned.match(/\ufffd/g) || []).length;
  // Require meaningful alphanumeric content and avoid broken ToUnicode CMap mojibake
  return alnumCount >= 20 && replacementCount < cleaned.length * 0.15;
}

async function extractPdfViaGemini(buffer: Buffer): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_KEY || "";
  if (!apiKey || buffer.length > 5 * 1024 * 1024) return "";

  try {
    const { GoogleGenerativeAI } = await import("@google/generative-ai");
    const genAI = new GoogleGenerativeAI(apiKey);
    const base64Pdf = buffer.toString("base64");

    for (const modelName of ["gemini-2.0-flash", "gemini-1.5-flash"]) {
      try {
        const model = genAI.getGenerativeModel({
          model: modelName,
          generationConfig: { temperature: 0, maxOutputTokens: 4096 },
        });

        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("PDF OCR timeout")), 15000)
        );

        const result = await Promise.race([
          model.generateContent([
            {
              inlineData: {
                mimeType: "application/pdf",
                data: base64Pdf,
              },
            },
            {
              text: "Extract all readable text verbatim from this resume PDF in clean plain text preserving section headings and bullet points. Do NOT summarize, add commentary, or invent any text. If the PDF is completely blank or contains no readable resume text, respond with exactly EMPTY_PDF.",
            },
          ]),
          timeoutPromise,
        ]);

        const ocrText = result.response.text().trim();
        if (ocrText && ocrText !== "EMPTY_PDF" && !ocrText.includes("EMPTY_PDF") && isReadableExtractedText(ocrText)) {
          return ocrText;
        }
      } catch (err) {
        console.warn(`Gemini PDF extraction fallback (${modelName}) warning:`, err);
      }
    }
  } catch (err) {
    console.warn("Gemini PDF fallback initialization failed:", err);
  }

  return "";
}

async function parsePDF(buffer: Buffer): Promise<string> {
  // Layer 1: Deterministic fast pdf-parse (zero tokens)
  try {
    const mod = await import("pdf-parse");
    const pdfParse = mod?.default || mod;

    if (typeof pdfParse === "function") {
      const data = await pdfParse(buffer);
      const extracted = (data?.text || "").replace(/\u0000/g, "").trim();
      if (isReadableExtractedText(extracted)) {
        return extracted;
      }
    }
  } catch (e) {
    console.warn("pdf-parse failed, attempting Gemini multimodal PDF extraction:", e);
  }

  // Layer 2: Gemini multimodal PDF reader (handles Canva outlined PDFs, scanned/image PDFs, and broken CMap fonts)
  const geminiExtracted = await extractPdfViaGemini(buffer);
  if (geminiExtracted) {
    return geminiExtracted;
  }

  return "";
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
  const head = buffer.subarray(0, 64).toString("ascii");
  if (head.includes("%PDF-")) {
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
