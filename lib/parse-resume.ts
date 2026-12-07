import mammoth from "mammoth";
import zlib from "zlib";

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

function decodePdfLiteralString(raw: string): string {
  return raw
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, " ")
    .replace(/\\t/g, " ")
    .replace(/\\\(/g, "(")
    .replace(/\\\)/g, ")")
    .replace(/\\\\/g, "\\")
    .replace(/\\([0-7]{1,3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8)));
}

/**
 * Deterministic FlateDecode + BT..ET PDF text operator extractor.
 * Recovers selectable PDF text when legacy pdf-parse (pdf.js v1.10) crashes on
 * modern compressed streams (e.g. "Command token too long: 128" or "bad XRef entry"),
 * while never leaking PDF structural/object markup (%PDF-, 1 0 obj, xref).
 */
function extractTextFromPdfStreams(buffer: Buffer): string {
  const raw = buffer.toString("latin1");
  const candidateChunks: string[] = [];

  // Collect uncompressed content + FlateDecode-inflated streams
  candidateChunks.push(raw);
  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let streamMatch: RegExpExecArray | null;
  let inflatedCount = 0;

  while ((streamMatch = streamRegex.exec(raw)) !== null && inflatedCount < 80) {
    const chunkBuf = Buffer.from(streamMatch[1], "latin1");
    for (const fn of [zlib.inflateSync, zlib.inflateRawSync]) {
      try {
        const out = fn(chunkBuf);
        if (out && out.length > 0 && out.length < 2 * 1024 * 1024) {
          candidateChunks.push(out.toString("latin1"));
          inflatedCount++;
          break;
        }
      } catch {
        // Not deflate-compressed (e.g. image stream or already plain)
      }
    }
  }

  const lines: string[] = [];
  const btEtRegex = /\bBT\b([\s\S]*?)\bET\b/g;

  for (const chunk of candidateChunks) {
    let btMatch: RegExpExecArray | null;
    while ((btMatch = btEtRegex.exec(chunk)) !== null) {
      const block = btMatch[1];
      // Extract (...) Tj and [(...) -12 (...)] TJ strings inside text blocks only
      const textOpRegex = /\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*Tj|\[([\s\S]*?)\]\s*TJ/g;
      let opMatch: RegExpExecArray | null;
      const blockParts: string[] = [];

      while ((opMatch = textOpRegex.exec(block)) !== null) {
        if (opMatch[1] !== undefined) {
          blockParts.push(decodePdfLiteralString(opMatch[1]));
        } else if (opMatch[2] !== undefined) {
          const innerRegex = /\(([^()\\]*(?:\\.[^()\\]*)*)\)/g;
          let inner: RegExpExecArray | null;
          let joined = "";
          while ((inner = innerRegex.exec(opMatch[2])) !== null) {
            joined += decodePdfLiteralString(inner[1]);
          }
          if (joined) blockParts.push(joined);
        }
      }

      const line = blockParts
        .join(" ")
        .replace(/[^\x20-\x7E\n]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      if (line.length >= 2) lines.push(line);
    }
  }

  const combined = lines.join("\n").trim();
  return isReadableExtractedText(combined) ? combined : "";
}

async function extractPdfViaGemini(buffer: Buffer): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_KEY || "";
  if (!apiKey || buffer.length > 5 * 1024 * 1024) return "";

  try {
    const { GoogleGenerativeAI } = await import("@google/generative-ai");
    const genAI = new GoogleGenerativeAI(apiKey);
    const base64Pdf = buffer.toString("base64");

    for (const modelName of ["gemini-3.5-flash-lite", "gemini-3.8-flash"]) {
      try {
        const model = genAI.getGenerativeModel({
          model: modelName,
          generationConfig: { temperature: 0, maxOutputTokens: 4096 },
        });

        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("PDF OCR timeout")), 25000)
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
        if (ocrText && !ocrText.includes("EMPTY_PDF") && isReadableExtractedText(ocrText)) {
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
    console.warn("pdf-parse failed, attempting stream extraction / Gemini OCR:", e);
  }

  // Layer 1b: Modern unpdf extractor (handles modern compressed PDFs & 1.7/2.0 XRef streams where legacy pdf-parse fails)
  try {
    const { extractText } = await import("unpdf");
    const result = await extractText(new Uint8Array(buffer), { mergePages: true });
    const textVal = Array.isArray(result?.text) ? result.text.join("\n") : String(result?.text || "");
    const cleaned = textVal.replace(/\u0000/g, "").trim();
    if (isReadableExtractedText(cleaned)) {
      return cleaned;
    }
  } catch (e) {
    console.warn("unpdf extraction warning, falling back to stream/OCR:", e);
  }

  // Layer 2: Deterministic FlateDecode stream text-operator extractor (handles edge-case text PDFs when PDF.js fails)
  try {
    const streamText = extractTextFromPdfStreams(buffer);
    if (streamText) {
      return streamText;
    }
  } catch (e) {
    console.warn("Stream PDF fallback warning:", e);
  }

  // Layer 3: Gemini multimodal PDF reader (handles Canva outlined PDFs, scanned/image PDFs, and broken CMap fonts)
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
