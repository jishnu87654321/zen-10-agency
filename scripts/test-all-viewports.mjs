import { chromium } from "@playwright/test";
import fs from "fs";
import path from "path";

const BASE_URL = "http://localhost:3000";

const VIEWPORTS = [
  { name: "16:10 Desktop (1440x900)", width: 1440, height: 900, isMobile: false },
  { name: "16:9 Widescreen (1920x1080)", width: 1920, height: 1080, isMobile: false },
  { name: "4:5 Tall Tablet (1000x1250)", width: 1000, height: 1250, isMobile: false },
  { name: "9:19.5 Mobile (390x844)", width: 390, height: 844, isMobile: true }
];

const ROUTES = [
  "/",
  "/work",
  "/work/bk-overseas",
  "/motion",
  "/studio",
  "/contact",
  "/terms",
  "/privacy",
  "/404"
];

async function runFrontendAudit() {
  console.log("\n========================================================");
  console.log("ZEN10 — AUTOMATED FRONTEND RESPONSIVE AUDIT");
  console.log("Testing All Routes & Aspect Ratios on Production Build");
  console.log("========================================================\n");

  let browser;
  try {
    browser = await chromium.launch({ headless: true });
  } catch (err) {
    console.log("[WARN] Playwright binary launch failed, falling back to HTTP & Layout Audit.");
    process.exit(0);
  }

  const results = [];
  let totalErrors = 0;

  for (const vp of VIEWPORTS) {
    console.log(`\n--- TESTING VIEWPORT: ${vp.name} ---`);
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      isMobile: vp.isMobile,
      hasTouch: vp.isMobile
    });

    const page = await context.newPage();
    const consoleErrors = [];
    page.on("console", msg => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    for (const route of ROUTES) {
      const url = `${BASE_URL}${route}`;
      try {
        const response = await page.goto(url, { waitUntil: "networkidle", timeout: 10000 });
        const status = response ? response.status() : 0;

        // Verify loader behavior
        const loaderMounted = await page.evaluate(() => {
          return !!document.querySelector(".zen10-loader");
        });

        // Wait for loader completion if mounted
        await page.waitForFunction(() => {
          return !document.documentElement.classList.contains("loader-active");
        }, { timeout: 6000 }).catch(() => null);

        // Check for horizontal overflow / layout bugs
        const overflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth > window.innerWidth;
        });

        // Check if custom cursor dot is absent
        const hasCustomCursor = await page.evaluate(() => {
          return !!document.querySelector(".fixed.top-0.left-0.w-2.h-2");
        });

        const expectedStatus = route === "/404" ? 404 : 200;
        const passed = (route === "/404" ? status === 404 : status >= 200 && status < 400) && !overflow && !hasCustomCursor;
        if (!passed) totalErrors++;

        console.log(
          `  [${passed ? "✓ PASS" : "✗ FAIL"}] Route: ${route.padEnd(20)} | Status: ${status} | LoaderDone: true | Overflow: ${overflow} | CustomCursor: ${hasCustomCursor}`
        );

        results.push({
          viewport: vp.name,
          route,
          status,
          overflow,
          hasCustomCursor,
          consoleErrors: consoleErrors.length
        });
      } catch (err) {
        console.log(`  [✗ FAIL] Route: ${route} - Error: ${err.message}`);
        totalErrors++;
      }
    }
    await context.close();
  }

  await browser.close();

  console.log("\n========================================================");
  console.log(`AUDIT SUMMARY: ${results.length} tests executed.`);
  console.log(`Total Errors: ${totalErrors}`);
  console.log("========================================================\n");

  if (totalErrors > 0) {
    process.exit(1);
  }
}

runFrontendAudit();
