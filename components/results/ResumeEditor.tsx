"use client";

import { useState, useMemo, useRef } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Save, Check, Wand2, Sparkles, Loader2, Lock, AlertCircle } from "lucide-react";
import sanitizeHtml from "sanitize-html";

interface ResumeEditorProps {
  initialContent: string;
  analysisId: string;
  canAutoFix?: boolean;
  missingKeywords?: string[];
  onSave?: (content: string) => void;
}

export function ResumeEditor({
  initialContent,
  analysisId,
  canAutoFix = false,
  missingKeywords = [],
  onSave,
}: ResumeEditorProps) {
  const [content, setContent] = useState(initialContent);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [fixing, setFixing] = useState(false);
  const [fixedMessage, setFixedMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const editorRef = useRef<HTMLDivElement | null>(null);

  // Sanitize content before rendering
  const sanitizedHtml = useMemo(() => {
    return sanitizeHtml(content.replace(/\n/g, "<br>"), {
      allowedTags: ["br"],
      allowedAttributes: {},
    });
  }, [content]);

  const handleAutoFix = async () => {
    if (!canAutoFix) {
      setErrorMsg("AI Auto-Fix requires a Pro, Premium, or Career Pack plan. Upgrade to rewrite passive phrasing automatically.");
      return;
    }

    setFixing(true);
    setFixedMessage(null);
    setErrorMsg(null);

    try {
      const liveText = editorRef.current?.innerText ?? content;
      // Polish weak/passive openers across all industries without fabricating unverified skills
      let updated = liveText
        .replace(/\bworked on\b/gi, "Executed and delivered")
        .replace(/\bhelped with\b/gi, "Collaborated on and streamlined")
        .replace(/\bresponsible for\b/gi, "Managed and owned")
        .replace(/\bhandled\b/gi, "Coordinated and resolved")
        .replace(/\bassisted with\b/gi, "Supported and contributed to");

      // If text is concise enough for bullet optimization API, refine via AI
      if (updated.trim().length > 20) {
        const res = await fetch("/api/optimize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            analysisId,
            type: "improve",
            text: updated.slice(0, 3500),
          }),
        });

        if (res.ok) {
          const data = await res.json();
          if (data?.optimizedText && data.optimizedText.trim().length >= Math.min(40, updated.trim().length * 0.4)) {
            updated = data.optimizedText.trim();
          }
        }
      }

      setContent(updated);
      const kwHint =
        missingKeywords.length > 0
          ? ` Review missing JD keywords (${missingKeywords.slice(0, 4).join(", ")}) and add only the ones you actually have experience with.`
          : "";
      setFixedMessage(`Resume phrasing & action verbs strengthened without fabricating skills.${kwHint}`);
      setTimeout(() => setFixedMessage(null), 6000);
    } catch {
      setErrorMsg("Unable to run AI polish right now. You can still edit your resume directly below.");
    } finally {
      setFixing(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setErrorMsg(null);
    const latestContent = editorRef.current?.innerText ?? content;
    setContent(latestContent);
    try {
      const res = await fetch("/api/analyze", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: analysisId, optimized_resume_text: latestContent }),
      });
      if (!res.ok) throw new Error("Save failed");
      onSave?.(latestContent);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      setErrorMsg("Failed to save changes. Please retry.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {fixedMessage && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{fixedMessage}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-300 font-medium flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            {errorMsg}
          </span>
          {!canAutoFix && (
            <Link href="/pricing">
              <Button size="sm" variant="outline" className="h-7 text-xs border-amber-500/40 text-amber-800 dark:text-amber-300">
                Upgrade Plan
              </Button>
            </Link>
          )}
        </div>
      )}

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onBlur={(e) => setContent(e.currentTarget.innerText)}
        className="p-6 rounded-xl border border-border bg-surface min-h-[400px] text-sm text-text-primary whitespace-pre-wrap leading-relaxed focus:outline-none focus:ring-2 focus:ring-accent"
        dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
      />
      <div className="flex flex-wrap justify-between items-center gap-3">
        <Button
          variant="outline"
          onClick={handleAutoFix}
          disabled={fixing}
          className="gap-2 border-emerald-500/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10 font-bold"
        >
          {fixing ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : canAutoFix ? (
            <Wand2 className="w-4 h-4 text-emerald-400" />
          ) : (
            <Lock className="w-4 h-4 text-amber-400" />
          )}
          {canAutoFix ? "AI Polish Action Verbs (Truthful)" : "AI Polish (Pro Feature)"}
        </Button>

        <Button onClick={handleSave} disabled={saving} className="gap-2 bg-accent hover:bg-accent-hover text-white font-bold">
          {saved ? (
            <>
              <Check className="w-4 h-4" />
              Saved
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              {saving ? "Saving..." : "Save changes"}
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
