"use client";
// components/monetization/CareerSponsorBanner.tsx
//
// High-Converting Monetization Banner Component.
// 1. Promotes VayloAI Pro Plan (₹99/mo) for instant recurring direct cashflow.
// 2. Bridges user skill gaps via trusted Career Partner Certifications (Coursera/AWS).
// 3. Optional Google AdSense integration slot for passive impressions.

import { useState } from "react";
import Link from "next/link";
import { Sparkles, ArrowRight, ExternalLink, ShieldCheck, CheckCircle2, Zap } from "lucide-react";
import { getRecommendedOffer, type AffiliateOffer } from "@/lib/monetization/affiliate-config";

interface Props {
  variant?: "pro-upsell" | "skill-sponsor" | "dual-banner" | "sidebar-compact";
  missingKeywords?: string[];
  postCategory?: string;
  className?: string;
}

export function CareerSponsorBanner({
  variant = "dual-banner",
  missingKeywords = [],
  postCategory,
  className = "",
}: Props) {
  const offer = getRecommendedOffer(missingKeywords, postCategory);

  if (variant === "pro-upsell") {
    return (
      <div className={`p-6 rounded-2xl bg-gradient-to-br from-accent/15 via-surface to-accent/5 border border-accent/30 shadow-md ${className}`}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-accent text-white">
              <Zap className="w-3.5 h-3.5" /> High-Intent Pro Pass
            </div>
            <h4 className="text-xl font-bold text-text-primary">
              Fix All ATS Errors in 1-Click with Pro (Only ₹99/mo)
            </h4>
            <p className="text-sm text-text-secondary max-w-xl">
              Get unlimited ATS scans, Google X-Y-Z bullet rewrites, unwatermarked clean PDF & DOCX exports, and AI Career Chat.
            </p>
          </div>
          <Link
            href="/pricing"
            className="flex-shrink-0 flex items-center gap-2 px-6 py-3 bg-accent hover:bg-accent/90 text-white font-bold rounded-xl shadow-md transition-all text-sm"
          >
            Upgrade to Pro (₹99) <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  if (variant === "skill-sponsor") {
    return <SkillSponsorCard offer={offer} className={className} />;
  }

  if (variant === "sidebar-compact") {
    return (
      <div className={`p-4 rounded-xl border border-border bg-surface space-y-3 ${className}`}>
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-accent">{offer.badge}</span>
          <span className="text-text-muted text-[10px]">Partner Offer</span>
        </div>
        <h5 className="font-bold text-sm text-text-primary leading-snug">{offer.title}</h5>
        <p className="text-xs text-text-secondary line-clamp-2">{offer.description}</p>
        <a
          href={offer.targetUrl}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="flex items-center justify-center gap-1.5 w-full py-2 bg-surface-elevated hover:bg-accent/10 hover:text-accent border border-border text-xs font-bold rounded-lg transition-colors"
        >
          {offer.ctaText} <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    );
  }

  // Dual Banner (Best Performing: Left Pro Upgrade + Right Skill Sponsor)
  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${className}`}>
      {/* 1. Direct VayloAI Cashflow (₹99/mo) */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-accent/10 via-surface to-surface border border-accent/25 flex flex-col justify-between">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-accent text-white flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> VayloAI Pro
            </span>
            <span className="text-xs font-bold text-accent">₹99 / month</span>
          </div>
          <h4 className="text-lg font-bold text-text-primary">
            Instant ATS Score Booster & Unbranded PDF
          </h4>
          <p className="text-xs text-text-secondary leading-relaxed">
            Auto-inject missing keywords, upgrade bullet points with Google X-Y-Z formulas, and download unbranded recruiter-ready resumes without watermarks.
          </p>
          <ul className="space-y-1 pt-1 text-xs text-text-primary">
            <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-accent" /> Unlimited ATS checks</li>
            <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-accent" /> Auto-Fix all bullet points</li>
            <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-accent" /> Clean PDF & Word DOCX</li>
          </ul>
        </div>
        <div className="pt-4">
          <Link
            href="/pricing"
            className="flex items-center justify-center gap-2 w-full py-2.5 bg-accent hover:bg-accent/90 text-white font-bold text-xs rounded-xl transition-colors shadow-sm"
          >
            Get Pro for ₹99 <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* 2. Partner Skill Bridge (Coursera / AWS Affiliate Revenue) */}
      <SkillSponsorCard offer={offer} />
    </div>
  );
}

function SkillSponsorCard({ offer, className = "" }: { offer: AffiliateOffer; className?: string }) {
  return (
    <div className={`p-6 rounded-2xl bg-surface border border-border flex flex-col justify-between hover:border-accent/40 transition-colors ${className}`}>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
            {offer.badge}
          </span>
          <span className="text-[10px] text-text-muted">Career Partner</span>
        </div>
        <h4 className="text-lg font-bold text-text-primary leading-snug">
          {offer.title}
        </h4>
        <p className="text-xs text-text-secondary leading-relaxed">
          {offer.description}
        </p>
        {offer.discountText && (
          <p className="text-[11px] text-green-400 font-medium flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> {offer.discountText}
          </p>
        )}
      </div>
      <div className="pt-4">
        <a
          href={offer.targetUrl}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="flex items-center justify-center gap-2 w-full py-2.5 bg-surface-elevated hover:bg-surface border border-border text-text-primary hover:text-accent font-bold text-xs rounded-xl transition-colors"
        >
          {offer.ctaText} <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
