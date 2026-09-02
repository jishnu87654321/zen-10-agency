"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import "./process-section.css";

const stages = [
  {
    num: "01",
    title: "Discover",
    body: "We start by learning everything about your business, users, and market. We read the data, ask questions, and define the technical constraints before drawing a single line.",
    img: "/site/process-01.webp",
    alt: "Two people discussing a project across handwritten notebooks full of diagrams, at a wooden café table"
  },
  {
    num: "02",
    title: "Define",
    body: "We condense our findings into a single core strategy. We map out the user journeys, outline the site structure, and set the typographic art direction.",
    img: "/site/process-02.webp",
    alt: "Hand-drawn wireframe sketches of app screens — sign up, home, dashboard, and navigation — in an open notebook"
  },
  {
    num: "03",
    title: "Design",
    body: "We draw high-fidelity static prototypes to the pixel. Everything is custom-tailored, focusing on layouts that present your copy and assets with clean, premium design.",
    img: "/site/process-03.webp",
    alt: "Printed UI mockups marked up with red pen annotations for typography, spacing, and layout fixes"
  },
  {
    num: "04",
    title: "Build",
    body: "The site or tool gets built in the open — a staging link you can watch grow, updated as each piece comes together.",
    img: "/site/process-04.webp",
    alt: "A developer writing code in a dark-themed editor at a desk"
  },
  {
    num: "05",
    title: "Hand over",
    body: "Clean documentation, source files, and a walkthrough — so the project is truly yours from day one.",
    img: "/site/process-05.webp",
    alt: "Two people reviewing a finished portfolio website design together on a laptop"
  }
];

export default function ProcessSection() {
  const [active, setActive] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    // 1. Mount manifest registration
    if (process.env.NODE_ENV !== "production") {
      const win = window as unknown as { __ZEN10_MOUNTED__?: string[] };
      win.__ZEN10_MOUNTED__ ??= [];
      win.__ZEN10_MOUNTED__.push("ProcessSection v1.0");
    }

    // 2. Dev-only sticky guard checks (Part 5.3) - deferred to after loader unmounts
    const stickyCheckTimeout = setTimeout(() => {
      if (process.env.NODE_ENV !== "production" && containerRef.current) {
        let el: HTMLElement | null = containerRef.current;
        while (el && el !== document.documentElement) {
          el = el.parentElement;
          if (!el) break;
          const s = getComputedStyle(el);
          if (s.overflow !== "visible" || s.overflowY !== "visible") {
            console.error(
              `[ProcessSection] sticky BROKEN by ancestor: ${el.tagName}.${el.className} (overflow: ${s.overflow}, overflowY: ${s.overflowY})`
            );
            break;
          }
        }
      }
    }, 3500);

    // 3. Central IntersectionObserver for rows (zero-height center horizontal trigger line)
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const index = Number((entry.target as HTMLElement).dataset.stageRow);
            if (!Number.isNaN(index)) {
              setActive(index);
            }
          }
        }
      },
      {
        rootMargin: "-50% 0px -50% 0px", // Collapses observer window to 0px at viewport center
        threshold: 0
      }
    );

    rowRefs.current.forEach((row) => {
      if (row) io.observe(row);
    });

    return () => {
      clearTimeout(stickyCheckTimeout);
      io.disconnect();
    };
  }, []);

  return (
    <section 
      ref={containerRef} 
      id="process" 
      className="py-24 px-6 md:px-[clamp(1.25rem,5vw,6rem)] bg-paper border-t border-hairline relative z-10"
    >
      <div className="max-w-[1440px] mx-auto w-full flex flex-col gap-16">
        
        {/* Header */}
        <div className="flex flex-col gap-4">
          <div className="h-[1px] bg-hairline w-full" />
          {/* Visually-hidden section heading: keeps the h2 -> h3 (stage titles below)
              hierarchy intact for assistive tech and crawlers without changing the
              meta-label visual design. */}
          <h2 className="sr-only">Our process</h2>
          <div className="flex justify-between items-center text-t-meta text-ink-3">
            <span>02 / OUR WORKFLOW</span>
            <span>STRATEGY TO HANDOVER</span>
          </div>
        </div>

        {/* Process grid */}
        <div className="process-grid">
          
          {/* Sticky Left Column: Portrait image frames (stacked absolutely for clean crossfades) */}
          <div className="process-sticky-col bg-paper-sunken border border-hairline relative overflow-hidden hidden md:block">
            {stages.map((stage, idx) => (
              <div 
                key={idx}
                className="absolute inset-0 transition-opacity duration-600 ease-in-out"
                style={{
                  opacity: idx === active ? 1 : 0,
                  zIndex: idx === active ? 10 : 1,
                  willChange: "opacity"
                }}
              >
                <Image
                  src={stage.img}
                  alt={stage.alt}
                  fill
                  sizes="28vw"
                  className="object-cover"
                  priority={idx === 0}
                />
              </div>
            ))}
          </div>

          {/* Scrolling Rows Right Column */}
          <div className="flex flex-col gap-12 md:gap-24 py-12">
            {stages.map((stage, idx) => (
              <div
                key={idx}
                ref={(el) => { rowRefs.current[idx] = el; }}
                data-stage-row={idx}
                data-state={idx === active ? "active" : idx < active ? "passed" : "idle"}
                className="process-row flex flex-col gap-4"
              >
                {/* Mobile-only inline image layout (below 900px, hides sticky left frame) */}
                <div className="md:hidden w-full aspect-[4/3] relative bg-paper-sunken border border-hairline mb-4">
                  <Image src={stage.img} alt={stage.alt} fill sizes="(max-width: 900px) 100vw, 50vw" className="object-cover" />
                </div>

                <div className="flex items-baseline gap-4">
                  <span className="process-label font-mono text-xs text-ink-3">
                    {stage.num}
                  </span>
                  <h3 className="t-d2 text-ink">
                    {stage.title}
                  </h3>
                </div>
                
                <p className="t-lead text-ink-2 max-w-[44ch] pl-0">
                  {stage.body}
                </p>
              </div>
            ))}
          </div>

        </div>

      </div>
    </section>
  );
}
