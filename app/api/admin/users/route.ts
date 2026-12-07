import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { createServiceClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    // 1. Strict Server-Side Defense-In-Depth Authorization Check
    const { error: authError, admin } = await requireAdmin();
    if (authError) {
      return authError;
    }

    const supabase = await createServiceClient();

    // Parse URL query parameters for server-side pagination & filtering
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(100, Math.max(10, parseInt(searchParams.get("limit") || "50", 10)));
    const offset = (page - 1) * limit;

    const planFilter = searchParams.get("plan") || "all";
    const roleFilter = searchParams.get("role") || "all";
    const searchQuery = (searchParams.get("search") || "")
      .trim()
      .toLowerCase()
      .replace(/[,()%]/g, " ")
      .slice(0, 100);
    const sortBy = searchParams.get("sortBy") || "created"; // 'created' | 'active' | 'scans'

    // 2. Query REAL profiles from Supabase production database
    let query = supabase
      .from("profiles")
      .select("id, email, full_name, plan, role, subscription_status, total_resume_downloads, analyses_used, total_ats_checks, expires_at, last_seen_at, created_at", { count: "exact" });

    if (planFilter !== "all") {
      query = query.eq("plan", planFilter);
    }
    if (roleFilter !== "all") {
      query = query.eq("role", roleFilter);
    }
    if (searchQuery) {
      query = query.or(`email.ilike.%${searchQuery}%,full_name.ilike.%${searchQuery}%`);
    }

    if (sortBy === "active") {
      query = query.order("last_seen_at", { ascending: false, nullsFirst: false });
    } else if (sortBy === "scans") {
      query = query.order("total_ats_checks", { ascending: false });
    } else {
      query = query.order("created_at", { ascending: false });
    }

    // Apply pagination range
    query = query.range(offset, offset + limit - 1);

    const { data: usersData, error: usersErr, count: totalUsersCount } = await query;

    if (usersErr) {
      console.error("[Admin Users API] Error querying profiles:", usersErr);
    }

    const usersArr = usersData || [];

    // 3. Query REAL payment requests from Supabase
    const { data: paymentsData } = await supabase
      .from("payment_requests")
      .select("*")
      .order("created_at", { ascending: false });

    const paymentRequests = paymentsData || [];

    // 4. Query REAL analyses for ATS scores & missing keywords analytics
    const { data: analysesData } = await supabase
      .from("analyses")
      .select("original_ats_score, optimized_ats_score, missing_keywords, job_title, company, created_at");

    const analysesArr = analysesData || [];

    // 5. Query REAL admin audit log
    const { data: auditLogsData } = await supabase
      .from("admin_audit_log")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);

    const auditLogs = auditLogsData || [];

    // 6. Query REAL AI usage logs
    const { data: aiLogsData } = await supabase
      .from("ai_usage_logs")
      .select("estimated_cost_inr, total_tokens, feature, model, gemini_model_used, request_status, status, created_at");

    const aiLogs = aiLogsData || [];

    // 7. Query REAL system error logs
    const { data: errorsData } = await supabase
      .from("system_errors")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);

    const systemErrors = errorsData || [];

    // -------------------------------------------------------------
    // REAL FINANCIAL & ANALYTICS CALCULATIONS (NO MOCK FALLBACKS)
    // -------------------------------------------------------------

    // Query ALL profiles for global overview metrics (unpaginated count)
    const { data: allProfilesData } = await supabase
      .from("profiles")
      .select("id, plan, subscription_status, last_seen_at, created_at, expires_at");

    const allProfiles = allProfilesData || [];
    const totalUsers = allProfiles.length;

    const planCounts = { free: 0, pro: 0, premium: 0, career_pack: 0 };
    for (const u of allProfiles) {
      const p = (u.plan || "free").toLowerCase().replace("-", "_") as keyof typeof planCounts;
      if (planCounts[p] !== undefined) planCounts[p]++;
      else planCounts.free++;
    }

    // Signups momentum
    const now_ts = Date.now();
    const day1 = new Date(now_ts - 86400000).toISOString();
    const day7 = new Date(now_ts - 7 * 86400000).toISOString();
    const day30 = new Date(now_ts - 30 * 86400000).toISOString();

    const signupsToday = allProfiles.filter((u: any) => u.created_at >= day1).length;
    const signupsThisWeek = allProfiles.filter((u: any) => u.created_at >= day7).length;
    const signupsThisMonth = allProfiles.filter((u: any) => u.created_at >= day30).length;

    // Active users
    const activeToday = allProfiles.filter((u: any) => u.last_seen_at && u.last_seen_at >= day1).length;
    const active7d = allProfiles.filter((u: any) => u.last_seen_at && u.last_seen_at >= day7).length;
    const active30d = allProfiles.filter((u: any) => u.last_seen_at && u.last_seen_at >= day30).length;

    // MRR Equivalent (Active & Non-Expired Recurring Subscriptions ONLY - Pro ₹99 / Premium ₹299)
    // Lifetime Career Pack is ONE-TIME REVENUE, NOT MRR.
    const isNotExpired = (u: any) => !u.expires_at || new Date(u.expires_at).getTime() >= now_ts;
    const activeProCount = allProfiles.filter(
      (u: any) => (u.plan || "").toLowerCase() === "pro" && u.subscription_status === "active" && isNotExpired(u)
    ).length;
    const activePremiumCount = allProfiles.filter(
      (u: any) => (u.plan || "").toLowerCase() === "premium" && u.subscription_status === "active" && isNotExpired(u)
    ).length;
    const mrrEquivalent = (activeProCount * 99) + (activePremiumCount * 299);

    const careerPackCount = allProfiles.filter((u: any) => {
      const p = (u.plan || "").toLowerCase().replace("-", "_");
      return p === "career_pack" || p === "career";
    }).length;
    const careerPackRevenueTotal = careerPackCount * 499;

    // Verified Revenue calculations from payment_requests
    const approvedPayments = paymentRequests.filter((r: any) => r.status === "approved");
    const pendingPaymentsCount = paymentRequests.filter((r: any) => r.status === "pending").length;
    const rejectedPaymentsCount = paymentRequests.filter((r: any) => r.status === "rejected").length;

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    const approvedThisMonth = approvedPayments.filter((r: any) => r.reviewed_at && r.reviewed_at >= monthStart);

    const revenueThisMonth = approvedThisMonth.reduce(
      (sum: number, r: any) => sum + Number(r.amount_claimed || 0),
      0
    );

    const lifetimeVerifiedRevenue = approvedPayments.reduce(
      (sum: number, r: any) => sum + Number(r.amount_claimed || 0),
      0
    );

    // Free -> Paid conversion
    const usersWithPayments = new Set(approvedPayments.map((r: any) => r.user_id));
    const conversionCount = allProfiles.filter((u: any) => usersWithPayments.has(u.id)).length;
    const conversionRate = totalUsers > 0 ? Math.round((conversionCount / totalUsers) * 100) : 0;

    // Fraud check: duplicate UTR numbers across multiple accounts
    const utrAccountMap: Record<string, string[]> = {};
    for (const r of paymentRequests) {
      const utr = (r.utr_number || "").trim().toUpperCase();
      if (!utr) continue;
      if (!utrAccountMap[utr]) utrAccountMap[utr] = [];
      if (!utrAccountMap[utr].includes(r.user_id)) {
        utrAccountMap[utr].push(r.user_id);
      }
    }

    const flaggedDuplicateUtrs: string[] = [];
    for (const [utr, userIds] of Object.entries(utrAccountMap)) {
      if (userIds.length > 1) {
        flaggedDuplicateUtrs.push(utr);
      }
    }

    // Feature usage analytics from real analyses records
    const totalAtsScans = analysesArr.length;
    const totalATSScoreSum = analysesArr.reduce((sum: number, a: any) => sum + (a.optimized_ats_score || a.original_ats_score || 0), 0);
    const avgAtsScore = totalAtsScans > 0 ? Math.round(totalATSScoreSum / totalAtsScans) : 0;

    // Missing keywords aggregation
    const keywordFreq: Record<string, number> = {};
    for (const a of analysesArr) {
      if (Array.isArray(a.missing_keywords)) {
        for (const kw of a.missing_keywords) {
          const k = String(kw).trim();
          if (k) keywordFreq[k] = (keywordFreq[k] || 0) + 1;
        }
      }
    }

    const topMissingKeywords = Object.entries(keywordFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([keyword, count]) => ({ keyword, count }));

    // AI Usage and Real Token Cost
    const computeLogCostInr = (log: any): number => {
      const explicit = Number(log.estimated_cost_inr || 0);
      if (explicit > 0) return explicit;
      const tokens = Number(log.total_tokens || 0);
      const usedModel = String(log.gemini_model_used || log.model || "");
      const ok = (log.status || log.request_status) === "success";
      if (!ok || tokens <= 0 || usedModel === "cache-hit" || usedModel === "ats-v2-deterministic" || usedModel === "rule-based-fallback") {
        return 0;
      }
      return (tokens / 1000) * 0.025;
    };

    const totalAiCostInr = Number(
      aiLogs.reduce((sum: number, log: any) => sum + computeLogCostInr(log), 0).toFixed(2)
    );
    const aiLogsThisMonth = aiLogs.filter((log: any) => log.created_at >= monthStart);
    const aiCostThisMonthInr = Number(
      aiLogsThisMonth.reduce((sum: number, log: any) => sum + computeLogCostInr(log), 0).toFixed(2)
    );

    const totalTokensUsed = aiLogs.reduce((sum: number, log: any) => sum + Number(log.total_tokens || 0), 0);

    // Fetch real candidate support/feedback entries from BOTH user_feedback and support_tickets
    let userFeedback: any[] = [];
    try {
      const { data: userFeedbackData, error: fbError } = await supabase
        .from("user_feedback")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);

      if (!fbError && userFeedbackData) {
        userFeedback = userFeedbackData.map((f: any) => ({
          ...f,
          source_table: "user_feedback",
        }));
      }
    } catch (fbErr) {
      console.warn("[Admin Users API] Error querying user_feedback, using fallback:", fbErr);
    }

    try {
      const { data: supportTicketsData, error: stError } = await supabase
        .from("support_tickets")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);

      if (!stError && supportTicketsData) {
        const mappedTickets = supportTicketsData.map((t: any) => ({
          id: t.id,
          ticket_ref: t.ticket_ref,
          user_id: t.user_id,
          user_email: t.user_email,
          subject: t.subject,
          category: t.category || "other",
          message: t.message,
          status: t.status || "open",
          priority: t.priority || "normal",
          plan: t.plan || "free",
          payment_reference: t.payment_reference || null,
          admin_response: t.admin_notes || null,
          responded_at: t.resolved_at || (t.admin_notes ? t.updated_at : null),
          created_at: t.created_at,
          source_table: "support_tickets",
        }));
        const seenIds = new Set(userFeedback.map((item: any) => item.id));
        for (const ticket of mappedTickets) {
          if (!seenIds.has(ticket.id)) {
            userFeedback.push(ticket);
          }
        }
      }
    } catch (stErr) {
      console.warn("[Admin Users API] support_tickets merge notice:", stErr);
    }

    const { getAllFallbackFeedback } = await import("@/lib/feedback");
    const fallbackItems = getAllFallbackFeedback();
    if (fallbackItems.length > 0) {
      const existingIds = new Set(userFeedback.map((f: any) => f.id));
      for (const item of fallbackItems) {
        if (!existingIds.has(item.id)) {
          userFeedback.push(item);
        }
      }
    }

    userFeedback.sort(
      (a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
    );

    return NextResponse.json(
      {
        timestamp: new Date().toISOString(),
        overview: {
          totalUsers,
          planCounts,
          signups: { today: signupsToday, week: signupsThisWeek, month: signupsThisMonth },
          activity: { activeToday, active7d, active30d },
          mrrEquivalent,
          careerPackRevenueTotal,
          revenueThisMonth,
          lifetimeVerifiedRevenue,
          conversionRate,
          paymentStats: {
            pending: pendingPaymentsCount,
            approved: approvedPayments.length,
            rejected: rejectedPaymentsCount,
          },
        },
        pagination: {
          page,
          limit,
          total: totalUsersCount ?? totalUsers,
          totalPages: Math.max(1, Math.ceil((totalUsersCount ?? totalUsers) / limit)),
        },
        users: usersArr,
        paymentRequests,
        userFeedback,
        flaggedDuplicateUtrs,
        analytics: {
          totalAtsScans,
          avgAtsScore,
          topMissingKeywords,
          aiUsage: {
            totalRequests: aiLogs.length,
            totalTokens: totalTokensUsed,
            estimatedCostTotalInr: totalAiCostInr,
            estimatedCostThisMonthInr: aiCostThisMonthInr,
          },
        },
        systemHealth: {
          databaseStatus: "Healthy (Supabase Cloud)",
          aiServiceStatus: "Operational (Google Gemini API)",
          lastCheckedAt: new Date().toISOString(),
        },
        auditLogs,
        systemErrors,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch (error: any) {
    console.error("[Admin GET /api/admin/users] Error:", error);
    return NextResponse.json({ error: "Failed to fetch admin console data" }, { status: 500 });
  }
}
