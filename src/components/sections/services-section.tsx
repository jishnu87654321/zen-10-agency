"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

export default function ServicesSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const segmentsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      const win = window as unknown as { __ZEN10_MOUNTED__?: string[] };
      win.__ZEN10_MOUNTED__ ??= [];
      win.__ZEN10_MOUNTED__.push("ServicesSection v1.0");
    }
  }, []);

  useGSAP(() => {
    gsap.registerPlugin(ScrollTrigger);

    const segments = segmentsRef.current?.querySelectorAll(".ten-segment-fill");
    if (!segments) return;

    // "The Ten Rule" — 10 hairline segments fill left-to-right on scroll-in
    gsap.fromTo(
      segments,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: 0.12,
        stagger: 0.06,
        ease: "power1.inOut",
        scrollTrigger: {
          trigger: segmentsRef.current,
          start: "top 85%",
          toggleActions: "play none none none",
          once: true
        }
      }
    );
  }, { scope: containerRef });

  const services = [
    {
      num: "01",
      title: "Websites",
      desc: "Tailored portfolio, marketing, and business websites designed with meticulous craft, self-hosted fonts, and fluid layouts.",
      tags: ["NEXT.JS / REACT", "VANILLA CSS", "SEO BEST PRACTICES"]
    },
    {
      num: "02",
      title: "Custom Tools",
      desc: "High-performance bespoke tools, SaaS dashboards, and workflow trackers built on clean application states.",
      tags: ["DASHBOARDS", "WORKFLOW ENGINES", "STATE MANAGEMENT"]
    },
    {
      num: "03",
      title: "Motion & Brand",
      desc: "Dynamic logo marks, custom loaders, scroll animations, and interactive interfaces that behave like a system.",
      tags: ["GSAP / MOTION", "BRAND IDENTITIES", "INTERACTION PATHS"]
    }
  ];

  return (
    <section 
      ref={containerRef} 
      id="services" 
      className="py-24 px-6 md:px-[clamp(1.25rem,5vw,6rem)] bg-paper-sunken relative z-10 border-t border-hairline"
    >
      <div className="max-w-[1440px] mx-auto w-full flex flex-col gap-16">
        
        {/* The Ten Rule Loading Bar Component */}
        <div className="w-full flex flex-col gap-4">
          <div ref={segmentsRef} className="grid grid-cols-10 gap-2 w-full h-[2px]">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="relative w-full h-full bg-hairline overflow-hidden">
                <div 
                  className="ten-segment-fill absolute inset-0 bg-color-jade origin-left"
                  style={{ transform: "scaleX(0)" }}
                />
              </div>
            ))}
          </div>
          <div className="flex justify-between items-center text-t-meta text-ink-3">
            <span>01 / CAPABILITIES</span>
            <span>ZEN10 CORE RULES</span>
          </div>
        </div>

        {/* Content columns */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-start">
          <div className="md:col-span-4 flex flex-col gap-6">
            <h2 className="t-d2 text-ink">Bespoke digital architecture.</h2>
            <p className="t-lead text-ink-2">
              We design and construct digital products that command attention, load instantly, and operate predictably.
            </p>
          </div>

          <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-6">
            {services.map((item, i) => (
              <div 
                key={i}
                className="group relative bg-paper-raised border border-hairline p-8 flex flex-col justify-between aspect-[3/4] cursor-pointer shadow-sm transition-all duration-[280ms] hover:-translate-y-2"
                style={{
                  transitionTimingFunction: "var(--ease-hover)",
                  boxShadow: "0 1px 3px rgba(20,19,17,0.02)"
                }}
              >
                {/* Visual hover hairline (draws scaleX 0 -> 1 from left) */}
                <div 
                  className="absolute bottom-0 inset-x-0 h-[3px] bg-jade scale-x-0 origin-left transition-transform duration-[280ms]"
                  style={{ transitionTimingFunction: "var(--ease-hover)" }}
                />

                <div className="flex flex-col gap-8">
                  <div className="flex justify-between items-center">
                    <span className="font-mono text-xs text-ink-3">{item.num}</span>
                    {/* Sliding Arrow on hover */}
                    <svg 
                      viewBox="0 0 24 24" 
                      fill="none" 
                      stroke="currentColor" 
                      className="w-4 h-4 text-ink-3 group-hover:text-jade group-hover:translate-x-1.5 transition-all duration-[280ms]"
                      style={{ transitionTimingFunction: "var(--ease-hover)" }}
                    >
                      <path d="M5 12h14M12 5l7 7-7 7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <h3 className="t-d3 text-ink">{item.title}</h3>
                  <p className="t-small text-ink-2">{item.desc}</p>
                </div>

                <div className="flex flex-wrap gap-2 pt-4">
                  {item.tags.map((t, index) => (
                    <span key={index} className="text-[10px] font-mono tracking-wider bg-paper-sunken border border-hairline px-2 py-0.5 text-ink-3">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
