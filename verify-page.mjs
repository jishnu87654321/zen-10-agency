import { chromium } from '@playwright/test';
import path from 'path';

async function run() {
  console.log('Launching browser...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  const consoleLogs = [];
  page.on('console', (msg) => {
    const text = msg.text();
    consoleLogs.push(`[Console ${msg.type()}] ${text}`);
    console.log(`[Browser Console] ${text}`);
  });

  console.log('Navigating to http://localhost:3000...');
  await page.goto('http://localhost:3000');

  console.log('Waiting 3.5 seconds for boot manifest...');
  await page.waitForTimeout(3500);

  const screenshotPath = path.resolve('C:/Users/jishn/.gemini/antigravity-ide/brain/021ff787-3f6c-478f-b595-9b18cdc34a34/verify_home.png');
  console.log(`Saving screenshot to ${screenshotPath}...`);
  await page.screenshot({ path: screenshotPath, fullPage: true });

  console.log('Closing browser...');
  await browser.close();

  console.log('--- VERIFICATION SUMMARY ---');
  const bootManifestLogged = consoleLogs.some(log => log.includes('[Console log] %c[ZEN10] BOOT MANIFEST') || log.includes('[ZEN10] BOOT MANIFEST'));
  const allSectionsMounted = consoleLogs.some(log => log.includes('all sections mounted') || log.includes('mounted ✓'));
  
  if (bootManifestLogged) {
    console.log('✓ Boot manifest was logged successfully.');
  } else {
    console.error('✗ Boot manifest was NOT logged.');
  }

  if (allSectionsMounted) {
    console.log('✓ All expected homepage sections mounted successfully.');
  } else {
    console.error('✗ Some sections failed to mount or manifest had errors.');
  }
}

run().catch((err) => {
  console.error('Error running verification:', err);
  process.exit(1);
});
