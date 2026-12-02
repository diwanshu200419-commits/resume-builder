import assert from "assert";
import { register } from "node:module";
import type { PortfolioData } from "../lib/portfolio-templates";

register("../scripts/ts-loader.mjs", import.meta.url);

export async function runPortfolioSecurityTests() {
  const { sanitizePortfolioCss, sanitizePortfolioHtml } = await import("../lib/portfolio/sanitize");
  const {
    generatePortfolioHTML,
    getTrustedPortfolioThemeCss,
    PORTFOLIO_THEMES,
  } = await import("../lib/portfolio-templates");

  // 1. Script injection (direct, nested, style breakout, malformed nested script tags)
  const strictStripPayloads = [
    `<div class="bio"><script>alert(1)</script>Safe bio text</div>`,
    `<noscript><script>alert('xss')</script></noscript><p>Clean</p>`,
  ];
  for (const payload of strictStripPayloads) {
    const out = sanitizePortfolioHtml(payload);
    assert(!/<script\b/i.test(out), `Script tag leaked through sanitizer: ${out}`);
    assert(!out.includes("alert("), `Script payload body leaked through sanitizer: ${out}`);
  }
  const nestedMalformedOut = sanitizePortfolioHtml(`<scr<script>ipt>alert(1)</script><p>Bio</p>`);
  assert(!/<script\b/i.test(nestedMalformedOut), `Nested malformed script tag leaked: ${nestedMalformedOut}`);
  assert(nestedMalformedOut.includes("Bio"), "Safe sibling content preserved after malformed script");

  // 2. Event-handler injection across allowed tags (including malformed & mixed-case)
  const eventPayload = `
    <div class="hero" OnClIcK="alert(1)" onmouseover="evil()">
      <img src="https://example.com/avatar.png" alt="User" onerror="alert(2)" onload="alert(3)" />
      <img src=x onerror=alert(9)// />
      <a href="https://github.com/test" onfocus="alert(4)">GitHub</a>
    </div>
  `;
  const eventClean = sanitizePortfolioHtml(eventPayload);
  assert(!/\bon[a-z]+\s*=/i.test(eventClean), `Event handler survived sanitization: ${eventClean}`);
  assert(eventClean.includes('src="https://example.com/avatar.png"'), "Safe external https image URL preserved");
  assert(eventClean.includes('href="https://github.com/test"'), "Safe link href preserved");

  // 3. javascript:, vbscript:, encoded & control-char URL protocols
  const jsUrlPayload = `
    <div>
      <a id="a1" href="javascript:alert(1)">Bad 1</a>
      <a id="a2" href="  JaVaScRiPt\t:alert(2)">Bad 2</a>
      <a id="a3" href="&#106;&#97;&#118;&#97;&#115;&#99;&#114;&#105;&#112;&#116;&#58;alert(3)">Bad Entity</a>
      <a id="a4" href="java&#x09;script:alert(4)">Bad Split Entity</a>
      <a id="a5" href="javascript%3aalert(5)">Bad Encoded</a>
      <a id="a6" href="vbscript:msgbox(6)">Bad VBS</a>
      <img src="javascript:alert(7)" alt="Bad Img" />
      <a id="ok" href="https://www.vayloai.online">Safe Link</a>
      <a id="mail" href="mailto:founder@vayloai.online">Email</a>
      <a id="hash" href="#projects">Projects</a>
    </div>
  `;
  const jsUrlClean = sanitizePortfolioHtml(jsUrlPayload);
  assert(!/javascript/i.test(jsUrlClean), `javascript URI survived: ${jsUrlClean}`);
  assert(!/vbscript/i.test(jsUrlClean), `vbscript URI survived: ${jsUrlClean}`);
  assert(!jsUrlClean.includes("Bad Img"), "Image with javascript: src should be discarded");
  assert(jsUrlClean.includes('href="https://www.vayloai.online"'), "Valid https link preserved");
  assert(jsUrlClean.includes('href="mailto:founder@vayloai.online"'), "Valid mailto link preserved");
  assert(jsUrlClean.includes('href="#projects"'), "Valid anchor hash link preserved");

  // 4. Malicious SVG tags and dangerous data: URLs (SVG, HTML, JS)
  const svgPayloads = [
    `<svg onload="alert(1)"><circle cx="50" cy="50" r="40" /></svg><p>Visible</p>`,
    `<svg><foreignObject><script>alert(1)</script></foreignObject></svg>`,
    `<img src="data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9YWxlcnQoMSk+PC9zdmc+" alt="Evil SVG" />`,
    `<img src="data:image/svg+xml,<svg onload=alert(1)></svg>" alt="Inline Evil SVG" />`,
    `<img src="data:text/html,<script>alert(1)</script>" alt="HTML Data URL" />`,
  ];
  for (const payload of svgPayloads) {
    const out = sanitizePortfolioHtml(payload);
    assert(!/<svg\b/i.test(out), `SVG tag survived sanitization: ${out}`);
    assert(!/data:image\/svg\+xml|data:text\/html/i.test(out), `Dangerous data URI survived: ${out}`);
    assert(!/foreignObject|alert\(/i.test(out), `SVG payload survived: ${out}`);
  }

  // 5. Iframe, object, and embed injection
  const framePayload = `
    <section>
      <iframe src="https://evil.example/phish" width="100%" height="500"></iframe>
      <object data="https://evil.example/flash.swf"></object>
      <embed src="https://evil.example/payload" />
      <p>Portfolio Summary</p>
    </section>
  `;
  const frameClean = sanitizePortfolioHtml(framePayload);
  assert(!/<iframe\b|<object\b|<embed\b/i.test(frameClean), "Frame/object/embed tag leaked");
  assert(frameClean.includes("Portfolio Summary"), "Normal content preserved alongside stripped tags");

  // 6. User-controlled <style> blocks MUST be completely stripped; inline style CSS allows ONLY strict properties
  const userStylePayload = `
    <style>body { background: url(javascript:alert(1)); } @import 'https://evil.com/x.css';</style>
    <div style="color: #fff; background-color: rgba(15, 23, 42, 0.8); width: expression(alert(1)); background-image: url(https://evil.com/track.png); -moz-binding: url(x);">
      Styled Box
    </div>
  `;
  const styleCleaned = sanitizePortfolioHtml(userStylePayload);
  assert(!/<style\b/i.test(styleCleaned), `User-controlled <style> block MUST be stripped: ${styleCleaned}`);
  assert(!/url\(|expression|@import|-moz-binding|track\.png/i.test(styleCleaned), `Unsafe CSS survived: ${styleCleaned}`);
  assert(/color:\s*#fff/i.test(styleCleaned) && styleCleaned.includes("rgba(15, 23, 42, 0.8)"), "Allowlisted inline CSS preserved");

  const directCss = sanitizePortfolioCss(
    `color: #38bdf8; position: fixed; top: 0; background: expression(alert(1)); font-size: 13px`
  );
  assert(directCss === "color: #38bdf8; font-size: 13px", `Strict CSS allowlist mismatch: ${directCss}`);

  // 7. Malformed HTML resilience
  const malformed = `<div class="card"><p>Hello <b>World<img src="https://cdn.example.com/ok.webp" alt="OK" onerror=alert(1)<script>alert(2)</script></div>`;
  const malformedOut = sanitizePortfolioHtml(malformed);
  assert(!/<script\b/i.test(malformedOut) && !/\bonerror\b/i.test(malformedOut), "Malformed HTML payload leaked");
  assert(malformedOut.includes("Hello") && malformedOut.includes("World"), "Legitimate text recovered cleanly");

  // 8. All 6 portfolio themes: trusted CSS separated + body HTML sanitized with zero <style>/<script>
  const legitimateData: PortfolioData = {
    name: "Aarav Mehta",
    title: "Staff Backend Engineer",
    bio: "Building fault-tolerant distributed APIs and cloud platforms.",
    avatarUrl:
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    resumeUrl: "https://www.vayloai.online/sample-resume.pdf",
    email: "aarav@example.com",
    github: "https://github.com/aarav",
    linkedin: "https://linkedin.com/in/aarav",
    skills: ["TypeScript", "Go", "PostgreSQL", "Kubernetes"],
    projects: [
      {
        title: "Event Mesh",
        description: "Low-latency message backbone.",
        tech: "Go • gRPC",
        link: "https://example.com/mesh",
        metrics: "99.99% uptime",
        imageUrl: "https://cdn.example.com/architecture.png",
      },
    ],
    experience: [
      {
        role: "Senior Engineer",
        company: "CloudScale",
        period: "2023 — Present",
        summary: "Architected multi-region services.",
      },
    ],
    testimonials: [
      {
        author: "Priya Nair",
        role: "CTO",
        company: "CloudScale",
        quote: "Reliable execution under peak traffic.",
      },
    ],
  };

  for (const theme of PORTFOLIO_THEMES) {
    const trustedCss = getTrustedPortfolioThemeCss(theme.id);
    const rawHtml = generatePortfolioHTML(legitimateData, theme.id);
    const sanitizedBody = sanitizePortfolioHtml(rawHtml);

    assert(trustedCss.includes("max-width: 100vw") && trustedCss.length > 200, `Trusted CSS missing for ${theme.id}`);
    assert(!/<style\b|<script\b/i.test(sanitizedBody), `Sanitized user HTML must not contain <style> or <script> for ${theme.id}`);
    assert(sanitizedBody.includes("Aarav Mehta"), `Name lost for ${theme.id}`);
    assert(sanitizedBody.includes("Event Mesh"), `Project title lost for ${theme.id}`);
    assert(sanitizedBody.includes("https://cdn.example.com/architecture.png"), `External https image URL lost for ${theme.id}`);
    assert(sanitizedBody.includes("data:image/png;base64,"), `Safe raster data URI avatar lost for ${theme.id}`);
  }

  return true;
}

if (typeof process !== "undefined" && process.argv[1]?.endsWith("portfolio-security.test.ts")) {
  runPortfolioSecurityTests()
    .then(() => console.log("✓ Portfolio HTML & CSS Security tests passed!"))
    .catch((err) => {
      console.error("✗ Portfolio Security test failed:", err);
      process.exit(1);
    });
}
