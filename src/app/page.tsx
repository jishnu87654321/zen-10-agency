import type { Metadata } from "next";
import FanOutHero from "@/components/sections/fan-out-hero";
import ServicesSection from "@/components/sections/services-section";
import ProcessSection from "@/components/sections/process-section";
import DetailsSection from "@/components/sections/details-section";
import PricingSection from "@/components/sections/pricing-section";
import CtaSection from "@/components/sections/cta-section";

// No `title` here: layout.tsx's title.default ("ZEN10 — Web Design Studio in
// Bangalore") already matches this page and, being the default, is used
// verbatim rather than passed through the "%s · ZEN10" template — setting
// an explicit title here would run it through that template and duplicate
// the brand suffix.
export const metadata: Metadata = {
  description:
    "Websites and tools, built with care. A design studio in Bangalore MG Road making premium web work at honest prices.",
  alternates: { canonical: "https://zen10.in" },
};

export default function Home() {
  return (
    <main className="flex flex-col w-full min-h-screen">
      <FanOutHero />
      <ServicesSection />
      <ProcessSection />
      <DetailsSection />
      <PricingSection />
      <CtaSection />
    </main>
  );
}
