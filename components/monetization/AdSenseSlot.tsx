"use client";

import { useEffect, useRef } from "react";
import { MONETIZATION_CONFIG } from "@/lib/monetization/affiliate-config";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface AdSenseSlotProps {
  slotId?: string;
  format?: "auto" | "fluid" | "rectangle" | "horizontal";
  className?: string;
}

/**
 * Renders a Google AdSense unit when NEXT_PUBLIC_ADSENSE_PUBLISHER_ID and a slotId are configured.
 * Renders nothing otherwise so pages stay clean before AdSense approval.
 */
export function AdSenseSlot({
  slotId,
  format = "auto",
  className = "",
}: AdSenseSlotProps) {
  const pushedRef = useRef(false);
  const publisherId = MONETIZATION_CONFIG.adsensePublisherId;

  useEffect(() => {
    if (!publisherId || !slotId || pushedRef.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedRef.current = true;
    } catch {
      // AdSense script blocked or not yet loaded
    }
  }, [publisherId, slotId]);

  if (!publisherId || !slotId) {
    return null;
  }

  return (
    <div className={`my-6 overflow-hidden rounded-xl border border-border/60 bg-surface/40 p-2 text-center ${className}`}>
      <p className="mb-1 text-[10px] uppercase tracking-wider text-text-muted">Advertisement</p>
      <ins
        className="adsbygoogle block"
        style={{ display: "block" }}
        data-ad-client={publisherId}
        data-ad-slot={slotId}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
