import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Editorial Blog CMS | VayloAI Admin",
  robots: { index: false, follow: false },
};

export default async function AdminBlogLayout({ children }: { children: React.ReactNode }) {
  const { error, admin } = await requireAdmin();

  if (error || !admin) {
    if (error?.status === 401) {
      redirect("/login");
    }

    const body = error ? await error.clone().json().catch(() => null) : null;
    if (
      body?.code === "MFA_REQUIRED" ||
      body?.code === "MFA_ENROLLMENT_REQUIRED" ||
      body?.code === "MFA_CHECK_FAILED"
    ) {
      redirect("/admin/mfa-verify");
    }

    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-background text-text-primary py-8 px-4 sm:px-6 lg:px-8">
      {children}
    </div>
  );
}
