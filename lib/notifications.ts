import { createServiceClient } from "@/lib/supabase/server";

export type NotificationType =
  | "general"
  | "admin_broadcast"
  | "system"
  | "scan_complete"
  | "payment_approved"
  | "payment_rejected"
  | "payment_pending"
  | "feedback_replied"
  | "ticket_created"
  | "ticket_reply"
  | "ticket_updated"
  | "ticket_resolved"
  | "plan_expiring"
  | "admin_announcement";

export interface CreateNotificationParams {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  link?: string;
}

/**
 * Creates a server-side notification record for a user.
 * Uses service role to bypass client restrictions and dispatch live Supabase Realtime event.
 */
export async function createNotification(params: CreateNotificationParams) {
  try {
    const supabase = await createServiceClient();
    const { data, error } = await supabase
      .from("notifications")
      .insert({
        user_id: params.userId,
        type: params.type,
        title: params.title,
        body: params.body,
        link: params.link || null,
        read: false,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error("[Notifications] Failed to create notification:", error.message);
      return null;
    }
    return data;
  } catch (err) {
    console.error("[Notifications] Exception creating notification:", err);
    return null;
  }
}

const FALLBACK_ADMIN_IDS = [
  "cca59e48-cfba-44ca-9033-3d57bce2220c",
  "811b0310-f9bc-4cf2-83af-a61c901f3e25",
];

/**
 * Notifies all admin accounts dynamically (falling back to primary founder IDs).
 */
export async function notifyAdmins(params: Omit<CreateNotificationParams, "userId">) {
  try {
    const supabase = await createServiceClient();
    const { data: admins } = await supabase
      .from("profiles")
      .select("id")
      .ilike("role", "admin");

    const adminIds = Array.from(
      new Set([
        ...(admins || []).map((a) => a.id).filter(Boolean),
        ...FALLBACK_ADMIN_IDS,
      ])
    );

    if (adminIds.length === 0) return { count: 0 };

    const rows = adminIds.map((adminId) => ({
      user_id: adminId,
      type: params.type,
      title: params.title,
      body: params.body,
      link: params.link || "/admin?tab=feedback",
      read: false,
      created_at: new Date().toISOString(),
    }));

    const { error } = await supabase.from("notifications").insert(rows);
    if (error) {
      console.error("[Notifications] notifyAdmins insert error:", error.message);
      return { count: 0 };
    }
    return { count: rows.length };
  } catch (err) {
    console.error("[Notifications] notifyAdmins exception:", err);
    return { count: 0 };
  }
}

/**
 * Broadcasts an announcement notification to all candidates or a target plan tier.
 */
export async function broadcastAdminAnnouncement(params: {
  title: string;
  body: string;
  link?: string;
  targetPlan?: string;
}) {
  try {
    const supabase = await createServiceClient();

    let query = supabase.from("profiles").select("id, email");
    if (params.targetPlan && params.targetPlan !== "all") {
      query = query.eq("plan", params.targetPlan);
    }

    const { data: users, error: fetchErr } = await query;
    if (fetchErr || !users || users.length === 0) {
      return { count: 0 };
    }

    const rows = users.map((u) => ({
      user_id: u.id,
      type: "admin_broadcast" as NotificationType,
      title: params.title,
      body: params.body,
      link: params.link || "/dashboard",
      read: false,
      created_at: new Date().toISOString(),
    }));

    const { error: insertErr } = await supabase.from("notifications").insert(rows);
    if (insertErr) {
      console.error("[Notifications] Broadcast insert error:", insertErr.message);
      return { count: 0, error: insertErr.message };
    }

    return { count: rows.length };
  } catch (err: any) {
    console.error("[Notifications] Broadcast exception:", err);
    return { count: 0, error: err.message };
  }
}
