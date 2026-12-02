import assert from "assert";
import fs from "fs";
import path from "path";
import { register } from "node:module";

register("../scripts/ts-loader.mjs", import.meta.url);

export async function runAdminMfaSecurityTests() {
  const { evaluateAdminAccess } = await import("../lib/admin/mfa-policy");
  const { verifyAdminWithDependencies } = await import("../lib/admin/auth");

  // 1. Unauthenticated requests -> 401 + redirect_login
  const unauthDecision = evaluateAdminAccess({
    authenticated: false,
    profile: null,
    mfaEnabled: true,
    aal: null,
  });
  assert.strictEqual(unauthDecision.allowed, false);
  assert.strictEqual(unauthDecision.status, 401);
  assert.strictEqual(unauthDecision.reason, "UNAUTHENTICATED");
  assert.strictEqual(unauthDecision.action, "redirect_login");

  const apiUnauth = await verifyAdminWithDependencies({
    isMfaEnabled: () => true,
    getUser: async () => ({ user: null, error: false }),
    getProfileRow: async () => ({ profile: null, error: false }),
    getAssuranceLevel: async () => ({ aal: null, error: false }),
  });
  assert.strictEqual(apiUnauth.admin, null);
  assert.strictEqual(apiUnauth.error?.status, 401);

  // 2. Authenticated normal users (even if email is in ADMIN_EMAILS) -> 403 NOT_ADMIN
  const prevAdminEmails = process.env.ADMIN_EMAILS;
  process.env.ADMIN_EMAILS = "normaluser@vayloai.online";
  try {
    const normalUserDecision = evaluateAdminAccess({
      authenticated: true,
      profile: { id: "u-1", email: "normaluser@vayloai.online", role: "user" },
      mfaEnabled: true,
      aal: { currentLevel: "aal2", nextLevel: "aal2" },
    });
    assert.strictEqual(normalUserDecision.allowed, false);
    assert.strictEqual(normalUserDecision.status, 403);
    assert.strictEqual(normalUserDecision.reason, "NOT_ADMIN");
    assert.strictEqual(normalUserDecision.action, "redirect_dashboard");

    const apiNormal = await verifyAdminWithDependencies({
      isMfaEnabled: () => true,
      getUser: async () => ({ user: { id: "u-1", email: "normaluser@vayloai.online" }, error: false }),
      getProfileRow: async () => ({
        profile: { id: "u-1", email: "normaluser@vayloai.online", role: "user" },
        error: false,
      }),
      getAssuranceLevel: async () => ({
        aal: { currentLevel: "aal2", nextLevel: "aal2" },
        error: false,
      }),
    });
    assert.strictEqual(apiNormal.admin, null);
    assert.strictEqual(apiNormal.error?.status, 403);
  } finally {
    if (prevAdminEmails === undefined) {
      delete process.env.ADMIN_EMAILS;
    } else {
      process.env.ADMIN_EMAILS = prevAdminEmails;
    }
  }

  // 3. Admin without MFA enrollment (aal1 -> aal1) -> DENIED (403 MFA_ENROLLMENT_REQUIRED)
  const unenrolledDecision = evaluateAdminAccess({
    authenticated: true,
    profile: { id: "adm-1", email: "jattshiv32@gmail.com", role: "admin" },
    mfaEnabled: true,
    aal: { currentLevel: "aal1", nextLevel: "aal1" },
  });
  assert.strictEqual(unenrolledDecision.allowed, false);
  assert.strictEqual(unenrolledDecision.status, 403);
  assert.strictEqual(unenrolledDecision.reason, "MFA_ENROLLMENT_REQUIRED");
  assert.strictEqual(unenrolledDecision.action, "redirect_mfa_verify");

  // 4. Admin at AAL1 with enrolled factor (aal1 -> aal2) -> DENIED (403 MFA_REQUIRED)
  const aal1Api = await verifyAdminWithDependencies({
    isMfaEnabled: () => true,
    getUser: async () => ({ user: { id: "adm-1", email: "jattshiv32@gmail.com" }, error: false }),
    getProfileRow: async () => ({
      profile: { id: "adm-1", email: "jattshiv32@gmail.com", role: "admin" },
      error: false,
    }),
    getAssuranceLevel: async () => ({
      aal: { currentLevel: "aal1", nextLevel: "aal2" },
      error: false,
    }),
  });
  assert.strictEqual(aal1Api.admin, null);
  assert.strictEqual(aal1Api.error?.status, 403);
  const aal1Body = await aal1Api.error!.json();
  assert.strictEqual(aal1Body.code, "MFA_REQUIRED");

  // 5. Verified admin at AAL2 -> ALLOWED (200)
  const aal2Api = await verifyAdminWithDependencies({
    isMfaEnabled: () => true,
    getUser: async () => ({ user: { id: "adm-1", email: "jattshiv32@gmail.com" }, error: false }),
    getProfileRow: async () => ({
      profile: { id: "adm-1", email: "jattshiv32@gmail.com", role: "admin", full_name: "Founder" },
      error: false,
    }),
    getAssuranceLevel: async () => ({
      aal: { currentLevel: "aal2", nextLevel: "aal2" },
      error: false,
    }),
  });
  assert.strictEqual(aal2Api.error, null);
  assert.strictEqual(aal2Api.admin?.role, "admin");
  assert.strictEqual(aal2Api.admin?.aal, "aal2");

  // 6. MFA service errors -> FAIL CLOSED (403 MFA_CHECK_FAILED)
  const mfaThrowApi = await verifyAdminWithDependencies({
    isMfaEnabled: () => true,
    getUser: async () => ({ user: { id: "adm-1" }, error: false }),
    getProfileRow: async () => ({
      profile: { id: "adm-1", email: "jattshiv32@gmail.com", role: "admin" },
      error: false,
    }),
    getAssuranceLevel: async () => {
      throw new Error("Supabase MFA outage");
    },
  });
  assert.strictEqual(mfaThrowApi.admin, null);
  assert.strictEqual(mfaThrowApi.error?.status, 403);
  const mfaThrowBody = await mfaThrowApi.error!.json();
  assert.strictEqual(mfaThrowBody.code, "MFA_CHECK_FAILED");

  // 7. Expired sessions (sessionError: true) -> 401 UNAUTHENTICATED
  const expiredSessionApi = await verifyAdminWithDependencies({
    isMfaEnabled: () => true,
    getUser: async () => ({ user: null, error: true }),
    getProfileRow: async () => ({ profile: null, error: false }),
    getAssuranceLevel: async () => ({ aal: { currentLevel: "aal2", nextLevel: "aal2" }, error: false }),
  });
  assert.strictEqual(expiredSessionApi.admin, null);
  assert.strictEqual(expiredSessionApi.error?.status, 401);

  // 8. Admin role revoked mid-session -> 403 NOT_ADMIN even at AAL2
  const revokedApi = await verifyAdminWithDependencies({
    isMfaEnabled: () => true,
    getUser: async () => ({ user: { id: "adm-1", email: "jattshiv32@gmail.com" }, error: false }),
    getProfileRow: async () => ({
      profile: { id: "adm-1", email: "jattshiv32@gmail.com", role: "user" },
      error: false,
    }),
    getAssuranceLevel: async () => ({
      aal: { currentLevel: "aal2", nextLevel: "aal2" },
      error: false,
    }),
  });
  assert.strictEqual(revokedApi.admin, null);
  assert.strictEqual(revokedApi.error?.status, 403);
  const revokedBody = await revokedApi.error!.json();
  assert.strictEqual(revokedBody.code, "NOT_ADMIN");

  // 9. Direct API calls bypassing page navigation -> verify EVERY /api/admin/*/route.ts uses requireAdmin()
  //    AND middleware.ts + AdminBlogLayout use fail-closed evaluateAdminAccess / requireAdmin without ADMIN_EMAILS bypass
  const adminApiFiles: string[] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name === "route.ts") adminApiFiles.push(full);
    }
  };
  walk(path.join(process.cwd(), "app", "api", "admin"));
  assert(adminApiFiles.length >= 17, "Expected all admin API routes to be scanned");
  for (const file of adminApiFiles) {
    const src = fs.readFileSync(file, "utf-8");
    assert(src.includes("requireAdmin("), `Admin API route missing requireAdmin(): ${file}`);
  }

  const middlewareSrc = fs.readFileSync(path.join(process.cwd(), "middleware.ts"), "utf-8");
  assert(
    middlewareSrc.includes("evaluateAdminAccess") && !middlewareSrc.includes("// Continue if MFA endpoint is unavailable"),
    "middleware.ts must use fail-closed evaluateAdminAccess for both UI and API routes"
  );

  const authSrc = fs.readFileSync(path.join(process.cwd(), "lib", "admin", "auth.ts"), "utf-8");
  assert(
    !authSrc.includes("ADMIN_EMAILS"),
    "lib/admin/auth.ts must NOT allow ADMIN_EMAILS to bypass profiles.role"
  );

  const blogLayoutSrc = fs.readFileSync(path.join(process.cwd(), "app", "admin", "blog", "layout.tsx"), "utf-8");
  assert(
    !blogLayoutSrc.includes("ADMIN_EMAILS") && blogLayoutSrc.includes("requireAdmin("),
    "app/admin/blog/layout.tsx must enforce requireAdmin() without ADMIN_EMAILS bypass"
  );

  return true;
}

if (typeof process !== "undefined" && process.argv[1]?.endsWith("admin-mfa-security.test.ts")) {
  runAdminMfaSecurityTests()
    .then(() => console.log("✓ Admin MFA, Role Authority & Fail-Closed Security tests passed (9/9)!"))
    .catch((err) => {
      console.error("✗ Admin MFA Security test failed:", err);
      process.exit(1);
    });
}
