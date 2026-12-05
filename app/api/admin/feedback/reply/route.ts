import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { logAdminAudit } from "@/lib/admin/logger";
import { createNotification } from "@/lib/notifications";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const { error: authError, admin } = await requireAdmin();
    if (authError) return authError;

    const body = await request.json().catch(() => ({}));
    const { feedbackId, adminResponse, newStatus = "resolved" } = body;

    if (!feedbackId || !adminResponse || !adminResponse.trim()) {
      return NextResponse.json(
        { error: "Missing required parameters: feedbackId and adminResponse" },
        { status: 400 }
      );
    }

    const supabase = await createServiceClient();
    const now = new Date().toISOString();

    const { data: updatedFeedback, error: fbUpdateError } = await supabase
      .from("user_feedback")
      .update({
        admin_response: adminResponse.trim(),
        status: newStatus,
        responded_at: now,
      })
      .eq("id", feedbackId)
      .select()
      .maybeSingle();

    if (updatedFeedback) {
      if (updatedFeedback.user_id) {
        await createNotification({
          userId: updatedFeedback.user_id,
          type: "feedback_replied",
          title: "Support Reply Received! 💬",
          body: `Our support team has responded to your feedback: "${adminResponse.trim().slice(0, 100)}..."`,
          link: "/support",
        });
      }

      await logAdminAudit({
        adminUserId: admin.userId,
        adminEmail: admin.email,
        action: "FEEDBACK_REPLIED",
        targetUserId: updatedFeedback.user_id,
        targetEmail: updatedFeedback.user_email,
        previousState: { status: "open" },
        newState: { status: newStatus, admin_response: adminResponse },
        reason: "Admin replied to user complaint/feedback",
        metadata: { feedbackId },
      });

      return NextResponse.json({
        success: true,
        message: "Feedback response saved and candidate updated.",
        feedback: updatedFeedback,
      });
    }

    // Fallback: check support_tickets table when replying from unified Admin Inbox
    const { data: ticket } = await supabase
      .from("support_tickets")
      .select("*")
      .eq("id", feedbackId)
      .maybeSingle();

    if (!ticket) {
      return NextResponse.json(
        { error: fbUpdateError?.message || "Complaint / Ticket not found" },
        { status: 404 }
      );
    }

    const { data: updatedTicket, error: ticketErr } = await supabase
      .from("support_tickets")
      .update({
        admin_notes: adminResponse.trim(),
        status: newStatus,
        updated_at: now,
        ...(newStatus === "resolved" || newStatus === "closed" ? { resolved_at: now } : {}),
      })
      .eq("id", ticket.id)
      .select()
      .single();

    if (ticketErr) {
      return NextResponse.json({ error: ticketErr.message }, { status: 500 });
    }

    try {
      await supabase.from("support_messages").insert({
        ticket_id: ticket.id,
        sender_user_id: admin.userId,
        sender_type: "admin",
        sender_name: "VayloAI Founder Support",
        message: adminResponse.trim(),
        created_at: now,
      });
    } catch {}

    if (ticket.user_id) {
      await createNotification({
        userId: ticket.user_id,
        type: "ticket_reply",
        title: `Support Reply (${ticket.ticket_ref || "Ticket"}) 💬`,
        body: `Our team responded: "${adminResponse.trim().slice(0, 100)}..."`,
        link: `/support?ticket=${ticket.id}`,
      });
    }

    await logAdminAudit({
      adminUserId: admin.userId,
      adminEmail: admin.email,
      action: "SUPPORT_TICKET_UPDATED",
      targetUserId: ticket.user_id,
      targetEmail: ticket.user_email,
      previousState: { status: ticket.status },
      newState: { status: newStatus, admin_notes: adminResponse.trim() },
      reason: "Admin replied to user support ticket",
      metadata: { ticketId: ticket.id, ticketRef: ticket.ticket_ref },
    });

    return NextResponse.json({
      success: true,
      message: "Ticket response saved and candidate notified.",
      feedback: updatedTicket,
    });
  } catch (error: any) {
    console.error("[Admin Reply Exception]:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
