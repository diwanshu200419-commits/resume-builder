// lib/monetization/affiliate-config.ts
//
// Centralized Monetization & Affiliate Partner Configuration for VayloAI.
// Update partner URLs or insert your unique affiliate tracking IDs here.
// When users click and enroll, commissions are paid out to your linked bank account.

export interface AffiliateOffer {
  id: string;
  provider: "Coursera" | "Udemy" | "Scaler" | "Google" | "AWS" | "General";
  title: string;
  description: string;
  ctaText: string;
  badge: string;
  targetUrl: string;
  category: "cloud" | "ai_ml" | "fullstack" | "data" | "general_prep";
  discountText?: string;
}

export const MONETIZATION_CONFIG = {
  // Replace with your Google AdSense Publisher ID (e.g., "ca-pub-XXXXXXXXXXXXXXXX") when approved
  adsensePublisherId: process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID || "",
  
  // Enable / disable partner sponsor cards globally
  showSponsorBanners: true,

  // Direct High-Converting Career & Skill Bridge Offers
  // Replace targetUrl with your specific affiliate tracking link once registered
  offers: [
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
    {
      id: "coursera-deeplearning-ai",
      provider: "Coursera",
      title: "DeepLearning.AI — Generative AI & Prompt Engineering",
      description: "Add LLMs, LangChain, and RAG to your resume. The #1 in-demand skill set for 2026 software hiring.",
      ctaText: "Start Learning GenAI →",
      badge: "2026 Most Demanded",
      discountText: "Learn at your own pace",
      targetUrl: "https://www.coursera.org/specializations/generative-ai-for-everyone",
      category: "ai_ml",
    },
  ] as AffiliateOffer[],
};

export function getRecommendedOffer(missingKeywords: string[] = []): AffiliateOffer {
  const lowerKeywords = missingKeywords.map((k) => k.toLowerCase()).join(" ");
  
  if (lowerKeywords.includes("aws") || lowerKeywords.includes("cloud") || lowerKeywords.includes("docker") || lowerKeywords.includes("devops")) {
    return MONETIZATION_CONFIG.offers.find((o) => o.category === "cloud") || MONETIZATION_CONFIG.offers[0];
  }
  if (lowerKeywords.includes("ai") || lowerKeywords.includes("ml") || lowerKeywords.includes("python") || lowerKeywords.includes("data") || lowerKeywords.includes("sql")) {
    return MONETIZATION_CONFIG.offers.find((o) => o.category === "data") || MONETIZATION_CONFIG.offers[0];
  }
  if (lowerKeywords.includes("react") || lowerKeywords.includes("node") || lowerKeywords.includes("frontend") || lowerKeywords.includes("backend")) {
    return MONETIZATION_CONFIG.offers.find((o) => o.category === "fullstack") || MONETIZATION_CONFIG.offers[0];
  }

  return MONETIZATION_CONFIG.offers[0];
}
