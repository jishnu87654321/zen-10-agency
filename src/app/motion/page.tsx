import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Motion & Brand Design",
  description:
    "Marks, type systems, and animation that carry a brand — not a logo and a guess. ZEN10's motion and physics lab, Hyderabad.",
  alternates: { canonical: "https://zen10.in/motion" },
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://zen10.in" },
    { "@type": "ListItem", position: 2, name: "Motion" },
  ],
};

export default function MotionPage() {
  return (
    <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
    />
    <div className="bg-[#F6EAE4] text-[#141311] min-h-screen py-24 px-6 md:px-[clamp(1.25rem,5vw,6rem)] flex flex-col justify-between selection:bg-[#B8654A]/30 selection:text-[#141311]">
      <div className="max-w-[1440px] mx-auto w-full flex flex-col gap-16">
        
        {/* Header navigation */}
        <div className="flex justify-between items-center text-t-meta text-[#B8654A] font-mono font-medium">
          <Link href="/" className="hover:text-[#141311] transition-colors">← BACK TO HOME</Link>
          <span>CLAY ACCENT · MOTION STUDIO</span>
        </div>

        {/* Intro */}
        <div className="max-w-3xl flex flex-col gap-6">
          <span className="font-mono text-xs text-[#B8654A] tracking-widest uppercase font-semibold">
            03 / MOTION EXPERIMENTS
          </span>
          <h1 className="t-d1 text-[#141311] leading-none tracking-tight">
            Motion & Physics Lab.
          </h1>
          <p className="t-lead text-[#4A463E] pl-0 max-w-xl">
            A specialized route exploring the mathematical physics of digital interfaces, organic angle sweeps, and high-frequency motion design.
          </p>
        </div>

        {/* High-Contrast "Coming Soon" Feature Block with Video Timeline Background */}
        <div className="relative w-full min-h-[480px] md:min-h-[540px] rounded-3xl overflow-hidden border border-[#B8654A]/30 shadow-2xl flex items-center justify-center p-8 md:p-16 my-6">
          {/* Background Video Timeline Image */}
          <Image
            src="/motion/timeline.webp"
            alt="Video Editor Timeline Background"
            fill
            sizes="100vw"
            priority
            className="object-cover object-center transform scale-105"
          />

          {/* Dark High-Contrast Backdrop Overlay for Maximum Legibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/90 via-[#141311]/75 to-[#141311]/85 backdrop-blur-[4px] z-10" />

          {/* High-Contrast Content Container */}
          <div className="relative z-20 max-w-3xl mx-auto flex flex-col items-center justify-center text-center gap-6">
            <span className="font-mono text-xs md:text-sm text-[#E5A88B] uppercase tracking-[0.25em] font-semibold bg-[#B8654A]/30 px-4 py-1.5 rounded-full border border-[#B8654A]/40 backdrop-blur-sm">
              LAB EXPANSION IN PROGRESS
            </span>
            
            <h2 className="text-5xl md:text-8xl font-display font-medium text-white tracking-tight leading-none drop-shadow-lg">
              Coming Soon.
            </h2>
            
            <p className="text-base md:text-xl text-neutral-200 max-w-xl leading-relaxed mx-auto font-body drop-shadow-md">
              Our interactive 60fps motion graphics showcase and video editor physics playground are currently being rendered for release.
            </p>
            
            <div className="pt-4">
              <Link
                href="/contact"
                className="py-4 px-9 bg-[#B8654A] text-white font-mono text-xs tracking-widest uppercase font-semibold hover:bg-[#D4785A] transition-all duration-300 shadow-xl hover:scale-105 inline-block rounded-none"
              >
                Get in Touch →
              </Link>
            </div>
          </div>
        </div>

      </div>
    </div>
    </>
  );
}
