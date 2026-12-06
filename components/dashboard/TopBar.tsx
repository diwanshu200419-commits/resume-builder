"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  UserCircle2,
  CreditCard,
  Settings,
  LogOut,
  ShieldAlert,
  HelpCircle,
  ChevronDown,
  Globe,
  MessageSquare,
} from "lucide-react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import type { Profile } from "@/types";
import { PlanBadge } from "@/components/shared/PlanBadge";
import { NotificationCenter } from "@/components/shared/NotificationCenter";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { createClient } from "@/lib/supabase/client";
import { useState } from "react";
import { FeedbackModal } from "@/components/shared/FeedbackModal";

interface TopBarProps {
  profile: Profile;
  pageTitle?: string;
}

export function TopBar({ profile, pageTitle }: TopBarProps) {
  const router = useRouter();
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const displayName = profile.full_name || profile.email || "User";

  const handleSignOut = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch {
    }
    router.replace("/login");
    router.refresh();
  };

  return (
    <>
      <header
        className="sticky top-0 z-30 w-full h-14 bg-surface/80 backdrop-blur border-b border-border flex items-center justify-between px-4 sm:px-6 lg:px-8"
      >
      <div className="flex items-center min-w-0 flex-1 pl-12 lg:pl-0 gap-2">
        {pageTitle ? (
          <h1 className="text-base sm:text-lg font-bold text-text-primary truncate leading-tight">
            {pageTitle}
          </h1>
        ) : (
          <span className="hidden lg:block text-sm font-medium text-text-muted select-none">Dashboard</span>
        )}
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <Link
          href="/"
          className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-text-primary px-2.5 py-1.5 rounded-lg border border-border/70 hover:bg-surface-elevated transition-colors"
          title="Back to Main Website"
        >
          <Globe className="w-3.5 h-3.5 text-accent" />
          <span>Main Site</span>
        </Link>

        <NotificationCenter />

        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button
              type="button"
              className="flex items-center gap-2 sm:gap-3 rounded-xl border border-transparent hover:border-border hover:bg-surface-elevated px-2 py-1.5 transition-all focus:outline-none focus:ring-2 focus:ring-accent/40"
            >
              <UserAvatar
                avatarUrl={profile.avatar_url}
                fullName={displayName}
                size="sm"
              />

              <div className="hidden md:flex flex-col items-start leading-tight max-w-[170px]">
                <span className="font-semibold text-sm text-text-primary truncate max-w-full">
                  {displayName}
                </span>
                <div className="mt-0.5">
                  <PlanBadge plan={profile.plan} />
                </div>
              </div>

              <ChevronDown className="w-4 h-4 text-text-muted shrink-0" />
            </button>
          </DropdownMenu.Trigger>

          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              sideOffset={8}
              className="bg-surface border border-border rounded-xl shadow-2xl p-2 z-50 w-56 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
            >
              <DropdownMenu.Label className="px-3 py-2 text-xs font-semibold text-text-muted uppercase tracking-wider">
                Account
              </DropdownMenu.Label>

              <DropdownMenu.Item asChild>
                <Link
                  href="/profile"
                  className="rounded-lg px-3 py-2 hover:bg-surface-elevated cursor-pointer flex items-center gap-2 text-sm text-text-primary outline-none data-[highlighted]:bg-surface-elevated"
                >
                  <UserCircle2 className="w-4 h-4 text-text-secondary" />
                  My Profile
                </Link>
              </DropdownMenu.Item>

              <DropdownMenu.Item asChild>
                <Link
                  href="/account/usage"
                  className="rounded-lg px-3 py-2 hover:bg-surface-elevated cursor-pointer flex items-center gap-2 text-sm text-text-primary outline-none data-[highlighted]:bg-surface-elevated"
                >
                  <CreditCard className="w-4 h-4 text-text-secondary" />
                  Plan &amp; Usage
                </Link>
              </DropdownMenu.Item>

              <DropdownMenu.Item asChild>
                <Link
                  href="/settings"
                  className="rounded-lg px-3 py-2 hover:bg-surface-elevated cursor-pointer flex items-center gap-2 text-sm text-text-primary outline-none data-[highlighted]:bg-surface-elevated"
                >
                  <Settings className="w-4 h-4 text-text-secondary" />
                  Settings
                </Link>
              </DropdownMenu.Item>

              <DropdownMenu.Item asChild>
                <button
                  type="button"
                  onClick={() => setFeedbackOpen(true)}
                  className="w-full rounded-lg px-3 py-2 hover:bg-surface-elevated cursor-pointer flex items-center gap-2 text-sm text-text-primary outline-none data-[highlighted]:bg-surface-elevated text-left"
                >
                  <MessageSquare className="w-4 h-4 text-accent" />
                  Feedback &amp; Support
                </button>
              </DropdownMenu.Item>

              <DropdownMenu.Item asChild>
                <Link
                  href="/"
                  className="rounded-lg px-3 py-2 hover:bg-surface-elevated cursor-pointer flex items-center gap-2 text-sm text-text-primary outline-none data-[highlighted]:bg-surface-elevated"
                >
                  <Globe className="w-4 h-4 text-accent" />
                  Main Website
                </Link>
              </DropdownMenu.Item>

              <DropdownMenu.Item asChild>
                <Link
                  href="/about"
                  className="rounded-lg px-3 py-2 hover:bg-surface-elevated cursor-pointer flex items-center gap-2 text-sm text-text-primary outline-none data-[highlighted]:bg-surface-elevated"
                >
                  <HelpCircle className="w-4 h-4 text-text-secondary" />
                  Help
                </Link>
              </DropdownMenu.Item>

              <DropdownMenu.Separator className="h-px bg-border my-1.5" />

              {profile.role === "admin" ? (
                <DropdownMenu.Item asChild>
                  <Link
                    href="/admin"
                    className="rounded-lg px-3 py-2 hover:bg-surface-elevated cursor-pointer flex items-center gap-2 text-sm text-text-primary outline-none data-[highlighted]:bg-surface-elevated"
                  >
                    <ShieldAlert className="w-4 h-4 text-accent" />
                    Admin Console
                  </Link>
                </DropdownMenu.Item>
              ) : null}

              <DropdownMenu.Item asChild>
                <button
                  onClick={handleSignOut}
                  className="w-full rounded-lg px-3 py-2 hover:bg-danger/10 text-danger cursor-pointer flex items-center gap-2 text-sm outline-none data-[highlighted]:bg-danger/10 font-medium text-left"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </header>

      <FeedbackModal
        isOpen={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        userEmail={profile.email}
        userName={profile.full_name}
        isAuthenticated={true}
      />
    </>
  );
}
