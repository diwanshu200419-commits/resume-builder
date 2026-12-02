"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { JOB_TRACKS, type JobTrackCategory } from "@/lib/jobs";
import type { BlogPost } from "@/lib/blog";
import { MONETIZATION_CONFIG } from "@/lib/monetization/affiliate-config";
import { CareerSponsorBanner } from "@/components/monetization/CareerSponsorBanner";
import { AdSenseSlot } from "@/components/monetization/AdSenseSlot";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  ArrowRight,
  Bot,
  Briefcase,
  CheckCircle2,
  Code2,
  Database,
  ExternalLink,
  Globe2,
  GraduationCap,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";

interface JobsHubClientProps {
  careerGuides: BlogPost[];
}

export function JobsHubClient({ careerGuides }: JobsHubClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<"all" | JobTrackCategory>("all");
  const [workModeFilter, setWorkModeFilter] = useState<"all" | "remote" | "india">("all");
  const [query, setQuery] = useState("");

  const categories: Array<{ id: "all" | JobTrackCategory; label: string; icon: typeof Briefcase }> = [
    { id: "all", label: "All Hiring Tracks", icon: Briefcase },
    { id: "ai", label: "AI & GenAI Roles", icon: Bot },
    { id: "engineering", label: "Full-Stack & Product", icon: Code2 },
    { id: "data", label: "Data & Analytics", icon: Database },
    { id: "fresher", label: "Fresher & Off-Campus", icon: GraduationCap },
  ];

  const filteredTracks = useMemo(() => {
    const q = query.toLowerCase().trim();
    return JOB_TRACKS.filter((track) => {
      const matchesCategory = selectedCategory === "all" || track.category === selectedCategory;
      const matchesMode =
        workModeFilter === "all" ||
        (workModeFilter === "remote" && track.workMode.toLowerCase().includes("remote")) ||
        (workModeFilter === "india" && track.workMode.toLowerCase().includes("india"));
      const matchesQuery =
        !q ||
        track.title.toLowerCase().includes(q) ||
        track.summary.toLowerCase().includes(q) ||
        track.topKeywords.some((k) => k.toLowerCase().includes(q));
      return matchesCategory && matchesMode && matchesQuery;
    });
  }, [selectedCategory, workModeFilter, query]);

  return (
    <div className="space-y-14">
      {/* Hero */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <Badge className="gap-1.5 px-3.5 py-1.5 text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full font-semibold">
          <Briefcase className="w-3.5 h-3.5" /> VayloAI AI &amp; Tech Jobs Hub (2026)
        </Badge>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-text-primary tracking-tight leading-tight">
          High-Paying AI &amp; Tech Jobs{" "}
          <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400 bg-clip-text text-transparent">
            With ATS Keyword Blueprints
          </span>
        </h1>
        <p className="text-text-secondary text-base leading-relaxed">
          Explore active AI, Remote USD, and Indian tech hiring tracks. Match your resume keywords before applying, then jump straight to verified startup and remote job boards.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link href="/free-ats-resume-checker">
            <Button className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl gap-2 shadow-lg">
              <ShieldCheck className="w-4 h-4" /> Free 10-Sec ATS Score Check
            </Button>
          </Link>
          <Link href="/ai-resume-builder">
            <Button variant="outline" className="text-xs rounded-xl font-semibold gap-2">
              <Sparkles className="w-4 h-4 text-accent" /> Build AI-Ready Resume
            </Button>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="space-y-4 max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-center">
          <div className="relative w-full sm:max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
            <Input
              placeholder="Search role or skill (e.g. RAG, Next.js, Python, Fresher)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-10 bg-surface border-border text-xs rounded-xl h-11"
            />
          </div>
          <div className="flex items-center gap-2">
            {(
              [
                { id: "all", label: "All Locations" },
                { id: "remote", label: "Remote / USD" },
                { id: "india", label: "India Roles" },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                onClick={() => setWorkModeFilter(mode.id)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  workModeFilter === mode.id
                    ? "bg-accent text-white shadow-sm"
                    : "bg-surface border border-border text-text-secondary hover:text-text-primary"
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                  active
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                    : "bg-surface border border-border text-text-secondary hover:text-text-primary hover:bg-surface-elevated"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Job Track Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTracks.map((track) => (
          <Card key={track.id} className="border-border bg-surface hover:border-indigo-500/40 transition-all flex flex-col justify-between shadow-sm">
            <CardHeader className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="outline" className="text-[10px] font-bold border-emerald-500/30 text-emerald-400 bg-emerald-500/10">
                  {track.demandBadge}
                </Badge>
                <span className="text-[11px] text-text-muted flex items-center gap-1 font-medium">
                  <Globe2 className="w-3 h-3 text-indigo-400" /> {track.workMode}
                </span>
              </div>
              <CardTitle className="text-lg font-bold text-text-primary leading-snug">
                {track.title}
              </CardTitle>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" /> {track.salaryInr}
                </span>
                {track.salaryUsd && (
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                    {track.salaryUsd}
                  </span>
                )}
              </div>
              <CardDescription className="text-xs text-text-secondary leading-relaxed">
                {track.summary}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4 pt-0">
              <div>
                <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-2">
                  Top ATS Keywords ({track.experience})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {track.topKeywords.map((kw) => (
                    <span
                      key={kw}
                      className="px-2 py-0.5 rounded-md bg-surface-elevated border border-border text-[11px] text-text-primary font-medium"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-border/60 flex flex-col gap-2">
                <Link href="/free-ats-resume-checker">
                  <Button className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Check Resume Match
                  </Button>
                </Link>
                <div className="grid grid-cols-2 gap-2">
                  <Link href={`/resume/${track.resumeGuideSlug}`}>
                    <Button variant="outline" size="sm" className="w-full text-[11px] rounded-xl">
                      Resume Guide
                    </Button>
                  </Link>
                  <Link href={`/blog/${track.relatedBlogSlug}`}>
                    <Button variant="ghost" size="sm" className="w-full text-[11px] text-indigo-400 rounded-xl">
                      Hiring Playbook →
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Monetization: Pro Plan + Partner Job/AI Offer */}
      <CareerSponsorBanner
        variant="dual-banner"
        postCategory="jobs"
        missingKeywords={["AI", "LLM", "Jobs", "Remote"]}
      />

      {/* Optional AdSense Slot */}
      <AdSenseSlot slotId={MONETIZATION_CONFIG.adsenseSlots.jobsFeed} />

      {/* Direct Hiring Channels & Partner Boards */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-text-primary">Where to Apply Now (Verified Channels)</h2>
            <p className="text-xs sm:text-sm text-text-secondary">
              Optimize your resume on VayloAI first, then apply directly on high-response startup and remote boards.
            </p>
          </div>
          <Link href="/pricing" className="text-xs font-bold text-accent hover:underline flex items-center gap-1">
            Unlock Unlimited ATS Rewrites (₹99) <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {MONETIZATION_CONFIG.jobBoardPartners.map((board) => (
            <div
              key={board.id}
              className="p-5 rounded-2xl bg-surface border border-border hover:border-accent/40 transition-colors flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  {board.focus}
                </span>
                <h3 className="font-bold text-base text-text-primary">{board.name}</h3>
                <p className="text-xs text-text-secondary leading-relaxed">{board.tagline}</p>
              </div>
              <a
                href={board.targetUrl}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="flex items-center justify-center gap-1.5 w-full py-2.5 bg-surface-elevated hover:bg-accent/10 hover:text-accent border border-border text-xs font-bold rounded-xl transition-colors"
              >
                {board.ctaLabel} <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* AI & Jobs Blog Guides */}
      {careerGuides.length > 0 && (
        <section className="space-y-6 pt-4 border-t border-border">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-text-primary">Latest AI &amp; Job Search Guides</h2>
              <p className="text-xs sm:text-sm text-text-secondary">
                Step-by-step roadmaps for AI engineering, certifications, and off-campus hiring.
              </p>
            </div>
            <Link href="/blog" className="text-xs font-bold text-indigo-400 hover:underline">
              View All Blogs →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {careerGuides.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="p-5 rounded-2xl bg-surface border border-border hover:border-indigo-500/40 transition-all space-y-2 block"
              >
                <div className="flex items-center justify-between text-[11px] text-text-muted">
                  <span className="font-bold text-indigo-400 uppercase">{post.tag}</span>
                  <span>{post.readTime}</span>
                </div>
                <h3 className="font-bold text-sm sm:text-base text-text-primary leading-snug">
                  {post.title}
                </h3>
                <p className="text-xs text-text-secondary line-clamp-2">{post.description}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
