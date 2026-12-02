export type AdminDenyReason =
  | "UNAUTHENTICATED"
  | "PROFILE_CHECK_FAILED"
  | "NOT_ADMIN"
  | "MFA_ENROLLMENT_REQUIRED"
  | "MFA_REQUIRED"
  | "MFA_CHECK_FAILED";

export type AdminRedirectAction =
  | "allow"
  | "redirect_login"
  | "redirect_dashboard"
  | "redirect_mfa_verify";

export interface AdminAccessInput {
  authenticated: boolean;
  sessionError?: boolean;
  profile: {
    id: string;
    role?: string | null;
    email?: string | null;
    full_name?: string | null;
  } | null;
  profileError?: boolean;
  mfaEnabled: boolean;
  aal: {
    currentLevel?: string | null;
    nextLevel?: string | null;
  } | null;
  aalError?: boolean;
}

export type AdminAccessDecision =
  | {
      allowed: true;
      status: 200;
      reason: "AUTHORIZED_AAL2" | "AUTHORIZED_MFA_DISABLED";
      action: "allow";
      adminId: string;
      email: string;
      fullName: string | null;
      role: "admin";
    }
  | {
      allowed: false;
      status: 401 | 403 | 500;
      reason: AdminDenyReason;
      action: Exclude<AdminRedirectAction, "allow">;
      message: string;
    };

/**
 * Authoritative pure policy evaluator shared by Edge middleware, server-side requireAdmin(),
 * admin server layouts, and automated security tests.
 *
 * Security invariants:
 * - Only `profiles.role === "admin"` grants admin access (never an email allowlist).
 * - When MFA is enabled, verified `aal2` is strictly required (unenrolled or `aal1` are denied).
 * - Any session, profile, or MFA lookup error fails CLOSED.
 */
export function evaluateAdminAccess(input: AdminAccessInput): AdminAccessDecision {
  if (input.sessionError || !input.authenticated) {
    return {
      allowed: false,
      status: 401,
      reason: "UNAUTHENTICATED",
      action: "redirect_login",
      message: "Unauthorized: Authentication required",
    };
  }

  if (input.profileError) {
    return {
      allowed: false,
      status: 500,
      reason: "PROFILE_CHECK_FAILED",
      action: "redirect_dashboard",
      message: "Forbidden: Unable to verify admin profile",
    };
  }

  if (!input.profile || !input.profile.id) {
    return {
      allowed: false,
      status: 401,
      reason: "UNAUTHENTICATED",
      action: "redirect_login",
      message: "Unauthorized: Valid profile session required",
    };
  }

  // Authoritative permission: database `profiles.role` only.
  const role = (input.profile.role || "user").trim().toLowerCase();
  if (role !== "admin") {
    return {
      allowed: false,
      status: 403,
      reason: "NOT_ADMIN",
      action: "redirect_dashboard",
      message: "Forbidden: Admin privileges required",
    };
  }

  if (!input.mfaEnabled) {
    return {
      allowed: true,
      status: 200,
      reason: "AUTHORIZED_MFA_DISABLED",
      action: "allow",
      adminId: input.profile.id,
      email: input.profile.email || "admin@vayloai.online",
      fullName: input.profile.full_name ?? null,
      role: "admin",
    };
  }

  // Fail closed on MFA service errors or missing assurance level
  if (input.aalError || !input.aal) {
    return {
      allowed: false,
      status: 403,
      reason: "MFA_CHECK_FAILED",
      action: "redirect_mfa_verify",
      message: "Forbidden: Unable to verify admin MFA assurance level",
    };
  }

  const currentLevel = (input.aal.currentLevel || "").toLowerCase();
  const nextLevel = (input.aal.nextLevel || "").toLowerCase();

  if (currentLevel !== "aal2") {
    if (nextLevel === "aal2") {
      return {
        allowed: false,
        status: 403,
        reason: "MFA_REQUIRED",
        action: "redirect_mfa_verify",
        message: "Forbidden: Two-factor verification (AAL2) required",
      };
    }

    return {
      allowed: false,
      status: 403,
      reason: "MFA_ENROLLMENT_REQUIRED",
      action: "redirect_mfa_verify",
      message: "Forbidden: Admin MFA enrollment required before accessing admin APIs",
    };
  }

  return {
    allowed: true,
    status: 200,
    reason: "AUTHORIZED_AAL2",
    action: "allow",
    adminId: input.profile.id,
    email: input.profile.email || "admin@vayloai.online",
    fullName: input.profile.full_name ?? null,
    role: "admin",
  };
}
