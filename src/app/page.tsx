import FanOutHero from "@/components/sections/fan-out-hero";
import ServicesSection from "@/components/sections/services-section";
import ProcessSection from "@/components/sections/process-section";
import DetailsSection from "@/components/sections/details-section";
import PricingSection from "@/components/sections/pricing-section";
import CtaSection from "@/components/sections/cta-section";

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
