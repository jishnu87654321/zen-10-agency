import { chromium } from '@playwright/test';
import path from 'path';

async function verifyStack() {
  console.log('Launching headless browser...');
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  const consoleLogs = [];
  page.on('console', (msg) => {
    consoleLogs.push(`[${msg.type()}] ${msg.text()}`);
    console.log(`[Browser Console] ${msg.text()}`);
  });

  console.log('Navigating to http://localhost:3000/work...');
  await page.goto('http://localhost:3000/work', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // 1. Check Boot Manifest Array
  const mountedComponents = await page.evaluate(() => window.__ZEN10_MOUNTED__ || []);
  console.log('Mounted Components:', mountedComponents);

  // 2. Check Z-Index values on [data-card-stack] cards (Step 7)
  const zIndices = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('[data-card-stack] > div > div > div'));
    return cards.map(el => {
      return {
        className: el.className,
        zIndex: getComputedStyle(el).zIndex
      };
    });
  });
  console.log('Z-Indices on cards:', zIndices);

  // 3. Scroll to data-card-stack section and test Lenis & transform continuous update (Step 5)
  console.log('Testing Lenis smooth scroll sync & continuous transform updates...');
  await page.evaluate(() => {
    const el = document.querySelector('[data-card-stack]');
    if (el) el.scrollIntoView();
  });
  await page.waitForTimeout(500);

  // Scroll step by step and record transforms
  const scrollTransforms = [];
  for (let i = 0; i < 5; i++) {
    await page.evaluate(() => window.scrollBy(0, 300));
    await page.waitForTimeout(200);
    const logData = await page.evaluate(() => {
      const c = document.querySelector('[data-card-stack] > div > div > div');
      return {
        scrollY: Math.round(window.scrollY),
        transform: c ? getComputedStyle(c).transform : 'none'
      };
    });
    scrollTransforms.push(logData);
  }
  console.log('Scroll Transforms during scroll:', scrollTransforms);

  // Take screenshot for artifact evidence
  const artifactDir = 'C:/Users/jishn/.gemini/antigravity-ide/brain/46b42e17-a30c-4a57-b899-80c5b5d027d3';
  const screenshotPath = path.join(artifactDir, 'boot_manifest_work_stack.png');
  await page.screenshot({ path: screenshotPath, fullPage: true });
  console.log(`Saved screenshot to ${screenshotPath}`);

  await browser.close();
}

verifyStack().catch(err => {
  console.error('Verification failed:', err);
  process.exit(1);
});
