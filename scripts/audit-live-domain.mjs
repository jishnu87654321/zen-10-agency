import https from "https";
import http from "http";

const LIVE_DOMAIN = "https://zen10.in";

const ROUTES = [
  { path: "/", name: "Homepage" },
  { path: "/work", name: "Work Index" },
  { path: "/work/bk-overseas", name: "Case Study (BK Overseas)" },
  { path: "/motion", name: "Motion & Brand" },
  { path: "/studio", name: "Studio & FAQ" },
  { path: "/contact", name: "Contact" }
];

async function fetchUrl(urlStr, headers = {}, redirectCount = 0) {
  if (redirectCount > 5) return { status: 500, headers: {}, body: "", error: "Too many redirects" };
  return new Promise((resolve) => {
    const u = new URL(urlStr);
    const client = u.protocol === "https:" ? https : http;
    const req = client.request(u, {
      method: "GET",
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AntigravitySEOAudit/2.0",
        ...headers
      }
    }, (res) => {
      let body = "";
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const redirectUrl = new URL(res.headers.location, urlStr).toString();
        fetchUrl(redirectUrl, headers, redirectCount + 1).then(resolve);
        return;
      }
      res.on("data", (chunk) => (body += chunk));
      res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body, finalUrl: urlStr }));
    });
    req.on("error", (err) => resolve({ status: 0, headers: {}, body: "", error: err.message }));
    req.end();
  });
}

async function runLiveAudit() {
  console.log("========================================================");
  console.log("ZEN10 — LIVE DOMAIN DIRECT SEO/GEO/AEO AUDIT");
  console.log("Target Domain: https://zen10.in");
  console.log("========================================================\n");

  const results = {
    metadata: {},
    schemas: {},
    h1s: {},
    canonicals: {}
  };

  // 1. RAW HTML PER ROUTE
  console.log("--- 1.1 RAW HTML AUDIT PER ROUTE ---");
  for (const r of ROUTES) {
    const fullUrl = `${LIVE_DOMAIN}${r.path}`;
    const res = await fetchUrl(fullUrl);
    const html = res.body;

    // Title
    const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim() : "[MISSING]";
    results.metadata[r.path] = { title };

    // Description
    const descMatch = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i) ||
                      html.match(/<meta\s+content=["']([^"']+)["']\s+name=["']description["']/i);
    const desc = descMatch ? descMatch[1].trim() : "[MISSING]";
    results.metadata[r.path].description = desc;

    // Canonical
    const canonicalMatch = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i);
    const canonical = canonicalMatch ? canonicalMatch[1].trim() : "[MISSING]";
    results.canonicals[r.path] = canonical;

    // H1 count & text
    const h1Matches = Array.from(html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi));
    const h1Texts = h1Matches.map(m => m[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim());
    results.h1s[r.path] = { count: h1Matches.length, texts: h1Texts };

    // JSON-LD blocks
    const jsonLdRegex = /<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
    const schemas = [];
    let match;
    while ((match = jsonLdRegex.exec(html)) !== null) {
      try {
        const parsed = JSON.parse(match[1]);
        schemas.push(parsed);
      } catch (e) {
        schemas.push({ error: "INVALID_JSON", raw: match[1] });
      }
    }
    results.schemas[r.path] = schemas;

    console.log(`Route: ${r.path.padEnd(20)} | Status: ${res.status} | Title: "${title.slice(0, 30)}..." | H1 Count: ${h1Matches.length} | Schemas: ${schemas.length}`);
  }

  // 1.3 ROBOTS.TXT AND SITEMAP.XML
  console.log("\n--- 1.3 ROBOTS.TXT & SITEMAP.XML AUDIT ---");
  const robots = await fetchUrl(`${LIVE_DOMAIN}/robots.txt`);
  console.log(`[robots.txt] Status: ${robots.status}`);
  console.log(robots.body.trim());

  const sitemap = await fetchUrl(`${LIVE_DOMAIN}/sitemap.xml`);
  console.log(`\n[sitemap.xml] Status: ${sitemap.status}`);
  const sitemapUrls = (sitemap.body.match(/<loc>([^<]+)<\/loc>/g) || []).map(l => l.replace(/<\/?loc>/g, ""));
  console.log(`Sitemap Extracted URLs (${sitemapUrls.length}):`);
  for (const u of sitemapUrls) {
    const urlRes = await fetchUrl(u);
    console.log(`  - ${u} -> Status: ${urlRes.status}`);
  }

  // 1.4 LLMS.TXT
  console.log("\n--- 1.4 LLMS.TXT AUDIT ---");
  const llms = await fetchUrl(`${LIVE_DOMAIN}/llms.txt`);
  console.log(`[llms.txt] Status: ${llms.status}`);
  console.log(llms.body.trim());

  // 1.6 IMAGE ALT TEXT SAMPLE
  console.log("\n--- 1.6 IMAGE ALT TEXT SAMPLE (10 Samples) ---");
  const homeRes = await fetchUrl(`${LIVE_DOMAIN}/`);
  const workRes = await fetchUrl(`${LIVE_DOMAIN}/work`);
  const caseRes = await fetchUrl(`${LIVE_DOMAIN}/work/bk-overseas`);
  const combinedHtml = homeRes.body + workRes.body + caseRes.body;
  const imgMatches = Array.from(combinedHtml.matchAll(/<img[^>]+alt=["']([^"']*)["'][^>]*>/gi));
  const altSamples = imgMatches.slice(0, 10).map(m => m[1]);
  altSamples.forEach((alt, idx) => {
    console.log(`  [${idx + 1}] Alt: "${alt || "[EMPTY]"}"`);
  });

  // 1.7 AI CRAWLER ACCESS TEST
  console.log("\n--- 1.7 AI CRAWLER USER-AGENT ACCESS TEST ---");
  const crawlers = ["GPTBot", "ClaudeBot", "PerplexityBot", "OAI-SearchBot", "ChatGPT-User", "anthropic-ai", "Google-Extended", "CCBot", "Bingbot"];
  for (const bot of crawlers) {
    const botRes = await fetchUrl(`${LIVE_DOMAIN}/`, { "User-Agent": bot });
    console.log(`  Crawler User-Agent: ${bot.padEnd(20)} -> HTTP Status: ${botRes.status}`);
  }

  console.log("\n========================================================");
  console.log("LIVE AUDIT COMPLETED.");
  console.log("========================================================\n");
}

runLiveAudit();
