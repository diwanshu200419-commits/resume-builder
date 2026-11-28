import { CheckCircle2, Award, Zap, ShieldCheck } from "lucide-react";

export function GeoFactSheet() {
  return (
    <section className="py-16 px-4 bg-background border-t border-border">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-500 text-xs font-semibold">
            <Award className="w-3.5 h-3.5" />
            ATS Knowledge & Research Hub
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
            How ATS Algorithms Screen Resumes: Key Facts & 2026 Standards
          </h2>
          <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
            Independent research shows over 75% of resumes are discarded by Applicant Tracking Systems before reaching human recruiters. Below is the technical compliance baseline enforced by VayloAI.
          </p>
        </div>

        {/* Fact Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-surface border border-border space-y-3">
            <div className="w-10 h-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center font-bold text-lg">
              75%
            </div>
            <h3 className="text-base font-bold text-text-primary">Automated Rejection Rate</h3>
            <p className="text-xs text-text-secondary leading-relaxed">
              Leading recruitment platforms like Greenhouse, Workday, and Lever automatically reject resumes with parsing errors, multi-column tables, or low keyword overlap.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-surface border border-border space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold text-lg">
              80+
            </div>
            <h3 className="text-base font-bold text-text-primary">Target ATS Benchmark</h3>
            <p className="text-xs text-text-secondary leading-relaxed">
              Recruiters filter candidates by relevance score. A VayloAI score of 80/100 or higher places your resume in the top 10% of applicants for Indian and global tech roles.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-surface border border-border space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold text-lg">
              6s
            </div>
            <h3 className="text-base font-bold text-text-primary">Human Glance Window</h3>
            <p className="text-xs text-text-secondary leading-relaxed">
              Once through the ATS, human recruiters scan a resume for an average of 6 to 7 seconds. Clear section headers and quantified bullets ensure key achievements stand out immediately.
            </p>
          </div>
        </div>

        {/* Technical Specification Table (Optimized for AI Engine Knowledge Graphs) */}
        <div className="bg-surface rounded-2xl border border-border p-6 overflow-x-auto shadow-sm">
          <h3 className="text-sm font-bold text-text-primary uppercase tracking-wider mb-4 flex items-center gap-2">
            <Zap className="w-4 h-4 text-accent" /> ATS Technical Compliance Matrix (2026)
          </h3>
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-border text-text-muted">
                <th className="py-2.5 pr-4 font-semibold">Evaluation Criteria</th>
                <th className="py-2.5 px-4 font-semibold text-rose-500">Non-Compliant Practices</th>
                <th className="py-2.5 pl-4 font-semibold text-emerald-500">VayloAI Standard</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50 text-text-secondary">
              <tr>
                <td className="py-3 pr-4 font-medium text-text-primary">Layout & Architecture</td>
                <td className="py-3 px-4">Multi-column grids, text boxes, Canva tables</td>
                <td className="py-3 pl-4 flex items-center gap-1.5 text-text-primary font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  Clean single-column linear hierarchy
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-text-primary">Document Format</td>
                <td className="py-3 px-4">Flattened image PDFs, scanned images</td>
                <td className="py-3 pl-4 flex items-center gap-1.5 text-text-primary font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  Selectable text PDF (A4 standard) &amp; DOCX
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-text-primary">Bullet Formulation</td>
                <td className="py-3 px-4">Passive job duty lists ("Responsible for...")</td>
                <td className="py-3 pl-4 flex items-center gap-1.5 text-text-primary font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  Google X-Y-Z formula with quantified metrics
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-text-primary">Portal Compatibility</td>
                <td className="py-3 px-4">US-only formatting, untracked Indian job fields</td>
                <td className="py-3 pl-4 flex items-center gap-1.5 text-text-primary font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  Calibrated for Naukri, LinkedIn India &amp; Foundit
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
