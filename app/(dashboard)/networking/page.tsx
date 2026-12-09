"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Send, Sparkles, Copy, Check, Linkedin, Mail, UserCheck, MessageSquare } from "lucide-react";

export default function NetworkingPage() {
  const [company, setCompany] = useState("Google");
  const [role, setRole] = useState("Software Engineer");
  const [recipientName, setRecipientName] = useState("Rahul");
  const [yourName, setYourName] = useState("Aarav Sharma");
  const [experienceSummary, setExperienceSummary] = useState("3+ years building high-impact systems");
  const [coreSkills, setCoreSkills] = useState("React, Next.js, TypeScript, and PostgreSQL");
  const [recipientType, setRecipientType] = useState<"referral" | "recruiter" | "cold">("referral");

  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const safeCompany = company.trim() || "[Company]";
  const safeRole = role.trim() || "[Target Role]";
  const safeRecipient = recipientName.trim() || "there";
  const safeSender = yourName.trim() || "[Your Name]";
  const safeExp = experienceSummary.trim() || "hands-on domain experience";
  const safeSkills = coreSkills.trim() || "relevant core skills";

  const referralMessage = `Hi ${safeRecipient},

I came across your profile while researching teams at ${safeCompany} — your work on the ${safeRole} side really stood out!

I am preparing to apply for the ${safeRole} opening at ${safeCompany}. With ${safeExp} in ${safeSkills}, I would be grateful if you are open to referring me or sharing brief advice on what your team prioritizes most.

Happy to share my updated ATS-aligned resume right here whenever convenient.

Best regards,
${safeSender}`;

  const recruiterMessage = `Hi ${safeRecipient},

Hope you are having a great week!

I noticed you support hiring for ${safeRole} roles at ${safeCompany}. I recently submitted my application and wanted to introduce myself briefly.

I bring ${safeExp} spanning ${safeSkills}, with quantified outcomes aligned directly with your role requirements.

Would love to connect and share my resume or portfolio if you have a few minutes!

Best regards,
${safeSender}`;

  const coldMessage = `Hi ${safeRecipient},

I have been closely following the growth and initiatives at ${safeCompany}, particularly across your ${safeRole} function.

As a ${safeRole} focused on ${safeSkills}, I would value connecting with you and learning from your perspective on the team's priorities this quarter.

Looking forward to staying connected!

Best regards,
${safeSender}`;

  const currentMessage = recipientType === "referral" ? referralMessage : recipientType === "recruiter" ? recruiterMessage : coldMessage;

  const handleCopy = (key: string) => {
    navigator.clipboard.writeText(currentMessage);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto py-6 sm:py-10 space-y-8 text-text-primary">
      <div>
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 text-xs font-bold mb-3">
          <Sparkles className="w-3.5 h-3.5" /> High-Converting Outreach Engine
        </div>
        <h1 className="text-3xl font-extrabold flex items-center gap-2 tracking-tight">
          <Send className="w-8 h-8 text-purple-600 dark:text-purple-400" />
          AI Networking & Employee Referral Generator
        </h1>
        <p className="text-text-secondary text-sm mt-1">
          Generate personalized LinkedIn outreach messages, employee referral requests, and recruiter emails that get 4x higher response rates.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.4fr] gap-8 items-start">
        {/* Form */}
        <Card className="border-border bg-surface shadow-lg">
          <CardHeader>
            <CardTitle className="text-base">Outreach Inputs</CardTitle>
            <CardDescription className="text-xs">Provide recipient details to generate tailored messages.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-xs font-semibold">Message Goal / Type</Label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-1.5">
                <button
                  type="button"
                  onClick={() => setRecipientType("referral")}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition-all ${
                    recipientType === "referral" ? "border-purple-500 bg-purple-500/10 text-purple-600 dark:text-purple-400" : "border-border bg-surface-elevated text-text-secondary"
                  }`}
                >
                  Referral Request
                </button>
                <button
                  type="button"
                  onClick={() => setRecipientType("recruiter")}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition-all ${
                    recipientType === "recruiter" ? "border-purple-500 bg-purple-500/10 text-purple-600 dark:text-purple-400" : "border-border bg-surface-elevated text-text-secondary"
                  }`}
                >
                  Recruiter InMail
                </button>
                <button
                  type="button"
                  onClick={() => setRecipientType("cold")}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition-all ${
                    recipientType === "cold" ? "border-purple-500 bg-purple-500/10 text-purple-600 dark:text-purple-400" : "border-border bg-surface-elevated text-text-secondary"
                  }`}
                >
                  Cold Connection
                </button>
              </div>
            </div>

            <div>
              <Label className="text-xs font-semibold">Target Company</Label>
              <Input
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Google, Microsoft"
                className="mt-1 bg-surface-elevated text-xs"
              />
            </div>

            <div>
              <Label className="text-xs font-semibold">Target Role</Label>
              <Input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Software Engineer"
                className="mt-1 bg-surface-elevated text-xs"
              />
            </div>

            <div>
              <Label className="text-xs font-semibold">Recipient First Name</Label>
              <Input
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="e.g. Rahul, Sarah"
                className="mt-1 bg-surface-elevated text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-semibold">Your Name</Label>
                <Input
                  value={yourName}
                  onChange={(e) => setYourName(e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  className="mt-1 bg-surface-elevated text-xs"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold">Experience Level</Label>
                <Input
                  value={experienceSummary}
                  onChange={(e) => setExperienceSummary(e.target.value)}
                  placeholder="e.g. Fresher / 3+ years"
                  className="mt-1 bg-surface-elevated text-xs"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs font-semibold">Your Top Skills / Domain Proof</Label>
              <Input
                value={coreSkills}
                onChange={(e) => setCoreSkills(e.target.value)}
                placeholder="e.g. Financial Modeling & Excel, Patient Triage, SEO & Growth, React"
                className="mt-1 bg-surface-elevated text-xs"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {[
                { label: "Tech", c: "Stripe", r: "Software Engineer", exp: "3+ years building APIs & web apps", s: "TypeScript, Next.js, Node.js, PostgreSQL" },
                { label: "Finance", c: "Deloitte", r: "Financial Analyst", exp: "2+ years in valuation & FP&A", s: "Financial Modeling, Excel, SQL, IFRS" },
                { label: "Healthcare", c: "Apollo Hospitals", r: "Clinical Care Nurse", exp: "3+ years in ICU & triage", s: "Patient Care, Clinical Protocols, EMR" },
                { label: "Marketing", c: "Zomato", r: "Growth Marketer", exp: "2+ years in performance campaigns", s: "SEO, Google Analytics, Paid Acquisition, CRO" },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setCompany(preset.c);
                    setRole(preset.r);
                    setExperienceSummary(preset.exp);
                    setCoreSkills(preset.s);
                  }}
                  className="px-2.5 py-1 rounded-full border border-border bg-surface-elevated text-[11px] font-medium text-text-secondary hover:border-purple-500/40 hover:text-text-primary transition-colors"
                >
                  {preset.label} Preset
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Message Output */}
        <Card className="border-border bg-surface shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-sm flex items-center gap-2">
                <Linkedin className="w-4 h-4 text-[#0A66C2]" /> Custom LinkedIn Message
              </CardTitle>
              <CardDescription className="text-xs">Copy and paste this message into LinkedIn InMail or Email.</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => handleCopy("msg")} className="gap-1 text-xs">
              {copiedKey === "msg" ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === "msg" ? "Copied!" : "Copy Message"}
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <pre className="p-4 rounded-xl bg-surface-elevated border border-border text-xs font-mono text-text-primary whitespace-pre-wrap leading-relaxed">
              {currentMessage}
            </pre>

            <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-700 dark:text-purple-300 font-medium">
              💡 <strong>Pro Outreach Tip:</strong> Sending personalized internal referral requests with your core domain proof yields significantly higher callbacks than cold-applying alone.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
