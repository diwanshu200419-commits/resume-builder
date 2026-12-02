export type JobTrackCategory = "ai" | "engineering" | "data" | "fresher";

export interface JobTrack {
  id: string;
  title: string;
  category: JobTrackCategory;
  workMode: "Remote USD" | "India Hybrid / Remote" | "India On-site / Hybrid";
  experience: string;
  salaryInr: string;
  salaryUsd?: string;
  demandBadge: string;
  summary: string;
  topKeywords: string[];
  resumeGuideSlug: string;
  relatedBlogSlug: string;
}

export const JOB_TRACKS: JobTrack[] = [
  {
    id: "applied-ai-genai-engineer",
    title: "Applied AI & GenAI Engineer",
    category: "ai",
    workMode: "Remote USD",
    experience: "1–5 years",
    salaryInr: "₹16–45 LPA",
    salaryUsd: "$70k–$150k/yr",
    demandBadge: "Highest Demand 2026",
    summary:
      "Build production RAG pipelines, LLM tool-calling agents, evaluation suites, and low-latency AI backends for SaaS startups and global remote teams.",
    topKeywords: ["LLMs", "RAG", "Python", "FastAPI", "Vector DB", "LangChain", "Evals", "TypeScript"],
    resumeGuideSlug: "ai-engineer",
    relatedBlogSlug: "how-to-become-ai-engineer-india-2026",
  },
  {
    id: "ai-workflow-prompt-specialist",
    title: "AI Automation & LLM Integration Developer",
    category: "ai",
    workMode: "India Hybrid / Remote",
    experience: "0–3 years",
    salaryInr: "₹9–24 LPA",
    salaryUsd: "$45k–$95k/yr",
    demandBadge: "Fast-Growing Role",
    summary:
      "Connect Gemini/OpenAI APIs, structured JSON outputs, webhooks, and internal copilots to automate support, operations, and product workflows.",
    topKeywords: ["Prompt Engineering", "Gemini API", "Structured Outputs", "Node.js", "Python", "REST APIs", "Automation"],
    resumeGuideSlug: "ai-engineer",
    relatedBlogSlug: "top-ai-tools-and-certifications-to-boost-resume-2026",
  },
  {
    id: "machine-learning-mlops-engineer",
    title: "Machine Learning & MLOps Engineer",
    category: "ai",
    workMode: "India Hybrid / Remote",
    experience: "2–6 years",
    salaryInr: "₹18–48 LPA",
    salaryUsd: "$85k–$165k/yr",
    demandBadge: "High CTC",
    summary:
      "Train, fine-tune (LoRA/PEFT), serve, and monitor ML/LLM models on cloud GPU clusters with CI/CD model registries and drift alerting.",
    topKeywords: ["PyTorch", "Fine-Tuning", "Docker", "Kubernetes", "AWS SageMaker", "MLflow", "Python"],
    resumeGuideSlug: "machine-learning-engineer",
    relatedBlogSlug: "how-to-become-ai-engineer-india-2026",
  },
  {
    id: "fullstack-ai-product-engineer",
    title: "Full-Stack Product Engineer (Next.js + AI)",
    category: "engineering",
    workMode: "Remote USD",
    experience: "1–5 years",
    salaryInr: "₹12–36 LPA",
    salaryUsd: "$60k–$130k/yr",
    demandBadge: "Startup Favorite",
    summary:
      "Ship end-to-end SaaS products using Next.js, TypeScript, PostgreSQL/Supabase, Stripe/Razorpay, and streaming AI features.",
    topKeywords: ["Next.js", "React", "TypeScript", "Node.js", "PostgreSQL", "Tailwind CSS", "REST APIs"],
    resumeGuideSlug: "full-stack-developer",
    relatedBlogSlug: "high-paying-ai-and-remote-tech-jobs-india-2026",
  },
  {
    id: "data-analytics-bi-engineer",
    title: "Data Analyst & BI Engineer",
    category: "data",
    workMode: "India Hybrid / Remote",
    experience: "0–4 years",
    salaryInr: "₹7–22 LPA",
    demandBadge: "Steady Hiring",
    summary:
      "Turn product, revenue, and marketing telemetry into executive dashboards and SQL data models across e-commerce, fintech, and GCCs.",
    topKeywords: ["SQL", "Python", "BigQuery", "Power BI", "Tableau", "dbt", "Excel"],
    resumeGuideSlug: "data-analyst",
    relatedBlogSlug: "top-ai-tools-and-certifications-to-boost-resume-2026",
  },
  {
    id: "fresher-offcampus-sde-ai",
    title: "Fresher / Off-Campus Tech & AI Trainee",
    category: "fresher",
    workMode: "India On-site / Hybrid",
    experience: "0–1 year (B.Tech / BCA / MCA)",
    salaryInr: "₹4.5–12 LPA",
    demandBadge: "Entry Level",
    summary:
      "Target product startups, GCC graduate programs, and off-campus SDE drives with deployed proof-of-work projects and clean ATS formatting.",
    topKeywords: ["DSA", "Java / Python", "React", "SQL", "Git", "REST APIs", "OOP"],
    resumeGuideSlug: "fresher",
    relatedBlogSlug: "fresher-off-campus-tech-jobs-guide-india-2026",
  },
];

export const JOBS_HUB_FAQS = [
  {
    question: "How does checking my ATS score before applying increase interview calls?",
    answer:
      "Over 75% of mid-to-large tech companies and remote startups use ATS tools like Greenhouse, Lever, or Workday to rank applicants by keyword and skill coverage. Scanning your resume against the target role first ensures you don't get auto-filtered before a human sees your projects.",
  },
  {
    question: "Which AI skills get the most callbacks for Indian and remote jobs in 2026?",
    answer:
      "Employers heavily prioritize applied AI skills: RAG architectures, vector databases, structured LLM outputs, Python/FastAPI or TypeScript/Next.js orchestration, and measurable evaluation metrics rather than generic prompt buzzwords.",
  },
  {
    question: "Can freshers apply to remote USD startups?",
    answer:
      "Yes, though competition is high. Freshers who publish 2–3 deployed AI or full-stack products on GitHub, write clear impact metrics, and score 80%+ on ATS keyword checks stand the strongest chance with global startups.",
  },
];
