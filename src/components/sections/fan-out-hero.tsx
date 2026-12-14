"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import "./fan-out-hero.css";

// Register ScrollTrigger globally
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const START = [
  { x: 52.0, rot: -5.0, scale: 1.00, shadow: 0.16 }, // front, z 3
  { x: 60.5, rot: -2.2, scale: 0.94, shadow: 0.16 }, //        z 2
  { x: 68.0, rot: 1.6, scale: 0.88, shadow: 0.16 },  // back,  z 1
];

const END = [
  { x: 18.0, rot: 0, scale: 1, shadow: 0.08 },
  { x: 41.0, rot: 0, scale: 1, shadow: 0.08 },
  { x: 64.0, rot: 0, scale: 1, shadow: 0.08 },
];

const CARD_IN = [0.15, 0.20, 0.25]; // staggered starts
const CARD_DUR = 0.45;

function renderPulloutWords(text: string) {
  return text.split(" ").map((word, i) => (
    <span key={i} className="word-mask">
      <span className="word-pullout-inner">{word}</span>
    </span>
  ));
}

export default function FanOutHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  
  const heroTextRef = useRef<HTMLDivElement>(null);
  const workTextRef = useRef<HTMLDivElement>(null);
  
  const card1Ref = useRef<HTMLElement>(null);
  const card2Ref = useRef<HTMLElement>(null);
  const card3Ref = useRef<HTMLElement>(null);
  
  const caption1Ref = useRef<HTMLDivElement>(null);
  const caption2Ref = useRef<HTMLDivElement>(null);
  const caption3Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      const win = window as unknown as { __ZEN10_MOUNTED__?: string[] };
      win.__ZEN10_MOUNTED__ ??= [];
      if (!win.__ZEN10_MOUNTED__.includes("FanOutHero v3.0 (Bare Photographs 16:10)")) {
        win.__ZEN10_MOUNTED__.push("FanOutHero v3.0 (Bare Photographs 16:10)");
      }
    }

    // Step 3: Signal immediately when hero component is mounted & CSS start positions applied
    (window as unknown as { __ZEN10_HERO_READY__?: boolean }).__ZEN10_HERO_READY__ = true;
    window.dispatchEvent(new Event("zen10:hero-ready"));

    let played = false;

    const playHeroReveal = () => {
      if (played) return;
      played = true;

      if (!heroTextRef.current) return;

      const titleMask = heroTextRef.current.querySelector<HTMLElement>(".hero-title-mask");
      const leadCopy  = heroTextRef.current.querySelector<HTMLElement>(".fan-lead");
      const ctas      = heroTextRef.current.querySelector<HTMLElement>(".fan-ctas");

      const wordInners = heroTextRef.current.querySelectorAll<HTMLElement>(".word-pullout-inner");
      gsap.set(wordInners, { clearProps: "all" });

      const tl = gsap.timeline();

      if (titleMask) {
        tl.fromTo(
          titleMask,
          { clipPath: "inset(0 100% 0 0)" },
          { clipPath: "inset(0 0% 0 0)", duration: 0.45, ease: "power3.inOut" },
          0
        );
      }

      if (leadCopy) {
        gsap.set(leadCopy, { opacity: 0, y: 8 });
        tl.to(leadCopy, {
          opacity: 1, y: 0,
          duration: 0.30, ease: "power1.out",
        }, ">0.15");
      }

      if (ctas) {
        gsap.set(ctas, { opacity: 0, scale: 0.92, y: 15 });
        tl.to(ctas, {
          opacity: 1, scale: 1, y: 0,
          duration: 0.35, ease: "back.out(1.7)",
        }, ">0.10");
      }
    };

    if (!document.documentElement.classList.contains("loader-active")) {
      requestAnimationFrame(() => requestAnimationFrame(playHeroReveal));
    }

    window.addEventListener("zen10:loader-complete", playHeroReveal);

    return () => {
      window.removeEventListener("zen10:loader-complete", playHeroReveal);
    };
  }, []);

  useGSAP(() => {
    gsap.registerPlugin(ScrollTrigger);

    const checkMobile = () => window.innerWidth < 900;
    if (checkMobile()) return;

    // Sticky Scroll Animation wrapper (height 240vh)
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.6,
        pin: stickyRef.current,
        pinSpacing: false,
      }
    });

    // 1. 0.00–0.28: Hero text departs
    tl.to(heroTextRef.current, {
      y: -90,
      opacity: 0,
      filter: "blur(5px)",
      duration: 0.28,
      ease: "none"
    }, 0);

    // 2. 0.15–0.70: THE FAN OPENS (Staggered bare photo separations)
    // Photo 1: X 52.0vw -> 18.0vw, rot -5.0° -> 0, scale 1.00 -> 1.00, shadow 0.16 -> 0.08
    tl.fromTo(card1Ref.current, {
      x: `${START[0].x}vw`,
      rotation: START[0].rot,
      scale: START[0].scale,
      boxShadow: `0 14px 44px rgba(20,19,17,${START[0].shadow})`
    }, {
      x: `${END[0].x}vw`,
      rotation: END[0].rot,
      scale: END[0].scale,
      boxShadow: `0 6px 20px rgba(20,19,17,${END[0].shadow})`,
      duration: CARD_DUR,
      ease: "none"
    }, CARD_IN[0]);

    // Photo 2: X 60.5vw -> 41.0vw, rot -2.2° -> 0, scale 0.94 -> 1.00, shadow 0.16 -> 0.08
    tl.fromTo(card2Ref.current, {
      x: `${START[1].x}vw`,
      rotation: START[1].rot,
      scale: START[1].scale,
      boxShadow: `0 14px 44px rgba(20,19,17,${START[1].shadow})`
    }, {
      x: `${END[1].x}vw`,
      rotation: END[1].rot,
      scale: END[1].scale,
      boxShadow: `0 6px 20px rgba(20,19,17,${END[1].shadow})`,
      duration: CARD_DUR,
      ease: "none"
    }, CARD_IN[1]);

    // Photo 3: X 68.0vw -> 64.0vw, rot 1.6° -> 0, scale 0.88 -> 1.00, shadow 0.16 -> 0.08
    tl.fromTo(card3Ref.current, {
      x: `${START[2].x}vw`,
      rotation: START[2].rot,
      scale: START[2].scale,
      boxShadow: `0 14px 44px rgba(20,19,17,${START[2].shadow})`
    }, {
      x: `${END[2].x}vw`,
      rotation: END[2].rot,
      scale: END[2].scale,
      boxShadow: `0 6px 20px rgba(20,19,17,${END[2].shadow})`,
      duration: CARD_DUR,
      ease: "none"
    }, CARD_IN[2]);

    // 3. 0.42–0.66: Selected Work headings fade up behind the cards
    tl.to(workTextRef.current, {
      opacity: 1,
      y: 0,
      duration: 0.24,
      ease: "none"
    }, 0.42);

    // 4. 0.64–0.84: Card captions rise
    tl.to(caption1Ref.current, {
      opacity: 1,
      y: 0,
      duration: 0.20,
      ease: "none"
    }, 0.64);
    
    tl.to(caption2Ref.current, {
      opacity: 1,
      y: 0,
      duration: 0.20,
      ease: "none"
    }, 0.70);

    tl.to(caption3Ref.current, {
      opacity: 1,
      y: 0,
      duration: 0.20,
      ease: "none"
    }, 0.76);

  }, { scope: containerRef });

  return (
    <div ref={containerRef} className="relative w-full min-h-[240vh] bg-paper">
      {/* Sticky Stage wrapper */}
      <div 
        ref={stickyRef} 
        className="w-full h-screen overflow-hidden relative flex flex-col justify-center items-center"
      >
        {/*
          Heading order note (SEO): .fan-hero-text (h1) is placed before
          .fan-work-text (h2) in DOM/reading order so the document's single
          h1 precedes its first h2, even though the h2 group is drawn
          beneath it (z-index 5 vs 10). Both blocks are `position: absolute`
          inside this sticky stage, so DOM order has no effect on the
          animated visual stacking or timing — only z-index does. Do not
          reorder without re-checking fan-out-hero.css.
        */}

        {/* z-index 10: Hero Left-aligned Core Text */}
        <div
          ref={heroTextRef}
          className="fan-hero-text pointer-events-none"
        >
          <h1 className="fan-headline">
            <span className="hero-title-mask">
              {renderPulloutWords("Websites and tools, built with care.")}
            </span>
          </h1>
          <p className="fan-lead text-ink-2">
            {renderPulloutWords("A design studio in Bangalore MG Road making premium web work at honest prices.")}
          </p>
          <div className="fan-ctas pointer-events-auto">
            <Link
              href="/work"
              className="px-6 py-3 bg-jade text-paper font-mono text-xs tracking-wider uppercase font-medium hover:bg-jade-hover transition-colors rounded-none"
            >
              See our work →
            </Link>
            <Link
              href="/studio#services"
              className="px-6 py-3 border border-hairline text-ink font-mono text-xs tracking-wider uppercase font-medium hover:bg-paper-sunken transition-colors rounded-none"
            >
              What we do
            </Link>
          </div>
        </div>

        {/* z-index 5: Selected Work Headings */}
        <div
          ref={workTextRef}
          className="fan-work-text pointer-events-none translate-y-12"
        >
          <div className="text-t-meta text-jade mb-4 tracking-[0.14em]">02 / SELECTED WORK</div>
          <h2 className="t-d1 text-ink text-center max-w-[20ch]">Selected work.</h2>
        </div>

        {/* z-index 8: Pinned Stage Bare Photographs */}
        <div className="absolute inset-0 z-8 pointer-events-none select-none">
          {/* Photo 1: BK Overseas (Flagship - Front of Stack) */}
          <article
            ref={card1Ref}
            data-card="0"
            className="fan-card hidden md:block"
            style={{ zIndex: 3 }}
          >
            <Link href="/work/bk-overseas" className="fan-photo">
              <Image
                src="/work/bk-overseas/desktop.webp"
                alt="BK Overseas Admissions Studio"
                fill
                sizes="(max-width: 899px) 88vw, 22vw"
                priority
                loading="eager"
                className="fan-photo__img"
              />
            </Link>
            <div 
              ref={caption1Ref}
              className="fan-card-caption"
            >
              <span className="fan-card-caption__label">EDUCATION · 2025</span>
              <h3 className="fan-card-caption__title">BK Overseas</h3>
              <p className="fan-card-caption__desc">A boutique MBBS admissions studio.</p>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  window.open("https://bkoverseas.com", "_blank", "noopener,noreferrer");
                }}
                className="fan-card-caption__live"
              >
                Visit site ↗
              </button>
            </div>
          </article>

          {/* Photo 2: Melius Overseas */}
          <article
            ref={card2Ref}
            data-card="1"
            className="fan-card hidden md:block"
            style={{ zIndex: 2 }}
          >
            <Link href="/work/melius-overseas" className="fan-photo">
              <Image
                src="/work/melius/desktop.webp"
                alt="Melius Overseas Placement Portal"
                fill
                sizes="(max-width: 899px) 88vw, 22vw"
                className="fan-photo__img"
              />
            </Link>
            <div 
              ref={caption2Ref}
              className="fan-card-caption"
            >
              <span className="fan-card-caption__label">EDUCATION · 2025</span>
              <h3 className="fan-card-caption__title">Melius Overseas</h3>
              <p className="fan-card-caption__desc">European medical placement portal.</p>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  window.open("https://melius-overseas-three.vercel.app", "_blank", "noopener,noreferrer");
                }}
                className="fan-card-caption__live"
              >
                Visit site ↗
              </button>
            </div>
          </article>

          {/* Photo 3: Kadai Restaurant */}
          <article
            ref={card3Ref}
            data-card="2"
            className="fan-card hidden md:block"
            style={{ zIndex: 1 }}
          >
            <Link href="/work/kadai" className="fan-photo">
              <Image
                src="/work/kadai/desktop.webp"
                alt="Kadai Restaurant Identity"
                fill
                sizes="(max-width: 899px) 88vw, 22vw"
                className="fan-photo__img"
              />
            </Link>
            <div 
              ref={caption3Ref}
              className="fan-card-caption"
            >
              <span className="fan-card-caption__label">HOSPITALITY · 2025</span>
              <h3 className="fan-card-caption__title">Kadai Restaurant</h3>
              <p className="fan-card-caption__desc">Multi-cuisine fine dine hearth & brand.</p>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  window.open("https://kadai-silk.vercel.app", "_blank", "noopener,noreferrer");
                }}
                className="fan-card-caption__live"
              >
                Visit site ↗
              </button>
            </div>
          </article>
        </div>
      </div>

      {/* Mobile-only static fallback vertical stack (below 900px width) */}
      <div className="md:hidden flex flex-col gap-12 px-6 py-16 bg-paper relative z-20">
        <div className="text-center mb-8">
          <div className="text-xs font-mono text-jade tracking-widest mb-2">02 / SELECTED WORK</div>
          <h2 className="t-d2 text-ink">Selected work.</h2>
        </div>
        
        {/* BK Overseas mobile card */}
        <article className="w-full flex flex-col border border-hairline bg-paper-raised p-4 gap-4">
          <Link href="/work/bk-overseas" className="fan-photo">
            <Image src="/work/bk-overseas/desktop.webp" alt="BK Overseas homepage, showing the deep navy hero and editorial marquee" fill sizes="100vw" priority loading="eager" className="fan-photo__img" />
          </Link>
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center text-xs font-mono text-ink-3">
              <span>EDUCATION · 2025</span>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  window.open("https://bkoverseas.com", "_blank", "noopener,noreferrer");
                }}
                className="hover:text-jade text-ink-2 font-medium underline underline-offset-2"
              >
                Visit site ↗
              </button>
            </div>
            <Link href="/work/bk-overseas">
              <h3 className="t-d3 text-ink mt-1 hover:text-jade transition-colors">BK Overseas</h3>
            </Link>
            <p className="t-small text-ink-2">A boutique MBBS admissions studio.</p>
          </div>
        </article>

        {/* Melius Overseas mobile card */}
        <article className="w-full flex flex-col border border-hairline bg-paper-raised p-4 gap-4">
          <Link href="/work/melius-overseas" className="fan-photo">
            <Image src="/work/melius/desktop.webp" alt="Melius Overseas homepage, showing the 3-step medical placement roadmap and partner university marquee" fill sizes="100vw" className="fan-photo__img" />
          </Link>
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center text-xs font-mono text-ink-3">
              <span>EDUCATION · 2025</span>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  window.open("https://melius-overseas-three.vercel.app", "_blank", "noopener,noreferrer");
                }}
                className="hover:text-jade text-ink-2 font-medium underline underline-offset-2"
              >
                Visit site ↗
              </button>
            </div>
            <Link href="/work/melius-overseas">
              <h3 className="t-d3 text-ink mt-1 hover:text-jade transition-colors">Melius Overseas</h3>
            </Link>
            <p className="t-small text-ink-2">European medical placement portal.</p>
          </div>
        </article>

        {/* Kadai mobile card */}
        <article className="w-full flex flex-col border border-hairline bg-paper-raised p-4 gap-4">
          <Link href="/work/kadai" className="fan-photo">
            <Image src="/work/kadai/desktop.webp" alt="Kadai restaurant homepage, showing the dark luxury hearth atmosphere and gold accents" fill sizes="100vw" className="fan-photo__img" />
          </Link>
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center text-xs font-mono text-ink-3">
              <span>HOSPITALITY · 2025</span>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  window.open("https://kadai-silk.vercel.app", "_blank", "noopener,noreferrer");
                }}
                className="hover:text-jade text-ink-2 font-medium underline underline-offset-2"
              >
                Visit site ↗
              </button>
            </div>
            <Link href="/work/kadai">
              <h3 className="t-d3 text-ink mt-1 hover:text-jade transition-colors">Kadai Restaurant</h3>
            </Link>
            <p className="t-small text-ink-2">Multi-cuisine fine dine hearth & brand.</p>
          </div>
        </article>
      </div>
    </div>
  );
}
