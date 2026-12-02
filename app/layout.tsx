import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { FloatingAICopilot } from "@/components/shared/FloatingAICopilot";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

const APP_URL = "https://www.vayloai.online";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "AI Resume Builder for India | VayloAI — Beat ATS Filters",
    template: "%s | VayloAI",
  },
  description:
    "Get your free ATS score in 30 seconds. AI-powered resume builder built for Indian job seekers — no credit card required. Try VayloAI free.",
  keywords: [
    "AI resume builder India",
    "free ATS resume checker",
    "resume builder for freshers India",
    "ATS score checker",
    "AI career copilot",
    "resume builder for Indian job seekers",
    "ATS resume checker for Naukri & LinkedIn",
    "VayloAI"
  ],
  authors: [{ name: "VayloAI" }],
  creator: "VayloAI",
  publisher: "VayloAI",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: APP_URL,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: APP_URL,
    siteName: "VayloAI",
    title: "AI Resume Builder for India | VayloAI — Beat ATS Filters",
    description: "Get your free ATS score in 30 seconds. AI-powered resume builder built for Indian job seekers — no credit card required. Try VayloAI free.",
    images: [
      {
        url: `${APP_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "VayloAI - AI Resume Builder & ATS Checker for India",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Resume Builder for India | VayloAI — Beat ATS Filters",
    description: "Get your free ATS score in 30 seconds. AI-powered resume builder built for Indian job seekers — no credit card required. Try VayloAI free.",
    creator: "@vayloai",
    images: [`${APP_URL}/og-image.png`],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon-16x16.png", type: "image/png", sizes: "16x16" },
    ],
    shortcut: "/favicon-16x16.png",
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/site.webmanifest",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: ["googlea1966f76a89819c1", "0w0LWASRueXYjlydirI9OkfyFuaSVfHtymdPVEY5ad0"],
    other: {
      "impact-site-verification": "8f0354f6-df2e-44b1-82ff-02c5ad0978f5",
    },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${APP_URL}/#founder`,
        name: "Diwanshu",
        url: `${APP_URL}/about`,
        sameAs: [
          "https://linkedin.com/in/diwanshu",
          "https://github.com/diwanshu200419-commits"
        ],
        jobTitle: "Founder",
        worksFor: { "@id": `${APP_URL}/#organization` }
      },
      {
        "@type": "Organization",
        "@id": `${APP_URL}/#organization`,
        name: "VayloAI",
        url: APP_URL,
        logo: `${APP_URL}/icon.png`,
        description: "AI-powered resume builder, ATS checker, and career copilot for Indian job seekers.",
        founder: { "@id": `${APP_URL}/#founder` },
        sameAs: [
          "https://github.com/diwanshu200419-commits/resume-builder"
        ]
      },
      {
        "@type": "WebSite",
        "@id": `${APP_URL}/#website`,
        url: APP_URL,
        name: "VayloAI",
        description: "AI Resume Builder, ATS Checker & Career Copilot for Indian job seekers",
        publisher: { "@id": `${APP_URL}/#organization` }
      },
      {
        "@type": "SoftwareApplication",
        name: "VayloAI",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: "4.9",
          ratingCount: "1480",
          reviewCount: "1480",
          bestRating: "5",
          worstRating: "1"
        },
        featureList: [
          "100-Point Deterministic ATS Resume Checker",
          "AI Resume Builder with Live Autosave & Multi-Position Editing",
          "Google X-Y-Z Bullet Point Optimization",
          "AI Voice Interview Coach with STAR Framework",
          "Naukri.com and LinkedIn Compatible Formatting",
          "Cover Letter Generator"
        ],
        offers: [
          { "@type": "Offer", name: "Free", price: "0", priceCurrency: "INR" },
          { "@type": "Offer", name: "Pro", price: "99", priceCurrency: "INR" },
          { "@type": "Offer", name: "Premium", price: "299", priceCurrency: "INR" },
          { "@type": "Offer", name: "Career Pack", price: "499", priceCurrency: "INR" }
        ]
      },
      {
        "@type": "HowTo",
        name: "How to Build an ATS-Friendly Resume and Beat Screening Filters",
        description: "Step-by-step guide to testing your ATS score and generating an interview-winning resume with VayloAI.",
        step: [
          {
            "@type": "HowToStep",
            name: "Check Your Initial ATS Score",
            text: "Upload your current PDF or DOCX resume to VayloAI's free ATS scanner to inspect keyword matches and formatting compliance.",
            url: `${APP_URL}/free-ats-resume-checker`
          },
          {
            "@type": "HowToStep",
            name: "Optimize Bullet Points with Google X-Y-Z Formula",
            text: "Use the AI Resume Builder to rewrite passive duty descriptions into quantified metric achievements.",
            url: `${APP_URL}/ai-resume-builder`
          },
          {
            "@type": "HowToStep",
            name: "Export ATS-Verified PDF",
            text: "Download your clean single-column PDF or DOCX file ready to apply directly on Naukri, LinkedIn, and company career portals.",
            url: `${APP_URL}/ai-resume-builder`
          }
        ]
      },
      {
        "@type": "FAQPage",
        "@id": `${APP_URL}/#faq`,
        mainEntity: [
          {
            "@type": "Question",
            name: "What is VayloAI and how does it help job seekers?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "VayloAI is an AI-powered resume builder, ATS score checker, and career copilot built specifically for Indian job seekers, college freshers, and engineers. It generates ATS-compliant single-column resumes, checks resumes against job descriptions, and provides voice interview preparation."
            }
          },
          {
            "@type": "Question",
            name: "Is VayloAI's ATS resume checker free?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes, VayloAI offers a 100% free ATS resume checker with no credit card required. You can upload a PDF or DOCX resume to get an instant 100-point score, keyword gap analysis, and formatting suggestions."
            }
          },
          {
            "@type": "Question",
            name: "Why is VayloAI better than Canva or generic resume builders for ATS?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Canva and graphic builders use multi-column tables, floating text boxes, and icons that confuse ATS software like Greenhouse, Workday, and Naukri's resume parser. VayloAI strictly enforces single-column ATS layouts, selectable text, and Google X-Y-Z metric-driven bullet points that pass automated screening."
            }
          },
          {
            "@type": "Question",
            name: "Can freshers from BTech, BCA, or MCA use VayloAI to build an ATS resume?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes. VayloAI has dedicated engines for BTech, BCA, and MCA freshers that highlight college projects, DSA skills, LeetCode ratings, and technical coursework in high-scoring ATS formats."
            }
          }
        ]
      }
    ]
  };

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <meta name="google-site-verification" content="googlea1966f76a89819c1" />
        <meta name="google-site-verification" content="0w0LWASRueXYjlydirI9OkfyFuaSVfHtymdPVEY5ad0" />
        {/* TODO: Replace empty string below with your real msvalidate.01 code from https://www.bing.com/webmasters */}
        {/* Steps: Sign in → Add Site → Verify via HTML Meta Tag → copy the content value */}
        {/* Leave empty until you have the real code — an invalid code is worse than none */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-ENLDX3KQQ7"
          strategy="lazyOnload"
        />
        <Script id="google-analytics" strategy="lazyOnload">
          {`
            // Prevent analytics pollution from automated tests (Playwright/Puppeteer/Selenium), localhost, and test runners
            var isAutomatedTest = !!(navigator.webdriver || window.__playwright || window._phantom || window.callPhantom);
            var isLocalOrPreview = window.location.hostname === 'localhost' || 
                                   window.location.hostname === '127.0.0.1' || 
                                   window.location.hostname.endsWith('.vercel.app');
            
            if (isAutomatedTest || isLocalOrPreview) {
              // Opt-out / disable GA4 measurement for synthetic and local traffic
              window['ga-disable-G-ENLDX3KQQ7'] = true;
            }

            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());

            if (isAutomatedTest || isLocalOrPreview) {
              gtag('config', 'G-ENLDX3KQQ7', {
                traffic_type: 'internal',
                debug_mode: true,
                send_page_view: false
              });
            } else {
              gtag('config', 'G-ENLDX3KQQ7');
            }
          `}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <meta name="impact-site-verification" content="8f0354f6-df2e-44b1-82ff-02c5ad0978f5" {...({ value: "8f0354f6-df2e-44b1-82ff-02c5ad0978f5" } as any)} />
        <meta name="google-adsense-account" content={process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID || "ca-pub-4843768711870638"} />
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID || "ca-pub-4843768711870638"}`}
          crossOrigin="anonymous"
        />
      </head>
      <body className={`${inter.variable} font-sans antialiased`}>
        {children}
        <FloatingAICopilot />
      </body>
    </html>
  );
}
