// app/api/portfolio/deploy/route.ts
//
// VayloAI — Portfolio Subdomain & Custom Domain Deploy Route
// Tier-Gated: Premium+ required for live subdomain deployment (Free/Pro get 403 Preview Only)
// Custom Domains: Career Pack users can connect custom CNAME domains

import { NextRequest, NextResponse } from "next/server";
import { getProfile } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { canDeployPortfolio, canUseCustomDomain } from "@/lib/plans";
import { z } from "zod";

const DeploySchema = z.object({
  htmlCode: z.string().optional(),
  subdomain: z.string().optional(),
  customDomain: z.string().optional(),
  liveUrl: z.string().optional(),
});

export async function GET() {
  try {
    const profile = await getProfile();
    if (!profile) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const emailPrefix = (profile.email || profile.id).split("@")[0];
    const subdomainSlug = emailPrefix.toLowerCase().replace(/[^a-z0-9]/g, "-").replace(/-+/g, "-");

    return NextResponse.json({
      success: true,
      subdomain: subdomainSlug,
      savedLiveUrl: profile.website || null,
    });
  } catch (error: any) {
    console.error("[/api/portfolio/deploy] GET error:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch deployment state" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const profile = await getProfile();
    if (!profile) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!canDeployPortfolio(profile)) {
      return NextResponse.json(
        {
          error: "Live portfolio deployment requires a Premium or Career Pack plan.",
          requiredPlan: "premium",
        },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const parse = DeploySchema.safeParse(body);
    if (!parse.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const { customDomain, liveUrl } = parse.data;

    if (customDomain && customDomain.trim() && !canUseCustomDomain(profile)) {
      return NextResponse.json(
        {
          error: "Custom domain connection requires the Career Pack plan.",
          requiredPlan: "career_pack",
        },
        { status: 403 }
      );
    }

    // Derived unique subdomain slug from email or name
    const emailPrefix = (profile.email || profile.id).split("@")[0];
    const subdomainSlug = (parse.data.subdomain || emailPrefix)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "-")
      .replace(/-+/g, "-");

    const targetUrl = liveUrl || customDomain || "";
    let cleanUrl: string | null = null;

    if (targetUrl.trim()) {
      const candidate = targetUrl.trim();
      const normalized = /^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`;
      try {
        const parsedUrl = new URL(normalized);
        if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
          return NextResponse.json({ error: "Only http:// and https:// URLs are allowed" }, { status: 400 });
        }
        cleanUrl = parsedUrl.toString();
      } catch {
        return NextResponse.json({ error: "Please enter a valid portfolio URL" }, { status: 400 });
      }

      // Persist to user profile website field
      try {
        const serviceClient = await createServiceClient();
        await serviceClient
          .from("profiles")
          .update({
            website: cleanUrl,
          })
          .eq("id", profile.id);
      } catch (dbErr) {
        console.warn("[/api/portfolio/deploy] Profile DB update notice:", dbErr);
      }
    }

    return NextResponse.json({
      success: true,
      subdomain: subdomainSlug,
      savedLiveUrl: cleanUrl,
      deployMethod: "netlify_drop_or_self_host",
      instructions: "Your live portfolio URL has been saved and linked to your profile!",
    });
  } catch (error: any) {
    console.error("[/api/portfolio/deploy] POST error:", error);
    return NextResponse.json({ error: error.message || "Failed to process deployment request" }, { status: 500 });
  }
}
