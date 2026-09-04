import https from 'https';
import http from 'http';
import { URL } from 'url';

async function fetchUrl(urlOrPath, headers = {}, maxRedirects = 5) {
  let currentUrl = urlOrPath.startsWith('http') ? urlOrPath : `https://zen10.in${urlOrPath}`;
  
  for (let i = 0; i <= maxRedirects; i++) {
    const parsed = new URL(currentUrl);
    const client = parsed.protocol === 'https:' ? https : http;
    
    const res = await new Promise((resolve, reject) => {
      const req = client.get(parsed, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          ...headers
        }
      }, (response) => {
        let data = '';
        response.on('data', chunk => data += chunk);
        response.on('end', () => resolve({
          statusCode: response.statusCode,
          headers: response.headers,
          body: data,
          url: currentUrl
        }));
      });
      req.on('error', reject);
    });

    if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
      currentUrl = new URL(res.headers.location, currentUrl).href;
      continue;
    }

    return res;
  }
  throw new Error('Too many redirects');
}

async function runAudit() {
  console.log('=====================================================');
  console.log(' ZEN10.IN LIVE AUDIT VERIFICATION (FRESH FETCHES)');
  console.log('=====================================================\n');

  // PART 1.1: Privacy vs Homepage Fix
  const home = await fetchUrl('/');
  const privacy = await fetchUrl('/privacy');
  const terms = await fetchUrl('/terms');

  const getTitle = (html) => {
    const m = html.match(/<title>([^<]*)<\/title>/i);
    return m ? m[0] : 'MISSING';
  };

  const getMetaRobots = (html) => {
    const m = html.match(/<meta\s+name=["']robots["'][^>]*content=["']([^"']*)["'][^>]*>/i) ||
              html.match(/<meta\s+content=["']([^"']*)["'][^>]*name=["']robots["'][^>]*>/i);
    return m ? m[0] : 'NONE';
  };

  const getWordCount = (html) => {
    return html
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/&[a-z0-9#]+;/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .split(' ')
      .filter(Boolean).length;
  };

  console.log('--- 1.1 PRIVACY VS HOMEPAGE FIX ---');
  console.log('1. Homepage title:');
  console.log('   ', getTitle(home.body));
  console.log('2. Privacy title:');
  console.log('   ', getTitle(privacy.body));
  console.log('3. Terms title:');
  console.log('   ', getTitle(terms.body));
  console.log('4. Privacy robots:');
  console.log('   ', getMetaRobots(privacy.body));
  console.log('5. Terms robots:');
  console.log('   ', getMetaRobots(terms.body));
  console.log('6. Word-count gap:');
  console.log(`    Homepage words: ${getWordCount(home.body)} | Privacy words: ${getWordCount(privacy.body)}`);
  
  console.log('7. Homepage content in raw HTML:');
  const homeHasH1 = home.body.includes('We design websites that make other agencies nervous');
  const homeHasLead = home.body.includes('Web design, motion, and digital identity for businesses');
  const services = [
    'Web Design & Development',
    'Motion & Interactive Experience',
    'Brand Identity & Design Systems'
  ].map(s => ({ service: s, present: home.body.includes(s) }));
  console.log(`    Headline present: ${homeHasH1}`);
  console.log(`    Lead paragraph present: ${homeHasLead}`);
  console.log(`    Services present:`, services);

  // PART 1.2: Sitewide Duplicate-Title Sweep
  console.log('\n--- 1.2 SITEWIDE DUPLICATE-TITLE SWEEP ---');
  const routesToTest = [
    '/',
    '/work',
    '/motion',
    '/studio',
    '/contact',
    '/privacy',
    '/terms',
    '/work/bk-overseas',
    '/work/melius-overseas',
    '/work/kadai'
  ];

  const routeTitles = new Map();
  for (const route of routesToTest) {
    const res = await fetchUrl(route);
    const titleTag = getTitle(res.body);
    routeTitles.set(route, { status: res.statusCode, title: titleTag });
    console.log(`    ${route.padEnd(25)} -> ${titleTag} [HTTP ${res.statusCode}]`);
  }

  // PART 1.3: Structured Data
  console.log('\n--- 1.3 STRUCTURED DATA ---');
  const extractJsonLd = (html) => {
    const matches = [...html.matchAll(/<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/gi)];
    return matches.map(m => {
      try {
        return JSON.parse(m[1]);
      } catch (e) {
        return { parseError: e.message, raw: m[1] };
      }
    });
  };

  const homeSchemas = extractJsonLd(home.body);
  console.log('8 & 9. Home Schemas:');
  console.log(JSON.stringify(homeSchemas, null, 2));

  const studioRes = await fetchUrl('/studio');
  const studioSchemas = extractJsonLd(studioRes.body);
  console.log('\n10 & 13. Studio Schemas (FAQ & Services):');
  console.log(JSON.stringify(studioSchemas, null, 2));

  const caseStudyRes = await fetchUrl('/work/bk-overseas');
  const caseStudySchemas = extractJsonLd(caseStudyRes.body);
  console.log('\n11 & 12. Case Study Schemas (/work/bk-overseas):');
  console.log(JSON.stringify(caseStudySchemas, null, 2));

  // PART 1.4: Crawl Infrastructure
  console.log('\n--- 1.4 CRAWL INFRASTRUCTURE ---');
  const robotsRes = await fetchUrl('/robots.txt');
  console.log('15. robots.txt [HTTP ' + robotsRes.statusCode + ']:\n' + robotsRes.body);

  const sitemapRes = await fetchUrl('/sitemap.xml');
  console.log('\n16. sitemap.xml [HTTP ' + sitemapRes.statusCode + ']:\n' + sitemapRes.body);

  // Test every URL listed in sitemap
  const sitemapUrls = [...sitemapRes.body.matchAll(/<loc>([^<]+)<\/loc>/gi)].map(m => m[1]);
  console.log(`\nSitemap URLs test (${sitemapUrls.length} found):`);
  for (const u of sitemapUrls) {
    const r = await fetchUrl(u);
    console.log(`    ${u} -> HTTP ${r.statusCode}`);
  }

  const llmsRes = await fetchUrl('/llms.txt');
  console.log('\n17. llms.txt [HTTP ' + llmsRes.statusCode + ', length ' + llmsRes.body.length + ']:\n' + llmsRes.body);

  // Test bots
  console.log('\nBot User-Agent tests against root /:');
  const bots = ['GPTBot', 'ClaudeBot', 'PerplexityBot', 'OAI-SearchBot', 'Google-Extended', 'CCBot', 'Bingbot'];
  for (const bot of bots) {
    const res = await fetchUrl('/', { 'User-Agent': bot });
    console.log(`    ${bot.padEnd(20)} -> HTTP ${res.statusCode}`);
  }

  // PART 1.5 & PART 2: Content Quality, Nav, Links, Sitemap Priority, Breadcrumbs
  console.log('\n--- PART 1.5 & PART 2 (CONTENT & ORDER) ---');
  
  // 21. Image alt sample
  const homeImages = [...home.body.matchAll(/<img\b([^>]*)>/gi)].map(m => m[0]);
  console.log(`21. Image alt sample (found ${homeImages.length} <img> tags on homepage):`);
  homeImages.slice(0, 10).forEach((img, idx) => {
    const altMatch = img.match(/alt=["']([^"']*)["']/i);
    const srcMatch = img.match(/src=["']([^"']*)["']/i);
    console.log(`    [${idx+1}] alt="${altMatch ? altMatch[1] : 'MISSING'}" src="${srcMatch ? srcMatch[1] : 'N/A'}"`);
  });

  // 22. Heading hierarchy on all routes
  console.log('\n22. Headings on routes:');
  for (const route of routesToTest) {
    const res = await fetchUrl(route);
    const h1s = [...res.body.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map(m => m[1].replace(/<[^>]*>/g, '').trim());
    console.log(`    ${route.padEnd(25)} -> H1 count: ${h1s.length} | Text: "${h1s.join(' | ')}"`);
  }

  // 24. Header nav order
  console.log('\n24. Header nav links:');
  const navSection = home.body.match(/<nav\b[^>]*>([\s\S]*?)<\/nav>/i);
  if (navSection) {
    const links = [...navSection[0].matchAll(/<a\b[^>]*href=["']([^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi)]
      .map(m => ({ href: m[1], text: m[2].replace(/<[^>]*>/g, '').trim() }))
      .filter(l => l.text);
    console.log('    Header nav links in order:', links);
  } else {
    console.log('    No <nav> container found directly, searching all header links:');
  }

  // 25 & 26. Homepage internal links in order of appearance
  console.log('\n25 & 26. Homepage internal links in order of appearance:');
  const allHomeLinks = [...home.body.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)]
    .map(m => ({ href: m[1], text: m[2].replace(/<[^>]*>/g, '').trim() }))
    .filter(l => l.text && !l.href.startsWith('#') && !l.href.startsWith('mailto') && !l.href.startsWith('tel') && !l.href.startsWith('http'));
  allHomeLinks.forEach((l, idx) => console.log(`    ${idx+1}. href="${l.href}" text="${l.text}"`));

  // 27. Sitemap priority values
  console.log('\n27. Sitemap priority values:');
  const urlBlocks = [...sitemapRes.body.matchAll(/<url>([\s\S]*?)<\/url>/gi)];
  urlBlocks.forEach(block => {
    const loc = block[1].match(/<loc>([^<]+)<\/loc>/)?.[1];
    const priority = block[1].match(/<priority>([^<]+)<\/priority>/)?.[1];
    console.log(`    ${loc} -> priority: ${priority}`);
  });

  // 28. BreadcrumbList hierarchy in inner routes
  console.log('\n28. BreadcrumbList schemas:');
  const breadcrumbRoutes = ['/work', '/studio', '/motion', '/contact', '/work/bk-overseas'];
  for (const r of breadcrumbRoutes) {
    const res = await fetchUrl(r);
    const schemas = extractJsonLd(res.body);
    const bc = schemas.find(s => s['@type'] === 'BreadcrumbList');
    console.log(`    ${r.padEnd(25)} -> BreadcrumbList:`, bc ? JSON.stringify(bc.itemListElement) : 'NONE');
  }
}

runAudit().catch(console.error);
