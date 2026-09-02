import { MetadataRoute } from "next";

// AI crawler allow-list (Part 5.1). If the site ever sits behind Cloudflare
// or another WAF, its bot-management / "AI Crawl Control" settings must
// allow these same user agents — a correct robots.txt behind a CDN that
// silently blocks them achieves nothing. Verify at the infrastructure
// level, not just here.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: "GPTBot", allow: "/" }, // OpenAI training + browsing
      { userAgent: "OAI-SearchBot", allow: "/" }, // ChatGPT search
      { userAgent: "ChatGPT-User", allow: "/" }, // live ChatGPT fetch
      { userAgent: "ClaudeBot", allow: "/" }, // Anthropic
      { userAgent: "anthropic-ai", allow: "/" },
      { userAgent: "PerplexityBot", allow: "/" }, // Perplexity
      { userAgent: "Google-Extended", allow: "/" }, // Gemini / AI Overviews
      { userAgent: "CCBot", allow: "/" }, // Common Crawl
      { userAgent: "Bingbot", allow: "/" }, // feeds Copilot
    ],
    sitemap: "https://zen10.in/sitemap.xml",
    host: "https://zen10.in",
  };
}
