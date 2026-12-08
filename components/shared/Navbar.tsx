"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Menu,
  X,
  User,
  LayoutDashboard,
  FileText,
  Settings,
  LogOut,
  ChevronDown,
  Sparkles,
  ShieldCheck,
  MessageSquare,
} from "lucide-react";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { createClient } from "@/lib/supabase/client";
import { FeedbackModal } from "@/components/shared/FeedbackModal";

export function Navbar() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);

  const checkUserSession = async () => {
    try {
      const supabase = createClient();
      const { data } = await supabase.auth.getUser();
      const currentUser = data?.user;

      if (currentUser) {
        setUser(currentUser);
        try {
          const res = await fetch("/api/profile");
          if (res.ok) {
            const pData = await res.json();
            setProfile(pData.profile || { plan: "free" });
          }
        } catch {
          setProfile({ plan: "free" });
        }
      } else {
        setUser(null);
        setProfile(null);
      }
    } catch {
      setUser(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkUserSession();

    const handleAuthChange = () => {
      checkUserSession();
    };

    window.addEventListener("focus", handleAuthChange);
    return () => {
      window.removeEventListener("focus", handleAuthChange);
    };
  }, []);

  const handleLogout = async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch {}

    if (typeof document !== "undefined") {
      document.cookie = "mock-session-id=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    }

    setUser(null);
    setProfile(null);
    setUserDropdownOpen(false);
    setLoading(false);
    router.push("/");
    router.refresh();
  };

  const normalizedPlan = (profile?.plan || "free").toLowerCase();
  const planName =
    normalizedPlan === "career_pack" || normalizedPlan === "career-pack"
      ? "Career Pack"
      : normalizedPlan === "premium"
      ? "Premium"
      : normalizedPlan === "pro"
      ? "Pro"
      : "Free";
  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.email?.split("@")[0] ||
    "Account";
  const avatarUrl =
    profile?.avatar_url ||
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture ||
    null;

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          <Link href="/" className="flex items-center gap-1 shrink-0 whitespace-nowrap">
            <span className="text-xl font-extrabold text-text-primary">
              Vaylo<span className="text-accent">AI</span>
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-3.5 xl:gap-5 min-w-0">
            <Link
              href="/free-ats-resume-checker"
              className="text-[13px] xl:text-sm font-semibold text-accent hover:text-accent-hover transition-colors flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>
                <span className="hidden xl:inline">Free </span>ATS Checker
              </span>
            </Link>
            <Link
              href="/#features"
              className="text-[13px] xl:text-sm text-text-secondary hover:text-text-primary transition-colors font-medium whitespace-nowrap shrink-0"
            >
              Features
            </Link>
            <Link
              href="/pricing"
              className="text-[13px] xl:text-sm text-text-secondary hover:text-text-primary transition-colors font-medium whitespace-nowrap shrink-0"
            >
              Pricing
            </Link>
            <Link
              href="/technical-interview-mcq"
              className="text-[13px] xl:text-sm text-text-secondary hover:text-text-primary transition-colors font-medium whitespace-nowrap shrink-0"
            >
              <span className="hidden xl:inline">Technical </span>MCQs
            </Link>
            <Link
              href="/jobs"
              className="text-[13px] xl:text-sm text-text-secondary hover:text-text-primary transition-colors font-medium whitespace-nowrap shrink-0"
            >
              <span className="hidden xl:inline">Tech </span>Jobs
            </Link>
            <Link
              href="/blog"
              className="text-[13px] xl:text-sm text-text-secondary hover:text-text-primary transition-colors font-medium whitespace-nowrap shrink-0"
            >
              Blog &amp; Guides
            </Link>
            <button
              onClick={() => setFeedbackOpen(true)}
              className="text-[13px] xl:text-sm text-text-secondary hover:text-text-primary transition-colors font-medium flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <MessageSquare className="w-3.5 h-3.5 text-accent shrink-0" />
              <span>Contact</span>
            </button>
            <div className="shrink-0">
              <ThemeToggle />
            </div>

            {loading ? (
              <div className="w-24 h-8 bg-surface-elevated animate-pulse rounded-lg shrink-0" />
            ) : user ? (
              <div className="relative shrink-0">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-xl border border-border bg-surface hover:bg-surface-elevated transition-all whitespace-nowrap shrink-0"
                >
                  <UserAvatar
                    avatarUrl={avatarUrl}
                    fullName={displayName}
                    size="sm"
                  />

                  <span className="text-xs font-bold text-text-primary max-w-[90px] xl:max-w-[115px] truncate">
                    {displayName}
                  </span>

                  <Badge className="text-[10px] font-extrabold bg-accent/15 text-accent border-accent/30 px-1.5 py-0 whitespace-nowrap shrink-0">
                    {planName}
                  </Badge>

                  <ChevronDown className="w-3.5 h-3.5 text-text-muted shrink-0" />
                </button>

                {userDropdownOpen && (
                  <div
                    className="absolute right-0 mt-2 w-64 rounded-xl border border-border bg-surface shadow-2xl p-2 space-y-1 animate-in fade-in zoom-in-95"
                    onMouseLeave={() => setUserDropdownOpen(false)}
                  >
                    <div className="p-3 rounded-lg bg-surface-elevated/70 border border-border/50 space-y-1">
                      <p className="text-xs font-extrabold text-text-primary truncate">
                        {displayName}
                      </p>
                      <p className="text-[11px] text-text-muted font-mono truncate">{user.email}</p>
                      <div className="pt-1 flex items-center justify-between">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-text-muted">Subscription Plan</span>
                        <Badge className="text-[10px] font-bold bg-accent text-white">{planName}</Badge>
                      </div>
                    </div>

                    <Link
                      href="/dashboard"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-text-primary hover:bg-surface-elevated rounded-lg transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4 text-accent" /> Dashboard
                    </Link>

                    <Link
                      href="/builder"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-text-primary hover:bg-surface-elevated rounded-lg transition-colors"
                    >
                      <FileText className="w-4 h-4 text-indigo-400" /> Resume Builder
                    </Link>

                    <Link
                      href="/settings"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-text-primary hover:bg-surface-elevated rounded-lg transition-colors"
                    >
                      <Settings className="w-4 h-4 text-sky-400" /> Account Settings
                    </Link>

                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        setFeedbackOpen(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-text-primary hover:bg-surface-elevated rounded-lg transition-colors text-left"
                    >
                      <MessageSquare className="w-4 h-4 text-emerald-400" /> Feedback & Support
                    </button>

                    <div className="pt-1 border-t border-border/50">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors text-left"
                      >
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link href="/login" className="shrink-0">
                  <Button variant="ghost" size="sm" className="font-semibold text-xs whitespace-nowrap">
                    Log in
                  </Button>
                </Link>
                <Link href="/signup" className="shrink-0">
                  <Button size="sm" className="bg-accent hover:bg-accent-hover text-white font-bold text-xs shadow-md whitespace-nowrap">
                    Try free
                  </Button>
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle />
            <button
              className="p-1.5 text-text-primary rounded-lg hover:bg-surface-elevated"
              onClick={() => setOpen(!open)}
              aria-label="Toggle menu"
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {open && (
          <div className="lg:hidden pb-6 pt-2 space-y-3 border-t border-border/50 animate-fade-in">
            <Link href="/free-ats-resume-checker" className="block text-sm font-bold text-accent py-1" onClick={() => setOpen(false)}>
              ✨ Free ATS Resume Checker
            </Link>
            <Link href="/ai-resume-generator" className="block text-sm font-bold text-indigo-400 py-1" onClick={() => setOpen(false)}>
              🤖 AI Resume Generator (Any Field)
            </Link>
            <Link href="/#features" className="block text-sm text-text-secondary hover:text-text-primary py-1" onClick={() => setOpen(false)}>
              Features
            </Link>
            <Link href="/pricing" className="block text-sm text-text-secondary hover:text-text-primary py-1" onClick={() => setOpen(false)}>
              Pricing
            </Link>
            <Link href="/technical-interview-mcq" className="block text-sm text-text-secondary hover:text-text-primary py-1" onClick={() => setOpen(false)}>
              Technical MCQ Practice
            </Link>
            <Link href="/jobs" className="block text-sm font-semibold text-emerald-400 hover:text-emerald-300 py-1" onClick={() => setOpen(false)}>
              💼 AI &amp; Tech Jobs Hub
            </Link>
            <Link href="/blog" className="block text-sm text-text-secondary hover:text-text-primary py-1" onClick={() => setOpen(false)}>
              Blog & Career Guides
            </Link>
            <button
              onClick={() => {
                setOpen(false);
                setFeedbackOpen(true);
              }}
              className="w-full text-left block text-sm text-accent hover:text-accent-hover py-1 font-medium flex items-center gap-1.5"
            >
              <MessageSquare className="w-3.5 h-3.5" /> Contact / Feedback
            </button>

            {user ? (
              <div className="space-y-2 pt-2 border-t border-border/50">
                <div className="p-3 rounded-lg bg-surface-elevated border border-border space-y-1">
                  <p className="text-xs font-bold text-text-primary">{displayName}</p>
                  <p className="text-[11px] text-text-muted">{user.email}</p>
                </div>
                <Link href="/dashboard" className="block text-xs font-semibold py-1.5 text-accent" onClick={() => setOpen(false)}>
                  Dashboard
                </Link>
                <Link href="/builder" className="block text-xs font-semibold py-1.5 text-text-primary" onClick={() => setOpen(false)}>
                  Resume Builder
                </Link>
                <button
                  onClick={() => {
                    setOpen(false);
                    setFeedbackOpen(true);
                  }}
                  className="w-full text-left text-xs font-semibold py-1.5 text-emerald-400"
                >
                  Feedback & Support
                </button>
                <button onClick={handleLogout} className="w-full text-left text-xs font-bold py-1.5 text-rose-500">
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link href="/login" className="flex-1" onClick={() => setOpen(false)}>
                  <Button variant="outline" className="w-full text-xs font-semibold" size="sm">
                    Log in
                  </Button>
                </Link>
                <Link href="/signup" className="flex-1" onClick={() => setOpen(false)}>
                  <Button className="w-full text-xs bg-accent text-white font-bold" size="sm">
                    Try free
                  </Button>
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>

      <FeedbackModal
        isOpen={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        isAuthenticated={Boolean(user)}
        userEmail={user?.email}
        userName={displayName}
      />
    </>
  );
}
