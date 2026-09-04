import https from 'https';
import { URL } from 'url';

async function fetchUrl(urlOrPath, headers = {}) {
  let currentUrl = urlOrPath.startsWith('http') ? urlOrPath : `https://zen10.in${urlOrPath}`;
  for (let i = 0; i < 5; i++) {
    const parsed = new URL(currentUrl);
    const res = await new Promise((resolve, reject) => {
      https.get(parsed, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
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
      }).on('error', reject);
    });

    if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
      currentUrl = new URL(res.headers.location, currentUrl).href;
      continue;
    }
    return res;
  }
}

async function runDetailed() {
  const home = await fetchUrl('/');
  const privacy = await fetchUrl('/privacy');
  const terms = await fetchUrl('/terms');
  const studio = await fetchUrl('/studio');
  const work = await fetchUrl('/work');
  const motion = await fetchUrl('/motion');
  const contact = await fetchUrl('/contact');
  const bk = await fetchUrl('/work/bk-overseas');
  const melius = await fetchUrl('/work/melius-overseas');
  const kadai = await fetchUrl('/work/kadai');

  const extractTitle = (html) => html.match(/<title>([^<]*)<\/title>/i)?.[0] || 'NONE';
  const extractSchemas = (html) => [...html.matchAll(/<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/gi)].map(m => {
    try { return JSON.parse(m[1]); } catch (e) { return null; }
  }).filter(Boolean);

  console.log('--- TITLES ---');
  console.log('1. Home:', extractTitle(home.body));
  console.log('2. Privacy:', extractTitle(privacy.body));
  console.log('3. Terms:', extractTitle(terms.body));
  console.log('Work:', extractTitle(work.body));
  console.log('Motion:', extractTitle(motion.body));
  console.log('Studio:', extractTitle(studio.body));
  console.log('Contact:', extractTitle(contact.body));
  console.log('BK Overseas:', extractTitle(bk.body));
  console.log('Melius:', extractTitle(melius.body));
  console.log('Kadai:', extractTitle(kadai.body));

  console.log('\n--- NOINDEX META ---');
  console.log('Privacy robots meta:', privacy.body.match(/<meta[^>]*robots[^>]*>/i)?.[0] || 'NONE');
  console.log('Terms robots meta:', terms.body.match(/<meta[^>]*robots[^>]*>/i)?.[0] || 'NONE');

  const countWords = (html) => html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim().split(' ').filter(Boolean).length;

  console.log('\n--- WORD COUNT ---');
  console.log('Homepage word count:', countWords(home.body));
  console.log('Privacy word count:', countWords(privacy.body));
  console.log('Terms word count:', countWords(terms.body));

  console.log('\n--- HOME SCHEMAS ---');
  const homeSchemas = extractSchemas(home.body);
  homeSchemas.forEach((s, idx) => console.log(`Home Schema [${idx}]:`, JSON.stringify(s, null, 2)));

  console.log('\n--- STUDIO SCHEMAS ---');
  const studioSchemas = extractSchemas(studio.body);
  studioSchemas.forEach((s, idx) => console.log(`Studio Schema [${idx}]:`, JSON.stringify(s, null, 2)));

  console.log('\n--- WORK SLUG SCHEMAS ---');
  const bkSchemas = extractSchemas(bk.body);
  bkSchemas.forEach((s, idx) => console.log(`BK Schema [${idx}]:`, JSON.stringify(s, null, 2)));

  // Check FAQ visibility on Studio page
  console.log('\n--- FAQ SECTION ON STUDIO ---');
  const hasFaqHeading = studio.body.includes('Frequently Asked Questions') || studio.body.includes('FAQ') || studio.body.includes('Frequently asked');
  console.log('Studio has visible FAQ in raw HTML:', hasFaqHeading);
  
  // Extract FAQ questions from Studio schema vs body
  const faqSchema = studioSchemas.find(s => s['@type'] === 'FAQPage');
  if (faqSchema) {
    console.log('FAQ Schema Questions:');
    faqSchema.mainEntity.forEach(q => {
      const qInBody = studio.body.includes(q.name);
      console.log(`  - "${q.name}" -> visible in HTML: ${qInBody}`);
    });
  }
}

runDetailed().catch(console.error);
