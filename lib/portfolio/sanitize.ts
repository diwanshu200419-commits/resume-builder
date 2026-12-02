import sanitizeHtml from "sanitize-html";

// Note: `<style>` is deliberately EXCLUDED from user-rendered HTML tags and placed in
// `nonTextTags` so no user-controlled style blocks can ever survive sanitization.
const ALLOWED_PORTFOLIO_TAGS = [
  "header",
  "nav",
  "main",
  "section",
  "article",
  "aside",
  "footer",
  "div",
  "span",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "p",
  "br",
  "hr",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "ul",
  "ol",
  "li",
  "a",
  "img",
  "figure",
  "figcaption",
  "blockquote",
  "code",
  "pre",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
];

const RASTER_DATA_IMAGE_REGEX =
  /^data:image\/(?:png|jpeg|jpg|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/i;

const ALLOWED_INLINE_CSS_PROPS = new Set([
  "align-items",
  "background",
  "background-color",
  "border",
  "border-color",
  "border-radius",
  "color",
  "display",
  "flex-wrap",
  "font-family",
  "font-size",
  "font-style",
  "font-weight",
  "gap",
  "height",
  "justify-content",
  "letter-spacing",
  "line-height",
  "margin",
  "margin-bottom",
  "margin-left",
  "margin-right",
  "margin-top",
  "max-width",
  "overflow-wrap",
  "padding",
  "text-align",
  "text-decoration",
  "text-transform",
  "width",
]);

const SAFE_CSS_VALUE_REGEX = /^[a-zA-Z0-9#(),.\s%-]+$/;

function decodeBasicEntities(input: string): string {
  return input
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : "";
    })
    .replace(/&#([0-9]+);?/g, (_, dec) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : "";
    })
    .replace(/&colon;/gi, ":")
    .replace(/&newline;/gi, "\n")
    .replace(/&tab;/gi, "\t");
}

/**
 * Normalizes HTML entities / control characters and validates URLs against an explicit allowlist.
 * Rejects javascript:, vbscript:, file:, protocol-relative //, and non-raster data: URIs.
 */
export function isSafePortfolioUrl(
  rawUrl: string,
  options: { allowHash?: boolean; allowMailto?: boolean; allowRasterDataImage?: boolean } = {}
): string | null {
  if (!rawUrl || typeof rawUrl !== "string") return null;

  const trimmed = rawUrl.replace(/[\u0000-\u001F\u007F]+/g, "").trim();
  if (!trimmed) return null;

  // Decode entity & percent-encoded schemes to inspect for smuggled javascript:/vbscript:
  const entityDecoded = decodeBasicEntities(trimmed).replace(/[\u0000-\u0020\u007F]+/g, "");
  let fullyDecoded = entityDecoded;
  try {
    fullyDecoded = decodeURIComponent(entityDecoded).replace(/[\u0000-\u0020\u007F]+/g, "");
  } catch {
    // Keep entityDecoded when percent encoding is malformed
  }

  const normalizedLower = fullyDecoded.toLowerCase();
  if (
    normalizedLower.includes("javascript:") ||
    normalizedLower.includes("vbscript:") ||
    normalizedLower.startsWith("file:")
  ) {
    return null;
  }

  const trimmedLower = trimmed.toLowerCase();
  if (trimmedLower.startsWith("data:")) {
    if (options.allowRasterDataImage && RASTER_DATA_IMAGE_REGEX.test(trimmed)) {
      return trimmed;
    }
    return null;
  }

  if (options.allowHash && trimmed.startsWith("#")) {
    return /^#[A-Za-z0-9_-]+$/.test(trimmed) ? trimmed : null;
  }

  if (options.allowMailto && trimmedLower.startsWith("mailto:")) {
    return /^mailto:[^\s<>()]+@[^\s<>()]+$/i.test(trimmed) ? trimmed : null;
  }

  if (trimmedLower.startsWith("https://") || trimmedLower.startsWith("http://")) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return trimmed;
      }
    } catch {
      return null;
    }
  }

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  return null;
}

/**
 * Strict inline CSS property + value allowlist parser.
 * Rejects CSS expressions, url(), @import, bindings, escapes, comments, and unknown properties.
 */
export function sanitizePortfolioCss(rawCss: string): string {
  if (!rawCss || typeof rawCss !== "string") return "";

  const decoded = decodeBasicEntities(rawCss);
  const declarations = decoded.split(";");
  const safePairs: string[] = [];

  for (const decl of declarations) {
    const idx = decl.indexOf(":");
    if (idx <= 0) continue;

    const prop = decl.slice(0, idx).trim().toLowerCase();
    const val = decl.slice(idx + 1).trim();
    if (!prop || !val || !ALLOWED_INLINE_CSS_PROPS.has(prop)) continue;

    const lowerVal = val.toLowerCase();
    if (
      lowerVal.includes("url(") ||
      lowerVal.includes("expression") ||
      lowerVal.includes("javascript") ||
      lowerVal.includes("vbscript") ||
      lowerVal.includes("data:") ||
      lowerVal.includes("@import") ||
      lowerVal.includes("behavior") ||
      lowerVal.includes("-moz-binding") ||
      val.includes("\\") ||
      val.includes("/*") ||
      val.includes("<") ||
      val.includes(">") ||
      val.includes("{") ||
      val.includes("}")
    ) {
      continue;
    }

    // Strip parentheses unless limited strictly to safe rgb()/rgba() color functions
    const strippedSafeColorFns = val.replace(
      /rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)/gi,
      ""
    );
    if (strippedSafeColorFns.includes("(") || strippedSafeColorFns.includes(")")) {
      continue;
    }

    if (!SAFE_CSS_VALUE_REGEX.test(val)) continue;
    safePairs.push(`${prop}: ${val}`);
  }

  return safePairs.join("; ");
}

function cleanCommonAttributes(attribs: Record<string, string>): Record<string, string> {
  const nextAttribs: Record<string, string> = {};
  for (const [key, val] of Object.entries(attribs)) {
    if (key.toLowerCase().startsWith("on")) continue;
    if (key === "style") {
      const safeStyle = sanitizePortfolioCss(val);
      if (safeStyle) {
        nextAttribs.style = safeStyle;
      }
      continue;
    }
    nextAttribs[key] = val;
  }
  return nextAttribs;
}

/**
 * Strict server-side allowlist HTML sanitizer for public portfolio rendering.
 * - Completely strips <style>, <script>, <iframe>, <svg>, <object>, <embed>, <title>, <noscript>
 * - Strips all event handlers (on*)
 * - Enforces strict URL allowlist (blocks javascript:, vbscript:, data:text/html, data:image/svg+xml)
 * - Enforces property-level allowlist on inline style attributes
 */
export function sanitizePortfolioHtml(rawHtml: string): string {
  if (!rawHtml || typeof rawHtml !== "string") return "";

  return sanitizeHtml(rawHtml, {
    allowedTags: ALLOWED_PORTFOLIO_TAGS,
    allowedAttributes: {
      "*": ["class", "id", "style", "aria-label"],
      a: ["href", "target", "rel", "class", "id", "style", "aria-label"],
      img: ["src", "alt", "loading", "width", "height", "class", "id", "style"],
    },
    allowedSchemes: ["http", "https"],
    allowedSchemesByTag: {
      a: ["http", "https", "mailto"],
      img: ["http", "https", "data"],
    },
    allowProtocolRelative: false,
    disallowedTagsMode: "discard",
    nonTextTags: [
      "script",
      "style",
      "textarea",
      "option",
      "noscript",
      "title",
      "svg",
      "iframe",
      "object",
      "embed",
    ],
    transformTags: {
      "*": (tagName, attribs) => ({
        tagName,
        attribs: cleanCommonAttributes(attribs),
      }),
      a: (tagName, attribs) => {
        const nextAttribs = cleanCommonAttributes(attribs);
        const safeHref = isSafePortfolioUrl(attribs.href || "", {
          allowHash: true,
          allowMailto: true,
        });
        if (!safeHref) {
          delete nextAttribs.href;
          delete nextAttribs.target;
          delete nextAttribs.rel;
        } else {
          nextAttribs.href = safeHref;
          if (safeHref.startsWith("http://") || safeHref.startsWith("https://")) {
            nextAttribs.target = "_blank";
            nextAttribs.rel = "noopener noreferrer";
          } else {
            delete nextAttribs.target;
            delete nextAttribs.rel;
          }
        }
        return { tagName, attribs: nextAttribs };
      },
      img: (tagName, attribs) => {
        const nextAttribs = cleanCommonAttributes(attribs);
        const safeSrc = isSafePortfolioUrl(attribs.src || "", {
          allowRasterDataImage: true,
        });
        if (!safeSrc) {
          delete nextAttribs.src;
        } else {
          nextAttribs.src = safeSrc;
        }
        return { tagName, attribs: nextAttribs };
      },
    },
    exclusiveFilter: (frame) => frame.tag === "img" && !frame.attribs.src,
  }).trim();
}
