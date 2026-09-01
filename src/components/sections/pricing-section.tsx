"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import "./pricing-section.css";

export default function PricingSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [price1, setPrice1] = useState(0);
  const [price2, setPrice2] = useState(0);
  const [price3, setPrice3] = useState(0);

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

    const priceObj = { val1: 0, val2: 0, val3: 0 };

    // GSAP ScrollTrigger price numerals roll-up (snap: 1, duration: 1.4s)
    gsap.to(priceObj, {
      val1: 10000,
      val2: 15000,
      val3: 25000,
      duration: 1.4,
      ease: "power2.out",
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top 80%",
        once: true
      },
      onUpdate: () => {
        setPrice1(Math.round(priceObj.val1));
        setPrice2(Math.round(priceObj.val2));
        setPrice3(Math.round(priceObj.val3));
      }
    });
  }, { scope: containerRef });

  const formatPrice = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      maximumFractionDigits: 0
    }).format(val);
  };

  const tiers = [
    {
      num: "01",
      title: "Essential Websites",
      desc: "Custom portfolio, marketing, or business storefront websites built for speed.",
      priceDisplay: `₹${formatPrice(price1)}`,
      suffix: "starting",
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
      priceDisplay: price2 >= 15000 ? "₹15,000 – ₹20,000" : `₹${formatPrice(price2)}`,
      suffix: "negotiable",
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
      priceDisplay: price3 >= 25000 ? "₹25,000+" : `₹${formatPrice(price3)}`,
      suffix: "high-end commercial",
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
            <span>04 / STUDIO BUDGETS</span>
            <span>TRANSPARENT TIER FEES</span>
          </div>
        </div>

        {/* Introduction */}
        <div className="max-w-xl">
          <h2 className="t-d2 text-ink mb-6">Honest pricing for real client work.</h2>
          <p className="t-lead text-ink-2">
            No hidden setup fees. No visual builder hosting rents. Transparent tier options tailored to your business needs in Hyderabad.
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
                  <span className="pricing-meta font-mono text-[10px] bg-jade-wash text-jade px-2.5 py-0.5 tracking-wider uppercase">
                    {tier.suffix}
                  </span>
                </div>
                
                <h3 className="pricing-title t-d3 text-ink font-medium">{tier.title}</h3>
                
                <p className="pricing-desc t-small text-ink-2 leading-relaxed">{tier.desc}</p>
                
                <div className="pricing-price font-display text-[clamp(1.75rem,2.5vw,3rem)] font-semibold text-ink leading-none mt-2">
                  {tier.priceDisplay}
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
