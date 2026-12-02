"use client";

import { useMemo, useRef, useState } from "react";
import {
  Bold,
  Code2,
  Eye,
  Heading1,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Pilcrow,
  Quote,
  Table2,
  Edit3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { calculateReadingTime, countArticleWords, sanitizeArticleHtml } from "@/lib/blog/sanitize";

interface RichArticleEditorProps {
  value: string;
  onChange: (html: string) => void;
}

export function RichArticleEditor({ value, onChange }: RichArticleEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [mode, setMode] = useState<"write" | "preview">("write");

  const wordCount = useMemo(() => countArticleWords(value), [value]);
  const readingMinutes = useMemo(() => calculateReadingTime(value), [value]);

  const insertSnippet = (before: string, after = "", placeholder = "") => {
    const el = textareaRef.current;
    if (!el) {
      onChange(`${value}${value ? "\n" : ""}${before}${placeholder}${after}`);
      return;
    }

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || placeholder;
    const next = value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(next);

    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + before.length + selected.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const handleInsertLink = () => {
    const url = window.prompt("Enter link URL (e.g. /free-ats-resume-checker or https://...)");
    if (!url) return;
    insertSnippet(`<a href="${url.trim()}">`, "</a>", "anchor text");
  };

  const handleInsertImage = () => {
    const url = window.prompt("Enter image URL (https://...)");
    if (!url) return;
    const alt = window.prompt("Enter descriptive image alt text (required)");
    if (!alt || !alt.trim()) return;
    insertSnippet(
      `\n<figure>\n  <img src="${url.trim()}" alt="${alt.trim()}" loading="lazy" />\n  <figcaption>${alt.trim()}</figcaption>\n</figure>\n`
    );
  };

  const toolbarActions = [
    { label: "H1", icon: Heading1, onClick: () => insertSnippet("<h1>", "</h1>\n", "Main Title") },
    { label: "H2", icon: Heading2, onClick: () => insertSnippet("<h2>", "</h2>\n", "Section Heading") },
    { label: "H3", icon: Heading3, onClick: () => insertSnippet("<h3>", "</h3>\n", "Subsection Heading") },
    { label: "P", icon: Pilcrow, onClick: () => insertSnippet("<p>", "</p>\n", "Paragraph text...") },
    { label: "Bold", icon: Bold, onClick: () => insertSnippet("<strong>", "</strong>", "bold text") },
    { label: "Italic", icon: Italic, onClick: () => insertSnippet("<em>", "</em>", "italic text") },
    {
      label: "Bullets",
      icon: List,
      onClick: () => insertSnippet("<ul>\n  <li>", "</li>\n  <li>Second point</li>\n</ul>\n", "First point"),
    },
    {
      label: "Numbered",
      icon: ListOrdered,
      onClick: () => insertSnippet("<ol>\n  <li>", "</li>\n  <li>Step two</li>\n</ol>\n", "Step one"),
    },
    { label: "Link", icon: Link2, onClick: handleInsertLink },
    { label: "Image", icon: ImageIcon, onClick: handleInsertImage },
    {
      label: "Table",
      icon: Table2,
      onClick: () =>
        insertSnippet(
          `\n<table>\n  <thead>\n    <tr><th>Feature</th><th>Option A</th><th>Option B</th></tr>\n  </thead>\n  <tbody>\n    <tr><td>Pricing</td><td>$20/mo</td><td>Free tier</td></tr>\n  </tbody>\n</table>\n`
        ),
    },
    {
      label: "Code",
      icon: Code2,
      onClick: () => insertSnippet("\n<pre><code>", "</code></pre>\n", "const example = true;"),
    },
    {
      label: "Quote",
      icon: Quote,
      onClick: () => insertSnippet("\n<blockquote>\n  <p>", "</p>\n</blockquote>\n", "Key editorial takeaway..."),
    },
  ];

  return (
    <div className="rounded-2xl border border-border bg-surface overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 border-b border-border bg-surface-elevated">
        <div className="flex flex-wrap items-center gap-1">
          {toolbarActions.map((act) => {
            const Icon = act.icon;
            return (
              <Button
                key={act.label}
                type="button"
                variant="ghost"
                size="sm"
                onClick={act.onClick}
                disabled={mode !== "write"}
                title={act.label}
                className="h-8 px-2 text-xs gap-1 text-text-secondary hover:text-text-primary"
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{act.label}</span>
              </Button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-text-muted">
            {wordCount} words · {readingMinutes} min read
          </span>
          <div className="flex rounded-lg border border-border bg-background p-0.5">
            <button
              type="button"
              onClick={() => setMode("write")}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                mode === "write" ? "bg-accent text-white" : "text-text-secondary hover:text-text-primary"
              }`}
            >
              <Edit3 className="w-3 h-3" /> Edit
            </button>
            <button
              type="button"
              onClick={() => setMode("preview")}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                mode === "preview" ? "bg-accent text-white" : "text-text-secondary hover:text-text-primary"
              }`}
            >
              <Eye className="w-3 h-3" /> Preview
            </button>
          </div>
        </div>
      </div>

      {mode === "write" ? (
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={18}
          placeholder="<h2>1. Introduction</h2>&#10;<p>Write clear, original, deeply researched editorial content...</p>"
          className="w-full p-4 bg-background text-text-primary font-mono text-xs leading-relaxed focus:outline-none resize-y min-h-[380px]"
        />
      ) : (
        <div className="p-6 min-h-[380px] bg-background prose prose-invert max-w-none text-sm text-text-secondary leading-relaxed space-y-4 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-text-primary [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-text-primary [&_h2]:pt-4 [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-indigo-400 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_blockquote]:border-l-4 [&_blockquote]:border-accent [&_blockquote]:pl-4 [&_blockquote]:italic [&_pre]:p-3 [&_pre]:rounded-lg [&_pre]:bg-surface-elevated [&_pre]:overflow-x-auto [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-border [&_th]:p-2 [&_th]:text-left [&_td]:border [&_td]:border-border [&_td]:p-2">
          {value.trim() ? (
            <div dangerouslySetInnerHTML={{ __html: sanitizeArticleHtml(value) }} />
          ) : (
            <p className="text-text-muted italic">Nothing written yet.</p>
          )}
        </div>
      )}
    </div>
  );
}
