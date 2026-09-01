"use client";
import { useEffect } from "react";

export default function BootManifest() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    
    const isHomepage = typeof window !== "undefined" && window.location.pathname === "/";
    const expected = isHomepage
      ? [
          "Zen10Loader",
          "Header",
          "FanOutHero",
          "ServicesSection",
          "ProcessSection",
          "DetailsSection",
          "PricingSection",
          "CtaSection",
          "Footer",
        ]
      : ["Header", "Footer"];

    const t = setTimeout(() => {
      const win = window as unknown as { __ZEN10_MOUNTED__?: string[] };
      const seen: string[] = win.__ZEN10_MOUNTED__ ?? [];
      const uniqueSeen = Array.from(new Set(seen));
      const missing = expected.filter((e) => !uniqueSeen.some((s) => s.startsWith(e)));

      console.log("%c[ZEN10] BOOT MANIFEST", "font-weight:bold;color:#1F4D42");
      console.table(uniqueSeen.map((name) => ({ Component: name })));

      if (missing.length) {
        console.log("[ZEN10] Route:", window.location.pathname, "| Non-mounted sections for this route:", missing);
      } else {
        console.log("%c[ZEN10] All expected sections mounted ✓", "color:#1F4D42");
      }
    }, 2000);

    return () => clearTimeout(t);
  }, []);

  return null;
}
