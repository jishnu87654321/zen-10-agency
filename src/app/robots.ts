import { MetadataRoute } from "next";

// AI crawler allow-list (Part 5.1). If the site ever sits behind Cloudflare
// or another WAF, its bot-management / "AI Crawl Control" settings must
// allow these same user agents — a correct robots.txt behind a CDN that
// silently blocks them achieves nothing. Verify at the infrastructure
// level, not just here.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
      { userAgent: "GPTBot", allow: "/", disallow: ["/admin", "/api/"] }, // OpenAI training + browsing
      { userAgent: "OAI-SearchBot", allow: "/", disallow: ["/admin", "/api/"] }, // ChatGPT search
      { userAgent: "ChatGPT-User", allow: "/", disallow: ["/admin", "/api/"] }, // live ChatGPT fetch
      { userAgent: "ClaudeBot", allow: "/", disallow: ["/admin", "/api/"] }, // Anthropic
      { userAgent: "anthropic-ai", allow: "/", disallow: ["/admin", "/api/"] },
      { userAgent: "PerplexityBot", allow: "/", disallow: ["/admin", "/api/"] }, // Perplexity
      { userAgent: "Google-Extended", allow: "/", disallow: ["/admin", "/api/"] }, // Gemini / AI Overviews
      { userAgent: "CCBot", allow: "/", disallow: ["/admin", "/api/"] }, // Common Crawl
      { userAgent: "Bingbot", allow: "/", disallow: ["/admin", "/api/"] }, // feeds Copilot
    ],
    sitemap: "https://zen10.in/sitemap.xml",
    host: "https://zen10.in",
  };
}
