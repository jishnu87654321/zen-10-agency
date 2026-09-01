import fs from 'fs';
import path from 'path';

const ASSETS = [
  { url: 'https://bkoverseas.com/logo.png', dest: 'public/work/bk-overseas/logo.png' },
  { url: 'https://bkoverseas.com/assets/hero-bg-DK8PBlJB.png', dest: 'public/work/bk-overseas/hero-bg.png' },
  { url: 'https://bkoverseas.com/assets/about-BKW6mk_s.jpg', dest: 'public/work/bk-overseas/about.jpg' },
  { url: 'https://bkoverseas.com/assets/card-consult-D5h4Iy0f.png', dest: 'public/work/bk-overseas/card-consult.png' },
  { url: 'https://bkoverseas.com/assets/card-map-BwWtMB2g.png', dest: 'public/work/bk-overseas/card-map.png' },
  
  { url: 'https://melius-overseas-three.vercel.app/logo.png', dest: 'public/work/melius/logo.png' },
  { url: 'https://melius-overseas-three.vercel.app/hero_bg.png', dest: 'public/work/melius/hero_bg.png' },
  { url: 'https://melius-overseas-three.vercel.app/admission_letter.mp4', dest: 'public/work/melius/admission_letter.mp4' },
];

async function fetchAsset(url, dest) {
  try {
    const res = await fetch(url);
    if (!res.ok) {
      console.log(`Failed to fetch ${url}: status ${res.status}`);
      return;
    }
    const arrayBuffer = await res.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const dir = path.dirname(path.resolve(dest));
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.resolve(dest), buffer);
    console.log(`✓ Downloaded ${url} -> ${dest} (${Math.round(buffer.length / 1024)} KB)`);
  } catch (err) {
    console.log(`Error fetching ${url}:`, err.message);
  }
}

async function run() {
  console.log('Downloading client site assets...');
  for (const a of ASSETS) {
    await fetchAsset(a.url, a.dest);
  }
  console.log('Asset downloads complete.');
}

run();
