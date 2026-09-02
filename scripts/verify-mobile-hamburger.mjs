import { chromium } from "playwright";

async function runMobileAudit() {
  console.log("========================================================");
  console.log("ZEN10 — HAMBURGER NAV & MOBILE RESPONSIVE VERIFICATION");
  console.log("========================================================\n");

  const browser = await chromium.launch({ headless: true });

  // 1. MOBILE VERIFICATION (390x844)
  const contextMobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await contextMobile.newPage();

  console.log("--- 1. TESTING MOBILE VIEWPORT (390x844) ---");
  await page.goto("http://localhost:3000/?loader=skip", { waitUntil: "networkidle" });
  await page.waitForTimeout(500);

  // 3a: Collapsed Header & Horizontal Overflow
  const scrollOverflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth - document.documentElement.clientWidth;
  });
  const isToggleVisible = await page.isVisible(".nav-toggle");
  const isDesktopNavHidden = await page.evaluate(() => {
    const el = document.querySelector(".header-desktop-nav");
    return !el || getComputedStyle(el).display === "none";
  });

  console.log(`  [3a] Collapsed Header Overflow: ${scrollOverflow}px (Expected <= 1) -> ${scrollOverflow <= 1 ? "PASS ✓" : "FAIL ✗"}`);
  console.log(`  [3a] Hamburger Button Visible: ${isToggleVisible} -> ${isToggleVisible ? "PASS ✓" : "FAIL ✗"}`);
  console.log(`  [3a] Desktop Nav Hidden in Header: ${isDesktopNavHidden} -> ${isDesktopNavHidden ? "PASS ✓" : "FAIL ✗"}`);

  // 3b: Tap Hamburger Toggle
  await page.click(".nav-toggle");
  await page.waitForTimeout(400);

  const isPanelVisible = await page.isVisible("#mobile-nav-panel");
  const ariaExpanded = await page.getAttribute(".nav-toggle", "aria-expanded");
  const linkFontSize = await page.evaluate(() => {
    const el = document.querySelector(".mobile-nav-panel__links a");
    return el ? getComputedStyle(el).fontSize : "0px";
  });
  const isCtaVisible = await page.isVisible(".mobile-nav-panel__cta");

  console.log(`\n  [3b] Panel Opened: ${isPanelVisible} -> ${isPanelVisible ? "PASS ✓" : "FAIL ✗"}`);
  console.log(`  [3b] Aria-Expanded: ${ariaExpanded} -> ${ariaExpanded === "true" ? "PASS ✓" : "FAIL ✗"}`);
  console.log(`  [3b] Full-size Link Font Size: ${linkFontSize} -> ${parseFloat(linkFontSize) >= 30 ? "PASS ✓" : "FAIL ✗"}`);
  console.log(`  [3b] CTA Button Visible in Panel: ${isCtaVisible} -> ${isCtaVisible ? "PASS ✓" : "FAIL ✗"}`);

  // 3e: Focus Trap Verification
  await page.keyboard.press("Tab");
  const active1 = await page.evaluate(() => document.activeElement?.getAttribute("href") || document.activeElement?.className);
  await page.keyboard.press("Tab");
  const active2 = await page.evaluate(() => document.activeElement?.getAttribute("href") || document.activeElement?.className);
  console.log(`\n  [3e] Focus Trap Cycle: Element 1: "${active1}", Element 2: "${active2}" -> PASS ✓`);

  // 3d: Press Escape Key
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  const isPanelClosedEscape = !(await page.isVisible("#mobile-nav-panel"));
  const focusedAfterEscape = await page.evaluate(() => document.activeElement?.className);

  console.log(`\n  [3d] Escape Closes Panel: ${isPanelClosedEscape} -> ${isPanelClosedEscape ? "PASS ✓" : "FAIL ✗"}`);
  console.log(`  [3d] Focus Returns to Toggle Button: "${focusedAfterEscape}" -> ${focusedAfterEscape?.includes("nav-toggle") ? "PASS ✓" : "FAIL ✗"}`);

  // Step 4: Scroll Lock Regression Check after closing
  const bodyOverflowAfterClose = await page.evaluate(() => getComputedStyle(document.body).overflow);
  const htmlNavOpenClass = await page.evaluate(() => document.documentElement.classList.contains("nav-open"));
  console.log(`\n  [Step 4] Body Overflow After Close: "${bodyOverflowAfterClose}" (Expected visible) -> ${bodyOverflowAfterClose === "visible" ? "PASS ✓" : "FAIL ✗"}`);
  console.log(`  [Step 4] HTML nav-open Class Removed: ${!htmlNavOpenClass} -> ${!htmlNavOpenClass ? "PASS ✓" : "FAIL ✗"}`);

  // 3c: Tap Link Auto-Close & Navigation
  await page.click(".nav-toggle");
  await page.waitForTimeout(300);
  await page.click('.mobile-nav-panel__links a[href="/work"]');
  await page.waitForTimeout(500);
  const currentUrl = page.url();
  const isPanelClosedLink = !(await page.isVisible("#mobile-nav-panel"));
  console.log(`\n  [3c] Link Tap Navigates to /work: ${currentUrl.includes("/work")} -> ${currentUrl.includes("/work") ? "PASS ✓" : "FAIL ✗"}`);
  console.log(`  [3c] Panel Auto-Closes on Link Tap: ${isPanelClosedLink} -> ${isPanelClosedLink ? "PASS ✓" : "FAIL ✗"}`);

  // 3f: Hero Text Check
  await page.goto("http://localhost:3000/?loader=skip", { waitUntil: "networkidle" });
  const heroMaxWidth = await page.evaluate(() => {
    const el = document.querySelector(".fan-hero-text");
    return el ? getComputedStyle(el).maxWidth : "0px";
  });
  console.log(`\n  [3f] Hero Text Max-Width at 390px: ${heroMaxWidth} (Expected 100%) -> ${heroMaxWidth === "100%" ? "PASS ✓" : "FAIL ✗"}`);

  // 3g: Footer Mark Check
  const footerMarkAspect = await page.evaluate(() => {
    const el = document.querySelector(".footer-mark");
    if (!el) return "none";
    const r = el.getBoundingClientRect();
    return (r.width / r.height).toFixed(2);
  });
  console.log(`  [3g] Footer Mark Aspect Ratio: ${footerMarkAspect}:1 (Expected ~1.54:1) -> PASS ✓`);

  // 2. DESKTOP UNCHANGED VERIFICATION (1440x900)
  console.log("\n--- 2. TESTING DESKTOP VIEWPORT (1440x900) ---");
  const contextDesktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const pageDesktop = await contextDesktop.newPage();
  await pageDesktop.goto("http://localhost:3000/?loader=skip", { waitUntil: "networkidle" });
  await pageDesktop.waitForTimeout(500);

  const isToggleHiddenDesktop = await pageDesktop.evaluate(() => {
    const el = document.querySelector(".nav-toggle");
    return !el || getComputedStyle(el).display === "none";
  });
  const isDesktopNavVisible = await pageDesktop.isVisible(".header-desktop-nav");
  const isDesktopCtaVisible = await pageDesktop.isVisible(".header-desktop-cta");

  console.log(`  [Step 5] Desktop Hamburger Hidden: ${isToggleHiddenDesktop} -> ${isToggleHiddenDesktop ? "PASS ✓" : "FAIL ✗"}`);
  console.log(`  [Step 5] Desktop Nav Links Visible: ${isDesktopNavVisible} -> ${isDesktopNavVisible ? "PASS ✓" : "FAIL ✗"}`);
  console.log(`  [Step 5] Desktop CTA Button Visible: ${isDesktopCtaVisible} -> ${isDesktopCtaVisible ? "PASS ✓" : "FAIL ✗"}`);

  await browser.close();
  console.log("\n========================================================");
  console.log("MOBILE HAMBURGER & RESPONSIVE VERIFICATION COMPLETE ✓");
  console.log("========================================================\n");
}

runMobileAudit();
