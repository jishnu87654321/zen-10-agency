import type { Metadata } from "next";
import ServicesSection from "@/components/sections/services-section";
import ProcessSection from "@/components/sections/process-section";
import PricingSection from "@/components/sections/pricing-section";
import FaqSection from "@/components/sections/faq-section";
import { PRICING_TIERS } from "@/lib/pricing-data";
import { FAQ_ITEMS } from "@/lib/faq-data";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About — Process & Pricing",
  description:
    "How we work, what it costs, and who we are. Scoped pricing, published — never a bare \"contact us.\"",
  alternates: { canonical: "https://zen10.in/studio" },
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://zen10.in" },
    { "@type": "ListItem", position: 2, name: "Studio" },
  ],
};

// Service schema (Part 3.3) — one per pricing tier, description pulled
// verbatim from PRICING_TIERS (the same data PricingSection renders), so
// schema can never say something the visible page doesn't.
const serviceSchemas = PRICING_TIERS.map((tier) => ({
  "@context": "https://schema.org",
  "@type": "Service",
  serviceType: tier.title,
  provider: { "@id": "https://zen10.in/#organization" },
  areaServed: "IN",
  description: tier.desc,
}));

// FAQPage schema (Part 3.6) — mirrors the visible FaqSection below exactly.
// Note: Google retired FAQ rich results for all sites (May 2026), so this
// no longer earns a SERP snippet — it's kept for AI/LLM citation value,
// matching the real, visible FAQ content on this page.
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_ITEMS.map((f) => ({
    "@type": "Question",
    name: f.question,
    acceptedAnswer: { "@type": "Answer", text: f.answer },
  })),
};

export default function StudioPage() {
  return (
    <div className="bg-paper text-ink min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {serviceSchemas.map((schema, idx) => (
        <script
          key={idx}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Studio Header block */}
      <div className="py-24 px-6 md:px-[clamp(1.25rem,5vw,6rem)] max-w-[1440px] mx-auto w-full flex flex-col gap-8">
        <div className="flex justify-between items-center text-t-meta text-ink-3">
          <Link href="/" className="hover:text-jade transition-colors">← BACK TO HOME</Link>
          <span>STUDIO INDEX</span>
        </div>
        <h1 className="t-d1 text-ink max-w-3xl leading-[1.05]">Services, process, and deliverables.</h1>
        <p className="t-lead text-ink-2 max-w-xl pl-0">
          A boutique agency in Bangalore MG Road crafting high-fidelity storefronts, dashboard tools, and custom animations.
        </p>
      </div>

      <ServicesSection />
      <ProcessSection />
      <PricingSection />
      <FaqSection />
    </div>
  );
}
