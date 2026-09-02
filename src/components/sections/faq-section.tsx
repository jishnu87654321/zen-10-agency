"use client";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { FAQ_ITEMS } from "@/lib/faq-data";

export default function FaqSection() {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger);
      gsap.fromTo(
        ".faq-item",
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 80%",
            once: true,
          },
        }
      );
    },
    { scope: containerRef }
  );

  return (
    <section
      ref={containerRef}
      id="faq"
      className="py-24 px-6 md:px-[clamp(1.25rem,5vw,6rem)] bg-paper-sunken border-t border-hairline relative z-10"
    >
      <div className="max-w-[1440px] mx-auto w-full flex flex-col gap-16">
        {/* Header */}
        <div className="flex flex-col gap-4">
          <div className="h-[1px] bg-hairline w-full" />
          <div className="flex justify-between items-center text-t-meta text-ink-3">
            <span>05 / QUESTIONS</span>
            <span>BEFORE YOU REACH OUT</span>
          </div>
        </div>

        <div className="max-w-xl">
          <h2 className="t-d2 text-ink mb-6">Questions people actually ask.</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10 max-w-[1100px]">
          {FAQ_ITEMS.map((item, idx) => (
            <div key={idx} className="faq-item flex flex-col gap-3">
              <h3 className="t-d3 text-ink font-medium">{item.question}</h3>
              <p className="t-small text-ink-2 leading-relaxed">{item.answer}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
