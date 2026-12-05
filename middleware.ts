import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { evaluateAdminAccess } from "@/lib/admin/mfa-policy";

const PROTECTED_ROUTES = [
  "/dashboard",
  "/profile",
  "/analyze",
  "/results",
  "/branding-studio",
  "/interview-prep",
  "/portfolio",
  "/account",
  "/builder",
  "/job-match",
  "/hiring-probability",
  "/recruiter-simulation",
  "/applications",
  "/networking",
  "/github-sync",
  "/roadmap",
  "/roast",
  "/salary-calculator",
  "/translate",
  "/linkedin",
  "/cover-letter",
  "/career-coach",
  "/settings",
  "/checkout",
  "/notifications",
  "/support",
];

const ADMIN_ROUTE = "/admin";

const AUTH_ROUTES = ["/login", "/signup"];

function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTES.some((route) => pathname.startsWith(route));
}

function isAdminRoute(pathname: string): boolean {
  return pathname === ADMIN_ROUTE || pathname.startsWith(`${ADMIN_ROUTE}/`);
}

function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTES.includes(pathname);
}

function getSafeRedirectPath(rawNext: string | null): string {
  if (!rawNext) return "/dashboard";
  try {
    const decoded = decodeURIComponent(rawNext);
    if (
      decoded.startsWith("/") &&
      !decoded.startsWith("//") &&
      !decoded.startsWith("/http")
    ) {
      return decoded;
    }
  } catch {
    // ignore decode errors
  }
  return "/dashboard";
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return response;
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll().map((c) => ({
          name: c.name,
          value: c.value,
        }));
      },
      setAll(cs: { name: string; value: string; options?: any }[]) {
        cs.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options as any);
        });
      },
    },
  });

  const { data, error } = await supabase.auth.getUser();
  const user = data?.user ?? null;

  if (isAuthRoute(pathname)) {
    if (user) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/dashboard";
      redirectUrl.search = "";
      return NextResponse.redirect(redirectUrl);
    }
    return response;
  }

  const isAdm = isAdminRoute(pathname);
  const isAdmApi = pathname === "/api/admin" || pathname.startsWith("/api/admin/");

  // 1. Edge Layer: Protect Admin API Routes (Session + DB Role + Verified AAL2 MFA)
  if (isAdmApi) {
    if (error || !user) {
      return NextResponse.json(
        { error: "Unauthorized: Authentication required", code: "UNAUTHENTICATED" },
        { status: 401 }
      );
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, role, email, full_name")
      .eq("id", user.id)
      .maybeSingle();

    const mfaEnabled = process.env.ENABLE_ADMIN_MFA !== "false";
    let aal: { currentLevel?: string | null; nextLevel?: string | null } | null = null;
    let aalError = false;

    if (mfaEnabled && !profileError && profile?.role?.toLowerCase() === "admin") {
      try {
        const { data: aalData, error: mfaErr } =
          await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
        if (mfaErr || !aalData) {
          aalError = true;
        } else {
          aal = { currentLevel: aalData.currentLevel, nextLevel: aalData.nextLevel };
        }
      } catch {
        aalError = true;
      }
    }

    const decision = evaluateAdminAccess({
      authenticated: true,
      sessionError: false,
      profile,
      profileError: Boolean(profileError),
      mfaEnabled,
      aal,
      aalError,
    });

    if (!decision.allowed) {
      return NextResponse.json(
        { error: decision.message, code: decision.reason },
        { status: decision.status }
      );
    }

    return response;
  }

  // 2. Edge Layer: Protect Admin UI Console (Session + DB Role + Fail-Closed AAL2 MFA)
  if (isAdm) {
    if (error || !user) {
      // Cloaked redirect: Never reveal ?next=/admin in URL query parameters
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/login";
      redirectUrl.search = "";
      return NextResponse.redirect(redirectUrl);
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, role, email, full_name")
      .eq("id", user.id)
      .maybeSingle();

    const mfaEnabled = process.env.ENABLE_ADMIN_MFA !== "false";
    const isMfaPath =
      pathname === "/admin/mfa-verify" || pathname.startsWith("/admin/mfa-verify/");

    let aal: { currentLevel?: string | null; nextLevel?: string | null } | null = null;
    let aalError = false;

    if (mfaEnabled && !profileError && profile?.role?.toLowerCase() === "admin") {
      try {
        const { data: aalData, error: mfaErr } =
          await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
        if (mfaErr || !aalData) {
          aalError = true;
        } else {
          aal = { currentLevel: aalData.currentLevel, nextLevel: aalData.nextLevel };
        }
      } catch {
        aalError = true;
      }
    }

    const decision = evaluateAdminAccess({
      authenticated: true,
      sessionError: false,
      profile,
      profileError: Boolean(profileError),
      mfaEnabled,
      aal,
      aalError,
    });

    if (!decision.allowed) {
      // Non-admin or profile error -> exit admin area cleanly
      if (decision.action === "redirect_dashboard") {
        const redirectUrl = request.nextUrl.clone();
        redirectUrl.pathname = "/dashboard";
        redirectUrl.search = "";
        return NextResponse.redirect(redirectUrl);
      }

      if (decision.action === "redirect_login") {
        const redirectUrl = request.nextUrl.clone();
        redirectUrl.pathname = "/login";
        redirectUrl.search = "";
        return NextResponse.redirect(redirectUrl);
      }

      // Admin at AAL1, unenrolled, or MFA check failed:
      // Allow /admin/mfa-verify to render (prevent redirect loop); redirect all other /admin/* paths there.
      if (decision.action === "redirect_mfa_verify" && !isMfaPath) {
        const redirectUrl = request.nextUrl.clone();
        redirectUrl.pathname = "/admin/mfa-verify";
        redirectUrl.search = "";
        return NextResponse.redirect(redirectUrl);
      }

      return response;
    }

    // Already AAL2 verified: skip MFA prompt if landing back on /admin/mfa-verify
    if (isMfaPath) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/admin";
      redirectUrl.search = "";
      return NextResponse.redirect(redirectUrl);
    }

    return response;
  }

  const needsProtection = isProtectedRoute(pathname);

  if (needsProtection) {
    if (!user) {
      const fullPath = pathname + request.nextUrl.search;
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/login";
      redirectUrl.search = "";
      redirectUrl.searchParams.set("next", encodeURIComponent(fullPath));
      return NextResponse.redirect(redirectUrl);
    }

    try {
      await supabase
        .from("profiles")
        .update({ last_seen_at: new Date().toISOString() })
        .eq("id", user.id);
    } catch {
      // ignore
    }

    return response;
  }

  if (user) {
    try {
      await supabase
        .from("profiles")
        .update({ last_seen_at: new Date().toISOString() })
        .eq("id", user.id);
    } catch {
      // ignore
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/login",
    "/signup",
    "/admin/:path*",
    "/api/admin/:path*",
    "/dashboard/:path*",
    "/profile/:path*",
    "/analyze/:path*",
    "/results/:path*",
    "/branding-studio/:path*",
    "/interview-prep/:path*",
    "/portfolio/:path*",
    "/account/:path*",
    "/builder/:path*",
    "/job-match/:path*",
    "/hiring-probability/:path*",
    "/recruiter-simulation/:path*",
    "/applications/:path*",
    "/networking/:path*",
    "/github-sync/:path*",
    "/roadmap/:path*",
    "/roast/:path*",
    "/salary-calculator/:path*",
    "/translate/:path*",
    "/linkedin/:path*",
    "/cover-letter/:path*",
    "/career-coach/:path*",
    "/settings/:path*",
    "/checkout/:path*",
    "/notifications/:path*",
    "/support/:path*",
  ],
};
