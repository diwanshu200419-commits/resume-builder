import "server-only";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { evaluateAdminAccess, type AdminAccessInput } from "@/lib/admin/mfa-policy";

export interface AdminAuthContext {
  userId: string;
  email: string;
  fullName: string | null;
  role: "admin";
  aal: "aal2" | "mfa-disabled";
}

export type RequireAdminResult =
  | { error: null; admin: AdminAuthContext }
  | { error: NextResponse; admin: null };

export interface AdminAuthDependencies {
  getUser: () => Promise<{ user: { id: string; email?: string | null } | null; error: boolean }>;
  getProfileRow: (
    userId: string
  ) => Promise<{
    profile: AdminAccessInput["profile"];
    error: boolean;
  }>;
  getAssuranceLevel: () => Promise<{
    aal: AdminAccessInput["aal"];
    error: boolean;
  }>;
  isMfaEnabled: () => boolean;
}

/**
 * Pure dependency-injected admin verifier for deterministic testing and server-side use.
 */
export async function verifyAdminWithDependencies(
  deps: AdminAuthDependencies
): Promise<RequireAdminResult> {
  try {
    const userRes = await deps.getUser();
    if (userRes.error || !userRes.user?.id) {
      const denied = evaluateAdminAccess({
        authenticated: false,
        sessionError: userRes.error,
        profile: null,
        mfaEnabled: deps.isMfaEnabled(),
        aal: null,
      });
      return {
        error: NextResponse.json(
          { error: denied.allowed ? "Unauthorized" : denied.message, code: denied.reason },
          { status: denied.status }
        ),
        admin: null,
      };
    }

    const profileRes = await deps.getProfileRow(userRes.user.id);
    const mfaEnabled = deps.isMfaEnabled();

    let aal: AdminAccessInput["aal"] = null;
    let aalError = false;
    if (mfaEnabled && !profileRes.error && profileRes.profile?.role?.toLowerCase() === "admin") {
      try {
        const aalRes = await deps.getAssuranceLevel();
        aal = aalRes.aal;
        aalError = aalRes.error;
      } catch {
        aalError = true;
      }
    }

    const decision = evaluateAdminAccess({
      authenticated: true,
      sessionError: false,
      profile: profileRes.profile,
      profileError: profileRes.error,
      mfaEnabled,
      aal,
      aalError,
    });

    if (!decision.allowed) {
      return {
        error: NextResponse.json(
          { error: decision.message, code: decision.reason },
          { status: decision.status }
        ),
        admin: null,
      };
    }

    return {
      error: null,
      admin: {
        userId: decision.adminId,
        email: decision.email,
        fullName: decision.fullName,
        role: "admin",
        aal: mfaEnabled ? "aal2" : "mfa-disabled",
      },
    };
  } catch (err) {
    console.error("[requireAdmin] Error verifying admin privileges:", err);
    return {
      error: NextResponse.json(
        { error: "Internal Server Error during admin auth check", code: "MFA_CHECK_FAILED" },
        { status: 500 }
      ),
      admin: null,
    };
  }
}

/**
 * Server-side strict authorization boundary for all admin API routes and server actions.
 * Enforces:
 * 1. Valid authenticated Supabase session (fail closed on expiry/errors)
 * 2. Database `profiles.role === 'admin'` (no email allowlist bypass)
 * 3. Verified AAL2 TOTP MFA assurance level when `ENABLE_ADMIN_MFA !== 'false'` (fail closed)
 */
export async function requireAdmin(): Promise<RequireAdminResult> {
  return verifyAdminWithDependencies({
    isMfaEnabled: () => process.env.ENABLE_ADMIN_MFA !== "false",
    getUser: async () => {
      try {
        const supabase = await createClient();
        const { data, error } = await supabase.auth.getUser();
        return { user: data?.user ?? null, error: Boolean(error) };
      } catch {
        return { user: null, error: true };
      }
    },
    getProfileRow: async (userId: string) => {
      try {
        const supabase = await createClient();
        const { data, error } = await supabase
          .from("profiles")
          .select("id, email, full_name, role")
          .eq("id", userId)
          .maybeSingle();

        if (error) {
          console.error("[requireAdmin] Failed loading profile:", error.message);
          return { profile: null, error: true };
        }
        return { profile: data ?? null, error: false };
      } catch {
        return { profile: null, error: true };
      }
    },
    getAssuranceLevel: async () => {
      try {
        const supabase = await createClient();
        const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
        if (error || !data) {
          return { aal: null, error: true };
        }
        return {
          aal: {
            currentLevel: data.currentLevel,
            nextLevel: data.nextLevel,
          },
          error: false,
        };
      } catch {
        return { aal: null, error: true };
      }
    },
  });
}
