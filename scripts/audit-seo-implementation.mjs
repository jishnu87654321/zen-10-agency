import http from "http";

const BASE_URL = "http://localhost:3000";

const ROUTES = [
  { path: "/", name: "Homepage" },
  { path: "/work", name: "Work Index" },
  { path: "/work/bk-overseas", name: "Case Study (BK Overseas)" },
  { path: "/motion", name: "Motion & Graphics" },
  { path: "/studio", name: "Studio & FAQ" },
  { path: "/contact", name: "Contact & Brief" }
];

async function fetchRaw(urlPath, headers = {}) {
  return new Promise((resolve) => {
    const url = new URL(urlPath, BASE_URL);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AntigravitySEOAudit/1.0",
        ...headers
      }
    };

    http.get(options, (res) => {
      let body = "";
      res.on("data", (chunk) => (body += chunk));
      res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body }));
    }).on("error", (err) => resolve({ status: 0, headers: {}, body: "", error: err.message }));
  });
}

async function runAudit() {
  console.log("========================================================");
  console.log("ZEN10 — INDEPENDENT SEO / GEO / AEO IMPLEMENTATION AUDIT");
  console.log("Environment Tested: Local Production Build (http://localhost:3000)");
  console.log("========================================================\n");

  const reportData = {
    titles: {},
    descriptions: {},
    schemas: {},
    h1s: {},
    canonicals: {},
    rawHtmlPass: true
  };

  // --- STEP 1 & 8: RAW HTML METADATA & HEADING HIERARCHY ---
  console.log("--- STEP 1 & STEP 8: RAW HTML METADATA & H1 CHECK ---");
  for (const r of ROUTES) {
    const res = await fetchRaw(r.path);
    const html = res.body;

    // Title
    const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim() : "[MISSING]";
    reportData.titles[r.path] = title;

    // Description
    const descMatch = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i) ||
                      html.match(/<meta\s+content=["']([^"']+)["']\s+name=["']description["']/i);
    const desc = descMatch ? descMatch[1].trim() : "[MISSING]";
    reportData.descriptions[r.path] = desc;

    // Canonical
    const canonicalMatch = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i);
    const canonical = canonicalMatch ? canonicalMatch[1].trim() : "[MISSING]";
    reportData.canonicals[r.path] = canonical;

    // H1 count
    const h1Matches = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/gi) || [];
    reportData.h1s[r.path] = { count: h1Matches.length, text: h1Matches.map(h => h.replace(/<[^>]+>/g, "").trim()) };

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
    reportData.schemas[r.path] = schemas;

    console.log(`Route: ${r.path.padEnd(20)} | Title: "${title.slice(0, 35)}..." | H1 Count: ${h1Matches.length} | JSON-LD Blocks: ${schemas.length}`);
  }

  // --- STEP 4: ROBOTS.TXT AND SITEMAP.XML ---
  console.log("\n--- STEP 4: ROBOTS.TXT AND SITEMAP.XML ---");
  const robotsRes = await fetchRaw("/robots.txt");
  console.log(`[robots.txt] Status: ${robotsRes.status}`);
  console.log(robotsRes.body.trim());

  const sitemapRes = await fetchRaw("/sitemap.xml");
  console.log(`\n[sitemap.xml] Status: ${sitemapRes.status}`);
  const sitemapUrls = (sitemapRes.body.match(/<loc>([^<]+)<\/loc>/g) || []).map(l => l.replace(/<\/?loc>/g, ""));
  console.log(`Extracted Sitemap URLs (${sitemapUrls.length}):`);
  sitemapUrls.forEach(u => console.log(`  - ${u}`));

  // --- STEP 5: LLMS.TXT ---
  console.log("\n--- STEP 5: LLMS.TXT ---");
  const llmsRes = await fetchRaw("/llms.txt");
  console.log(`[llms.txt] Status: ${llmsRes.status}`);
  console.log(llmsRes.body.trim());

  // --- STEP 7: IMAGE ALT TEXT SAMPLE ---
  console.log("\n--- STEP 7: IMAGE ALT TEXT SAMPLE (10 Samples) ---");
  const homeRes = await fetchRaw("/");
  const workRes = await fetchRaw("/work");
  const caseRes = await fetchRaw("/work/bk-overseas");
  const combinedHtml = homeRes.body + workRes.body + caseRes.body;
  const imgMatches = Array.from(combinedHtml.matchAll(/<img[^>]+alt=["']([^"']*)["'][^>]*>/gi));
  const altSamples = imgMatches.slice(0, 10).map(m => m[1]);
  altSamples.forEach((alt, idx) => {
    console.log(`  [${idx + 1}] Alt: "${alt || "[EMPTY]"}"`);
  });

  // --- STEP 9: USER-AGENT SPOOFING CHECK ---
  console.log("\n--- STEP 9: AI CRAWLER USER-AGENT SPOOFING CHECK ---");
  const gptBot = await fetchRaw("/", { "User-Agent": "GPTBot/1.0" });
  const claudeBot = await fetchRaw("/", { "User-Agent": "ClaudeBot/1.0" });
  console.log(`  GPTBot User-Agent HTTP Code: ${gptBot.status}`);
  console.log(`  ClaudeBot User-Agent HTTP Code: ${claudeBot.status}`);

  console.log("\n========================================================");
  console.log("AUDIT COMPLETE — Detailed findings logged.");
  console.log("========================================================\n");
}

runAudit();
