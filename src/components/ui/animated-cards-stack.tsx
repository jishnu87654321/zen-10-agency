"use client";

import React, { useMemo } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useMotionTemplate,
  MotionValue,
  HTMLMotionProps,
} from "motion/react";
import { cva, type VariantProps } from "class-variance-authority";

const cardVariants = cva(
  "relative w-full h-full rounded-3xl transition-colors duration-200 overflow-hidden",
  {
    variants: {
      variant: {
        light:
          "flex size-full flex-col justify-between rounded-3xl border border-[--color-hairline] bg-[--color-paper-raised] text-[--color-ink] shadow-[0_25px_60px_rgba(20,19,17,0.08)]",
        dark:
          "flex size-full flex-col justify-between rounded-3xl border border-[--color-chamber-hairline] bg-[--color-chamber] text-[--color-paper] shadow-[0_25px_60px_rgba(0,0,0,0.35)]",
      },
    },
    defaultVariants: {
      variant: "light",
    },
  }
);

export interface CardTransformedProps
  extends HTMLMotionProps<"div">,
    VariantProps<typeof cardVariants> {
  arrayLength: number;
  index: number;
  incrementZ?: number;
  targetScale?: number;
  containerRef?: React.RefObject<HTMLElement | null>;
  scrollYProgress?: MotionValue<number>;
  variant?: "light" | "dark";
}

export function CardTransformed({
  arrayLength,
  index,
  incrementZ = 10,
  targetScale = 0.88,
  containerRef,
  scrollYProgress: externalScrollProgress,
  variant = "light",
  children,
  className,
  ...props
}: CardTransformedProps) {
  // Mount identifier registration for ZEN10 manifest check
  React.useEffect(() => {
    if (typeof window !== "undefined" && process.env.NODE_ENV !== "production") {
      const win = window as unknown as { __ZEN10_MOUNTED__?: string[] };
      win.__ZEN10_MOUNTED__ ??= [];
      if (!win.__ZEN10_MOUNTED__.includes("AnimatedCardsStack v2.0")) {
        win.__ZEN10_MOUNTED__.push("AnimatedCardsStack v2.0");
      }
    }
  }, []);

  // Safe index clamp to prevent negative zIndex and array domain overflow
  const safeLength = Math.max(1, arrayLength);
  const safeIndex = Math.min(Math.max(0, index), safeLength - 1);

  // Calculate scroll animation domain based on safeIndex
  const start = safeIndex / safeLength;
  const end = Math.min(1.0, (safeIndex + 1) / safeLength);
  const range = useMemo(() => [start, end], [start, end]);

  // Fallback internal scroll progress if not passed from parent
  const { scrollYProgress: internalScrollProgress } = useScroll(
    containerRef ? { target: containerRef, offset: ["start start", "end end"] } : {}
  );
  const scrollYProgress = externalScrollProgress ?? internalScrollProgress;

  // Scale and opacity transforms scoped strictly to [0, 1] domain
  const scale = useTransform(scrollYProgress, range, [1, targetScale]);
  
  const rotateRange = useMemo(() => {
    const rotStart = Math.max(0, range[0]);
    const rotEnd = Math.min(1.0, range[1]);
    return [rotStart, rotEnd];
  }, [range]);

  const rotation = useTransform(scrollYProgress, rotateRange, [0, (safeIndex % 2 === 0 ? 1 : -1) * 2.5]);

  const dx = 0;
  const dy = 6;
  const blur = 16;
  const alpha = 0.08;
  const motionShadow = useMotionTemplate`drop-shadow(${dx}px ${dy}px ${blur}px rgba(0,0,0,${alpha}))`;

  const shadowFilter = variant === "light" ? motionShadow : "none";
  const computedZIndex = (safeLength - safeIndex) * incrementZ;

  return (
    <motion.div
      style={{
        scale,
        rotate: rotation,
        filter: shadowFilter,
        zIndex: computedZIndex,
      }}
      className={cardVariants({ variant, className })}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export interface AnimatedCardsStackProps {
  items?: Array<{ id: string | number; title: string; description: string; tag?: string }>;
  variant?: "light" | "dark";
}

export default function AnimatedCardsStack({
  items = [
    {
      id: 1,
      tag: "01 / STRATEGY",
      title: "1. Discovery & Architecture",
      description: "We dissect your business goals, map conversion targets, and craft a custom paper-and-ink structure tailored to your audience."
    },
    {
      id: 2,
      tag: "02 / DESIGN",
      title: "2. Warm Editorial Craft",
      description: "Custom Satoshi and Inter variable typography, tailored palette tokens (#F6F4F0 paper, #1F4D42 jade), and raw editorial layouts built without generic templates."
    },
    {
      id: 3,
      tag: "03 / BUILD",
      title: "3. Dev-First Engineering",
      description: "Next.js 16 App Router code engineered for instant page loads, sub-100ms hydration budgets, zero layout shifts, and clean production audits."
    },
    {
      id: 4,
      tag: "04 / POLISH",
      title: "4. Motion & Live Deployment",
      description: "GSAP and Framer Motion scroll mechanics, Lenis smooth scroll synchronization, device mockups, and deployment directly to your custom production domain."
    }
  ],
  variant = "light",
}: AnimatedCardsStackProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  return (
    <section
      ref={containerRef}
      data-card-stack
      className="relative w-full min-h-[260vh] bg-[--color-paper] py-24 px-6 md:px-[clamp(1.25rem,5vw,6rem)]"
    >
      <div className="sticky top-20 max-w-5xl mx-auto flex flex-col items-center gap-12">
        {/* Header Alignment & Wording */}
        <div className="text-center max-w-3xl flex flex-col gap-4">
          <span className="text-xs font-mono text-[--color-jade] uppercase tracking-widest font-semibold">
            04 / STUDIO METHODOLOGY
          </span>
          <h2 className="text-3xl md:text-5xl font-display font-medium text-[--color-ink] tracking-tight leading-tight">
            How We Build Your Website
          </h2>
          <p className="text-base md:text-lg text-[--color-ink-2] leading-relaxed max-w-2xl mx-auto">
            A four-step engineering discipline designed to transform complex business goals into fast, warm, and memorable digital experiences.
          </p>
        </div>

        {/* Expanded Stack Deck Area (Enlarged Card Dimensions) */}
        <div className="relative w-full max-w-3xl md:max-w-4xl h-[460px] md:h-[500px] flex items-center justify-center">
          {items.map((item, i) => (
            <CardTransformed
              key={item.id}
              arrayLength={items.length}
              index={i}
              containerRef={containerRef}
              scrollYProgress={scrollYProgress}
              variant={variant}
              className="absolute inset-0"
            >
              <div className="flex flex-col justify-between size-full p-8 md:p-12">
                {/* Card Top Bar */}
                <div className="flex flex-wrap justify-between items-center w-full pb-6 border-b border-[--color-hairline] gap-4">
                  <span className="text-xs uppercase tracking-widest text-[--color-jade] font-mono font-semibold whitespace-nowrap">
                    {item.tag || `0${i + 1}`}
                  </span>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-mono text-[--color-ink-3] uppercase tracking-wider font-medium">
                      STEP 0{i + 1} OF 04
                    </span>
                    <span className="inline-block size-2.5 rounded-full bg-[--color-jade]" />
                  </div>
                </div>

                {/* Card Main Body */}
                <div className="flex flex-col gap-4 my-auto py-6">
                  <h3 className="text-2xl md:text-4xl font-display font-medium text-[--color-ink] tracking-tight leading-tight">
                    {item.title}
                  </h3>
                  <p className="text-base md:text-lg text-[--color-ink-2] leading-relaxed max-w-2xl">
                    {item.description}
                  </p>
                </div>

                {/* Card Baseline */}
                <div className="flex justify-between items-center w-full pt-6 border-t border-[--color-hairline] text-xs font-mono text-[--color-ink-3]">
                  <span>ZEN10 STUDIO CRAFT</span>
                  <span className="text-[--color-jade] font-medium">EST. 2026 ✦</span>
                </div>
              </div>
            </CardTransformed>
          ))}
        </div>
      </div>
    </section>
  );
}
