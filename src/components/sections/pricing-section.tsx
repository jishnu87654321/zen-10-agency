"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import "./pricing-section.css";

export default function PricingSection() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      const win = window as unknown as { __ZEN10_MOUNTED__?: string[] };
      win.__ZEN10_MOUNTED__ ??= [];
      if (!win.__ZEN10_MOUNTED__.includes("PricingSection v2.0")) {
        win.__ZEN10_MOUNTED__.push("PricingSection v2.0");
      }
    }
  }, []);

  useGSAP(() => {
    gsap.registerPlugin(ScrollTrigger);

    gsap.fromTo(
      ".pricing-card",
      { y: 30, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.15,
        ease: "power2.out",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 80%",
          once: true
        }
      }
    );
  }, { scope: containerRef });

  const tiers = [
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
        "Core metadata & clean codebase"
      ]
    },
    {
      num: "02",
      title: "Websites + Booking System",
      desc: "Interactive web portals with integrated appointment scheduling & booking systems.",
      scopeHighlight: "Portal & Booking Engine",
      suffix: "INTERACTIVE SCOPE",
      features: [
        "Custom reservation & booking system",
        "Full SEO optimization included",
        "Automated customer notification flow",
        "Interactive GSAP scroll animations"
      ]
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
        "High-concurrency performance & security"
      ]
    }
  ];

  return (
    <section 
      ref={containerRef} 
      id="pricing" 
      className="py-24 px-6 md:px-[clamp(1.25rem,5vw,6rem)] bg-paper border-t border-hairline relative z-10"
    >
      <div className="max-w-[1440px] mx-auto w-full flex flex-col gap-16">
        
        {/* Header */}
        <div className="flex flex-col gap-4">
          <div className="h-[1px] bg-hairline w-full" />
          <div className="flex justify-between items-center text-t-meta text-ink-3">
            <span>04 / SERVICE TIERS</span>
            <span>TAILORED SCOPES</span>
          </div>
        </div>

        {/* Introduction */}
        <div className="max-w-xl">
          <h2 className="t-d2 text-ink mb-6">Tailored scopes for real client work.</h2>
          <p className="t-lead text-ink-2">
            No visual builder lock-in or hidden hosting rents. Custom engineered project tiers tailored to your exact business requirements in Hyderabad.
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {tiers.map((tier, idx) => (
            <div 
              key={idx}
              className="pricing-card p-8 flex flex-col justify-between min-h-[500px]"
            >
              <div className="flex flex-col gap-6">
                <div className="flex justify-between items-center">
                  <span className="pricing-meta font-mono text-xs text-ink-3">{tier.num}</span>
                  <span className="pricing-meta font-mono text-[10px] bg-jade-wash text-jade px-2.5 py-0.5 tracking-wider uppercase font-semibold">
                    {tier.suffix}
                  </span>
                </div>
                
                <h3 className="pricing-title t-d3 text-ink font-medium">{tier.title}</h3>
                
                <p className="pricing-desc t-small text-ink-2 leading-relaxed">{tier.desc}</p>
                
                <div className="pricing-price font-display text-[clamp(1.25rem,1.6vw,1.75rem)] font-medium text-ink leading-snug mt-2">
                  {tier.scopeHighlight}
                </div>

                <div className="w-full h-[1px] bg-hairline/60" />

                <ul className="flex flex-col gap-3">
                  {tier.features.map((f, i) => (
                    <li key={i} className="pricing-list-item t-small text-ink-2 flex items-center gap-3">
                      <svg 
                        viewBox="0 0 24 24" 
                        fill="none" 
                        stroke="currentColor" 
                        className="pricing-icon w-3.5 h-3.5 text-jade shrink-0"
                      >
                        <path d="M20 6L9 17l-5-5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-8">
                <Link 
                  href="/contact"
                  className="pricing-btn w-full py-3 bg-jade text-paper text-center font-mono text-xs tracking-wider uppercase font-medium hover:bg-jade-hover transition-colors inline-block"
                >
                  Start Project →
                </Link>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
