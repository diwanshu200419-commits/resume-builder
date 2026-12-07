"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FileDown, CheckCircle2, Sparkles, AlertCircle, ArrowRight } from "lucide-react";
import type { Profile } from "@/types";

interface DownloadButtonsProps {
  analysisId: string;
  profile: Profile;
  jobTitle?: string;
}

export function DownloadButtons({ analysisId, profile, jobTitle }: DownloadButtonsProps) {
  const [downloading, setDownloading] = useState<"pdf" | "docx" | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [upgradeRequired, setUpgradeRequired] = useState(false);

  const handleDownload = async (format: "pdf" | "docx") => {
    setDownloading(format);
    setSuccessMessage(null);
    setErrorMessage(null);
    setUpgradeRequired(false);

    try {
      const res = await fetch(`/api/download/${format}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ analysisId, jobTitle }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        if (res.status === 403) setUpgradeRequired(true);
        setErrorMessage(errData.error || `Failed to export ${format.toUpperCase()}. Please try again.`);
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Vaylo_AI_Optimized_Resume_${jobTitle ? jobTitle.replace(/\s+/g, "_") : "Pro"}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setSuccessMessage(`✓ ${format.toUpperCase()} Resume downloaded successfully!`);
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch {
      setErrorMessage(`Network error generating ${format.toUpperCase()}. Please try again.`);
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="space-y-4">
      {errorMessage && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-xs sm:text-sm font-medium flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          {upgradeRequired && (
            <Link href="/pricing" className="shrink-0">
              <Button size="sm" className="bg-accent hover:bg-accent-hover text-white text-xs font-bold gap-1">
                Upgrade Plan <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          )}
        </div>
      )}

      {successMessage && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-sm font-medium flex items-center gap-2 animate-in fade-in slide-in-from-top-1">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          {successMessage}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          size="lg"
          className="gap-2 flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-500/25 transition-all"
          onClick={() => handleDownload("pdf")}
          disabled={downloading !== null}
        >
          <FileDown className="w-4 h-4" />
          {downloading === "pdf" ? (
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 animate-spin text-indigo-300" />
              Generating PDF...
            </span>
          ) : (
            "Download PDF (ATS Format)"
          )}
        </Button>

        <Button
          size="lg"
          variant="outline"
          className="gap-2 flex-1 border-border hover:bg-surface-elevated text-text-primary font-semibold transition-all"
          onClick={() => handleDownload("docx")}
          disabled={downloading !== null}
        >
          <FileDown className="w-4 h-4 text-blue-400" />
          {downloading === "docx" ? (
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 animate-spin text-blue-300" />
              Generating DOCX...
            </span>
          ) : (
            "Download Word DOCX (Editable)"
          )}
        </Button>
      </div>
    </div>
  );
}
