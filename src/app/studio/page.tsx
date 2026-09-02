import ServicesSection from "@/components/sections/services-section";
import ProcessSection from "@/components/sections/process-section";
import PricingSection from "@/components/sections/pricing-section";
import Link from "next/link";

export default function StudioPage() {
  return (
    <div className="bg-paper text-ink min-h-screen">
      {/* Studio Header block */}
      <div className="py-24 px-6 md:px-[clamp(1.25rem,5vw,6rem)] max-w-[1440px] mx-auto w-full flex flex-col gap-8">
        <div className="flex justify-between items-center text-t-meta text-ink-3">
          <Link href="/" className="hover:text-jade transition-colors">← BACK TO HOME</Link>
          <span>STUDIO INDEX</span>
        </div>
        <h1 className="t-d1 text-ink max-w-3xl leading-[1.05]">Services, process, and deliverables.</h1>
        <p className="t-lead text-ink-2 max-w-xl pl-0">
          A boutique agency in Hyderabad crafting high-fidelity storefronts, dashboard tools, and custom animations.
        </p>
      </div>

      <ServicesSection />
      <ProcessSection />
      <PricingSection />
    </div>
  );
}
