import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css";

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
    default: "VayloAI — AI Resume Builder, Free ATS Checker & Global AI Guides",
    template: "%s | VayloAI",
  },
  description:
    "Free 100-point ATS resume checker, AI resume builder, STAR interview coach, and deep research guides on AI tools, software engineering, and system design for global tech careers.",
  keywords: [
    "AI resume builder",
    "free ATS resume checker",
    "ATS score checker online",
    "resume score checker",
    "ATS resume optimizer",
    "Workday Greenhouse Lever ATS checker",
    "AI interview coach",
    "technical interview preparation",
    "best AI tools",
    "ChatGPT vs Claude vs Gemini",
    "best AI coding assistants",
    "Zapier vs Make vs n8n",
    "AI agent guide",
    "software engineering guides",
    "system design interview questions",
    "generative engine optimization GEO",
    "answer engine optimization AEO",
    "AI resume builder India",
    "VayloAI",
  ],
  authors: [{ name: "VayloAI", url: `${APP_URL}/about` }],
  creator: "VayloAI",
  publisher: "VayloAI",
  category: "Technology",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: APP_URL,
    languages: {
      en: APP_URL,
      "x-default": APP_URL,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: APP_URL,
    siteName: "VayloAI",
    title: "VayloAI — AI Resume Builder, Free ATS Checker & Global AI Guides",
    description:
      "Free 100-point ATS resume checker, AI resume builder, STAR interview coach, and research-backed guides on AI tools, software engineering, and system design.",
    images: [
      {
        url: `${APP_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "VayloAI - AI Resume Builder, Free ATS Checker & Technology Publication",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "VayloAI — AI Resume Builder, Free ATS Checker & Global AI Guides",
    description:
      "Free 100-point ATS resume checker, AI resume builder, STAR interview coach, and practical guides on AI tools and software engineering.",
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
      "msvalidate.01": "23EE7F42D449BE71B61444F75105FE39",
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
        logo: {
          "@type": "ImageObject",
          url: `${APP_URL}/icon.png`,
          width: 512,
          height: 512,
        },
        description:
          "Global AI career platform and technology publication providing deterministic ATS resume scoring, AI resume building, technical interview prep, and AI tools analysis.",
        founder: { "@id": `${APP_URL}/#founder` },
        areaServed: ["Worldwide", "US", "IN", "GB", "CA", "DE", "SG", "AU"],
        knowsAbout: [
          "Applicant Tracking Systems (ATS)",
          "Artificial Intelligence Tools",
          "Large Language Models",
          "Software Engineering",
          "System Design",
          "Workflow Automation",
          "Technical Interview Preparation",
          "Generative Engine Optimization (GEO)",
          "Answer Engine Optimization (AEO)",
        ],
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer support",
          email: "diwanshu200419@gmail.com",
          availableLanguage: ["English"],
        },
        sameAs: [
          `${APP_URL}/about`,
          `${APP_URL}/editorial-policy`,
          "https://github.com/diwanshu200419-commits/resume-builder",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${APP_URL}/#website`,
        url: APP_URL,
        name: "VayloAI",
        inLanguage: "en",
        description:
          "AI Resume Builder, 100-Point ATS Score Checker, Career Copilot & Global Technology Publication",
        publisher: { "@id": `${APP_URL}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${APP_URL}/blog?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      }
    ]
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('vaylo-theme');if(t==='dark'){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}}catch(e){}})();`,
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <meta name="google-site-verification" content="googlea1966f76a89819c1" />
        <meta name="google-site-verification" content="0w0LWASRueXYjlydirI9OkfyFuaSVfHtymdPVEY5ad0" />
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
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-ENLDX3KQQ7"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            // Prevent analytics pollution from automated tests (Playwright/Puppeteer/Selenium), localhost, and preview runners
            var isAutomatedTest = !!(navigator.webdriver || window.__playwright || window._phantom || window.callPhantom);
            var isLocalOrPreview = window.location.hostname === 'localhost' || 
                                   window.location.hostname === '127.0.0.1' || 
                                   window.location.hostname.endsWith('.vercel.app');
            
            if (isAutomatedTest || isLocalOrPreview) {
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
        {children}
      </body>
    </html>
  );
}
