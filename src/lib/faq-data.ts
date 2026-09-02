import { PRICING_TIERS } from "./pricing-data";

// Plain data module (no "use client") — see the note in pricing-data.ts.
// Real, visible FAQ content (Part 3.6 of the SEO spec) — every answer is
// built only from facts already stated elsewhere on this site (the
// pricing tiers, the five-stage process, the services list). Nothing here
// is a number or claim that doesn't also appear on the page it's sourced
// from.
export const FAQ_ITEMS = [
  {
    question: "How much does a website cost with ZEN10?",
    answer:
      "ZEN10 prices every project by scope, not a fixed rate. Three tiers cover most work — Essential Websites, Websites + Booking System, and CRM & Commercial Systems, shown below — and each is quoted against your exact requirements. Tell us your scope on the contact page for a specific number.",
  },
  {
    question: "How long does a typical project take?",
    answer:
      "Every project moves through the same five stages — Discover, Define, Design, Build, and Hand over — but a straightforward marketing site clears them faster than one with a custom booking system or CRM integration. We'll give you a specific timeline once we've reviewed your brief.",
  },
  {
    question: "Do you offer support after launch?",
    answer:
      "Every project hands off with clean documentation, source files, and a full walkthrough, so it's genuinely yours from day one. If you need changes or support after launch, get in touch and we'll scope that separately.",
  },
  {
    question: "What's included in each package?",
    answer: PRICING_TIERS.map(
      (t) => `${t.title} includes ${t.features.join(", ").toLowerCase()}.`
    ).join(" "),
  },
  {
    question: "Do you build custom tools, or only marketing websites?",
    answer:
      "Both. ZEN10 builds three kinds of work: marketing and business websites, custom tools like dashboards and workflow trackers, and motion & brand identity — logo marks, loaders, and scroll animation.",
  },
];
