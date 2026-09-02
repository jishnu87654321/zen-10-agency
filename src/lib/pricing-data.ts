// Plain data module (no "use client") so both the client-rendered
// PricingSection component and server components (studio/page.tsx, for
// Service schema) can import the exact same tier copy without a server
// component trying to import through a client module boundary.
export const PRICING_TIERS = [
  {
    num: "01",
    title: "Essential Websites",
    desc: "Custom portfolio, marketing, or business storefront websites built for speed.",
    scopeHighlight: "Fast-Track Storefront",
    suffix: "STARTER SCOPE",
    features: [
      "100% custom responsive layout",
      "Fast page load & zero layout shift",
      "Self-hosted variable typography",
      "Core metadata & clean codebase",
    ],
  },
  {
    num: "02",
    title: "Websites + Booking System",
    desc: "Interactive web portals with integrated appointment scheduling & booking systems.",
    scopeHighlight: "Portal & Booking Engine",
    suffix: "GROWTH SCOPE",
    features: [
      "Custom reservation & booking system",
      "Full SEO optimization included",
      "Automated customer notification flow",
      "Interactive GSAP scroll animations",
    ],
  },
  {
    num: "03",
    title: "CRM & Commercial Systems",
    desc: "Enterprise-grade commercial websites with full CRM integration & 99% uptime guarantee.",
    scopeHighlight: "Full Database & CRM",
    suffix: "ENTERPRISE SCOPE",
    features: [
      "99% Uptime guarantee & robust setup",
      "Custom CRM & database API integration",
      "Advanced technical SEO & schema markups",
      "High-concurrency performance & security",
    ],
  },
];
