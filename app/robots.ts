import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const privateRoutes = [
    "/dashboard",
    "/dashboard/",
    "/api/",
    "/admin",
    "/admin/",
    "/checkout/",
    "/account/",
    "/login",
    "/signup",
    "/settings",
    "/results/",
    "/share/",
  ];

  const aiAndSearchCrawlers = [
    "Googlebot",
    "Google-Extended",
    "GoogleOther",
    "Bingbot",
    "GPTBot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "PerplexityBot",
    "Perplexity-User",
    "ClaudeBot",
    "Claude-Web",
    "anthropic-ai",
    "Applebot",
    "Applebot-Extended",
    "DuckAssistBot",
    "Meta-ExternalAgent",
    "YouBot",
    "cohere-ai",
    "Amazonbot",
    "CCBot",
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: privateRoutes,
      },
      {
        userAgent: "Mediapartners-Google",
        allow: "/",
      },
      ...aiAndSearchCrawlers.map((userAgent) => ({
        userAgent,
        allow: "/",
        disallow: privateRoutes,
      })),
    ],
    host: "https://www.vayloai.online",
    sitemap: "https://www.vayloai.online/sitemap.xml",
  };
}
