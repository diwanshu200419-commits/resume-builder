// lib/monetization/affiliate-config.ts
//
// Centralized Monetization & Affiliate Partner Configuration for VayloAI.
// Update partner URLs or insert your unique affiliate tracking IDs here.
// When users click and enroll, commissions are paid out to your linked bank account.

export interface AffiliateOffer {
  id: string;
  provider: "Coursera" | "Udemy" | "Scaler" | "Google" | "AWS" | "General" | "RemoteOK" | "Wellfound";
  title: string;
  description: string;
  ctaText: string;
  badge: string;
  targetUrl: string;
  category: "cloud" | "ai_ml" | "fullstack" | "data" | "general_prep" | "jobs" | "ai_tools";
  discountText?: string;
}

export interface JobBoardPartner {
  id: string;
  name: string;
  tagline: string;
  focus: "AI & ML" | "Remote USD" | "India Tech & Startups" | "Fresher & Off-Campus";
  targetUrl: string;
  ctaLabel: string;
}

export const MONETIZATION_CONFIG = {
  // Replace with your Google AdSense Publisher ID (e.g., "ca-pub-XXXXXXXXXXXXXXXX") when approved
  adsensePublisherId: process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID || "ca-pub-4843768711870638",

  // Optional AdSense display slot IDs (set in .env.local or Vercel env vars)
  adsenseSlots: {
    blogInArticle: process.env.NEXT_PUBLIC_ADSENSE_BLOG_SLOT || "",
    jobsFeed: process.env.NEXT_PUBLIC_ADSENSE_JOBS_SLOT || "",
  },

  // Enable / disable partner sponsor cards globally
  showSponsorBanners: true,

  // Direct High-Converting Career, AI & Job-Ready Partner Offers
  // Replace targetUrl with your Impact / partner affiliate tracking link once registered
  offers: [
    {
      id: "coursera-deeplearning-ai",
      provider: "Coursera",
      title: "DeepLearning.AI — Generative AI, RAG & LLM Engineering",
      description: "Add LLMs, LangChain, AI Agents, and RAG pipelines to your resume. The #1 high-paying skill set for 2026 AI & software hiring.",
      ctaText: "Start GenAI Specialization →",
      badge: "2026 Top AI Skill",
      discountText: "7-Day Free Trial Available",
      targetUrl: "https://www.coursera.org/specializations/generative-ai-for-everyone",
      category: "ai_ml",
    },
    {
      id: "coursera-google-ai-essentials",
      provider: "Google",
      title: "Google AI Essentials & Prompt Engineering Certificate",
      description: "Master practical AI workflows, prompt engineering, and productivity automation verified by Google.",
      ctaText: "Explore Google AI Cert →",
      badge: "AI Career Boost",
      discountText: "Beginner-Friendly · Self-Paced",
      targetUrl: "https://www.coursera.org/learn/google-ai-essentials",
      category: "ai_tools",
    },
    {
      id: "remote-ai-jobs-accelerator",
      provider: "Wellfound",
      title: "Apply to Verified Startup & Remote AI/Tech Jobs",
      description: "Browse direct hiring startups & remote engineering roles. Pair your VayloAI ATS-optimized resume with direct founder outreach.",
      ctaText: "Browse Verified Tech Jobs →",
      badge: "Active Hiring 2026",
      discountText: "Direct Startup Applications",
      targetUrl: "https://wellfound.com/jobs",
      category: "jobs",
    },
    {
      id: "coursera-google-data",
      provider: "Coursera",
      title: "Google Data Analytics & Python Professional Certificate",
      description: "Fast-track your resume for Data Analyst & BI roles. Recognized by top employers worldwide with hands-on labs.",
      ctaText: "Enroll on Coursera →",
      badge: "Top Recruiter Pick",
      discountText: "7-Day Free Trial Available",
      targetUrl: "https://www.coursera.org/professional-certificates/google-data-analytics",
      category: "data",
    },
    {
      id: "coursera-ibm-fullstack",
      provider: "Coursera",
      title: "IBM Full Stack Software Developer Certificate",
      description: "Master React, Node.js, Python, Microservices, and Cloud Deployment. Bridge your technical resume gaps.",
      ctaText: "View Course & Syllabus →",
      badge: "Industry Certified",
      discountText: "Financial Aid Available",
      targetUrl: "https://www.coursera.org/professional-certificates/ibm-full-stack-cloud-developer",
      category: "fullstack",
    },
    {
      id: "aws-cloud-cert",
      provider: "AWS",
      title: "AWS Certified Solutions Architect & Cloud Practitioner",
      description: "Cloud skills command 35%+ higher starting CTC in India & remote jobs. Prepare for AWS certification with practice exams.",
      ctaText: "Explore Certification →",
      badge: "High CTC Boost",
      discountText: "Highest ROI Skill",
      targetUrl: "https://aws.amazon.com/certification/certified-cloud-practitioner/",
      category: "cloud",
    },
  ] as AffiliateOffer[],

  // Job aggregator & hiring partner directory for /jobs hub (swap with affiliate tracking URLs when approved)
  jobBoardPartners: [
    {
      id: "wellfound-startups",
      name: "Wellfound (AngelList)",
      tagline: "Direct startup hiring for AI, Full-Stack & Product roles in India & US remote.",
      focus: "India Tech & Startups",
      targetUrl: "https://wellfound.com/jobs",
      ctaLabel: "Open Startup Jobs",
    },
    {
      id: "remoteok-ai",
      name: "RemoteOK",
      tagline: "Global remote engineering & AI roles paying in USD from anywhere.",
      focus: "Remote USD",
      targetUrl: "https://remoteok.com/remote-ai-jobs",
      ctaLabel: "Explore Remote USD Jobs",
    },
    {
      id: "ycombinator-jobs",
      name: "YC Work at a Startup",
      tagline: "High-growth Y Combinator startups hiring AI engineers and founding developers.",
      focus: "AI & ML",
      targetUrl: "https://www.workatastartup.com/",
      ctaLabel: "View YC AI Roles",
    },
    {
      id: "naukri-fresher",
      name: "Naukri / LinkedIn India",
      tagline: "High-volume Indian enterprise, GCC, and fresher hiring drives (ATS score critical).",
      focus: "Fresher & Off-Campus",
      targetUrl: "https://www.linkedin.com/jobs/",
      ctaLabel: "Search India Hiring",
    },
  ] as JobBoardPartner[],
};

export function getRecommendedOffer(
  missingKeywords: string[] = [],
  preferredCategory?: string
): AffiliateOffer {
  const lowerKeywords = missingKeywords.map((k) => k.toLowerCase()).join(" ");

  if (preferredCategory === "ai" || /\b(ai|llm|genai|rag|prompt|langchain|agent|openai|gemini|ml)\b/.test(lowerKeywords)) {
    return MONETIZATION_CONFIG.offers.find((o) => o.category === "ai_ml") || MONETIZATION_CONFIG.offers[0];
  }
  if (preferredCategory === "jobs" || /\b(job|jobs|hiring|remote|fresher|off-campus|vacancy|apply)\b/.test(lowerKeywords)) {
    return MONETIZATION_CONFIG.offers.find((o) => o.category === "jobs") || MONETIZATION_CONFIG.offers[0];
  }
  if (/\b(aws|cloud|docker|kubernetes|devops|terraform)\b/.test(lowerKeywords)) {
    return MONETIZATION_CONFIG.offers.find((o) => o.category === "cloud") || MONETIZATION_CONFIG.offers[0];
  }
  if (/\b(data|sql|analytics|tableau|power bi|pandas)\b/.test(lowerKeywords)) {
    return MONETIZATION_CONFIG.offers.find((o) => o.category === "data") || MONETIZATION_CONFIG.offers[0];
  }
  if (/\b(react|node|frontend|backend|next\.js|typescript|fullstack)\b/.test(lowerKeywords)) {
    return MONETIZATION_CONFIG.offers.find((o) => o.category === "fullstack") || MONETIZATION_CONFIG.offers[0];
  }

  return MONETIZATION_CONFIG.offers[0];
}
