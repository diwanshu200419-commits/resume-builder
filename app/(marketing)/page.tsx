import dynamic from "next/dynamic";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { Hero } from "@/components/landing/Hero";
import { SocialProof } from "@/components/landing/SocialProof";
import { Metrics } from "@/components/landing/Metrics";
import { Features } from "@/components/landing/Features";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { RoleGuideLinks } from "@/components/landing/RoleGuideLinks";
import { BeforeAfterDemo } from "@/components/landing/BeforeAfterDemo";
import { Testimonials } from "@/components/landing/Testimonials";
import { GeoFactSheet } from "@/components/landing/GeoFactSheet";
import { Pricing } from "@/components/landing/Pricing";
import { FAQSection } from "@/components/landing/FAQSection";
import { CTABanner } from "@/components/landing/CTABanner";

const FloatingAICopilot = dynamic(
  () => import("@/components/shared/FloatingAICopilot").then((m) => m.FloatingAICopilot),
  { ssr: false }
);

const APP_URL = "https://www.vayloai.online";

export default function LandingPage() {
  const productJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${APP_URL}/#webpage`,
        url: APP_URL,
        name: "VayloAI — AI Resume Builder, Free ATS Checker & Career Copilot",
        inLanguage: "en",
        isPartOf: { "@id": `${APP_URL}/#website` },
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", "h2"],
        },
      },
      {
        "@type": "SoftwareApplication",
        name: "VayloAI",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        inLanguage: "en",
        url: APP_URL,
        featureList: [
          "100-Point Deterministic ATS Resume Checker",
          "AI Resume Builder with Live Autosave & Multi-Position Editing",
          "Google X-Y-Z Bullet Point Optimization",
          "Workday, Greenhouse, Lever, iCIMS & Naukri Parser Compatibility",
          "AI Voice Interview Coach with STAR Framework",
          "Cover Letter Generator & Portfolio Studio",
        ],
        offers: [
          { "@type": "Offer", name: "Free", price: "0", priceCurrency: "INR" },
          { "@type": "Offer", name: "Pro", price: "99", priceCurrency: "INR" },
          { "@type": "Offer", name: "Premium", price: "299", priceCurrency: "INR" },
          { "@type": "Offer", name: "Career Pack", price: "499", priceCurrency: "INR" },
        ],
      },
      {
        "@type": "HowTo",
        name: "How to Build an ATS-Friendly Resume and Beat Screening Filters",
        description:
          "Step-by-step guide to testing your ATS score and generating an interview-winning resume with VayloAI.",
        step: [
          {
            "@type": "HowToStep",
            name: "Check Your Initial ATS Score",
            text: "Upload your current PDF or DOCX resume to VayloAI's free ATS scanner to inspect keyword matches and formatting compliance.",
            url: `${APP_URL}/free-ats-resume-checker`,
          },
          {
            "@type": "HowToStep",
            name: "Optimize Bullet Points with Google X-Y-Z Formula",
            text: "Use the AI Resume Builder to rewrite passive duty descriptions into quantified metric achievements.",
            url: `${APP_URL}/ai-resume-builder`,
          },
          {
            "@type": "HowToStep",
            name: "Export ATS-Verified PDF",
            text: "Download your clean single-column PDF or DOCX file ready to apply directly on Naukri, LinkedIn, and company career portals.",
            url: `${APP_URL}/ai-resume-builder`,
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <Navbar />
      <main>
        <Hero />
        <SocialProof />
        <Metrics />
        <Features />
        <HowItWorks />
        <RoleGuideLinks />
        <BeforeAfterDemo />
        <Testimonials />
        <GeoFactSheet />
        <Pricing />
        <FAQSection />
        <CTABanner />
      </main>
      <Footer />
      <FloatingAICopilot />
    </div>
  );
}
