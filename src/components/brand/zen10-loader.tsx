"use client";
import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import Zen10Mark from "./zen10-mark";
import "./zen10-loader.css";

export default function Zen10Loader() {
  const [isMounted, setIsMounted] = useState(true);

  const overlayRef = useRef<HTMLDivElement>(null);
  const lockupRef  = useRef<HTMLDivElement>(null);
  const markRef    = useRef<HTMLDivElement>(null);
  const textRef    = useRef<HTMLDivElement>(null);
  const lineRef    = useRef<HTMLDivElement>(null);
  const tlRef      = useRef<gsap.core.Timeline | null>(null);

  useLayoutEffect(() => {
    // ── Boot manifest registration (always first, sync) ───────────────────
    if (process.env.NODE_ENV !== "production") {
      const win = window as unknown as { __ZEN10_MOUNTED__?: string[] };
      win.__ZEN10_MOUNTED__ ??= [];
      win.__ZEN10_MOUNTED__.push("Zen10Loader v14.0 (Light Theme Staggered Loader)");
    }

    const params = new URLSearchParams(window.location.search);
    const skip   = params.get("loader") === "skip";
    const debug  = params.get("loaderDebug") === "1";
    const slow   = params.get("loader") === "slow";
    const inject = params.get("__injectError") === "1";
    const noMo   = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Phone / coarse-pointer check for static phone treatment
    const isPhone = window.matchMedia(
      "(max-width: 599px), (pointer: coarse) and (max-width: 900px)"
    ).matches;

    const willPlay = !noMo && !skip && !isPhone;
    const reason = skip ? "skip-param" : noMo ? "reduced-motion" : isPhone ? "phone-device" : "fresh-load";

    console.log(
      `%c[Zen10Loader] v14.0 · lightTheme=true · reducedMotion=${noMo} · isPhone=${isPhone} · willPlay=${willPlay} · reason=${reason}`,
      "color:#1F4D42;font-weight:bold"
    );

    const dismiss = () => {
      document.documentElement.classList.remove("loader-active");
      document.body.style.overflow = "visible";
      window.dispatchEvent(new CustomEvent("zen10:loader-complete"));
      setIsMounted(false);
    };

    if (!willPlay) {
      dismiss();
      return;
    }

    // ── Scroll-lock ───────────────────────────────────────────────────────
    document.documentElement.classList.add("loader-active");

    // ── Hard failsafe (5s) ────────────────────────────────────────────────
    const failsafe = setTimeout(() => {
      console.warn("[Zen10Loader] Failsafe exit triggered");
      dismiss();
    }, 5000);

    // ── Ref guard ────────────────────────────────────────────────────────
    if (!overlayRef.current || !lockupRef.current || !textRef.current || !lineRef.current) {
      clearTimeout(failsafe);
      dismiss();
      return;
    }

    // Synchronous initial states (prevents flash & stuck inline blurs)
    gsap.set(overlayRef.current, { clipPath: "inset(0 0 0% 0)", filter: "none" });
    if (markRef.current) gsap.set(markRef.current, { opacity: 0, scale: 0.90, filter: "none" });
    gsap.set(textRef.current, { opacity: 0, y: -12, filter: "none" });
    gsap.set(lineRef.current, { scaleX: 0, transformOrigin: "center center" });
    gsap.set(lockupRef.current, { opacity: 1, scale: 1, filter: "none" });

    // ── VISIBILITY DIAGNOSTIC REPORT (?loaderDebug=1) ────────────────────
    if (debug) {
      setTimeout(() => {
        const el = overlayRef.current;
        const rect = el ? el.getBoundingClientRect() : null;
        const style = el ? getComputedStyle(el) : null;
        const coversViewport = rect
          ? rect.width >= window.innerWidth && rect.height >= window.innerHeight
          : false;

        const report = {
          "in DOM": !!el,
          "z-index": style ? style.zIndex : "null",
          "opacity": style ? style.opacity : "null",
          "display": style ? style.display : "null",
          "visibility": style ? style.visibility : "null",
          "position": style ? style.position : "null",
          "background": style ? style.backgroundColor : "null",
          "clip-path": style ? style.clipPath : "null",
          "rect w×h": rect ? `${Math.round(rect.width)}×${Math.round(rect.height)}` : "0×0",
          "covers viewport": coversViewport,
          "html.loader-active": document.documentElement.classList.contains("loader-active"),
        };

        console.log("%c[Zen10Loader] v14.0 VISIBILITY REPORT", "font-weight:bold;color:#1F4D42");
        console.table(report);
      }, 250);
    }

    // Build timeline
    const buildTimeline = () => {
      if (inject) {
        clearTimeout(failsafe);
        dismiss();
        throw new Error("Deliberate injected loader error for safety test");
      }

      const tl = gsap.timeline({
        onComplete: () => {
          clearTimeout(failsafe);
          // Complete cleanup of inline styles & filters to prevent stuck states
          if (markRef.current) gsap.set(markRef.current, { clearProps: "all" });
          if (textRef.current) gsap.set(textRef.current, { clearProps: "all" });
          if (lineRef.current) gsap.set(lineRef.current, { clearProps: "all" });
          if (lockupRef.current) gsap.set(lockupRef.current, { clearProps: "all" });
          if (overlayRef.current) {
            overlayRef.current.style.willChange = "auto";
            gsap.set(overlayRef.current, { clearProps: "all" });
          }

          document.documentElement.classList.remove("loader-active");
          document.body.style.overflow = "visible";
          setIsMounted(false);
        },
      });
      if (slow) tl.timeScale(0.25);
      tlRef.current = tl;

      // ── LIGHT THEME STAGGERED TIMELINE ──
      // Beat 1 (0.05s – 0.45s): Ensō Mark Entrance First
      if (markRef.current) {
        tl.to(markRef.current, {
          opacity: 1, scale: 1, duration: 0.45, ease: "power2.out",
        }, 0.05);
      }

      // Beat 2 (0.45s – 0.85s): AFTER the mark animates, tagline wordings slide DOWN & fade in
      tl.to(textRef.current!, {
        opacity: 1, y: 0, duration: 0.40, ease: "power2.out",
      }, 0.42);

      tl.to(lineRef.current!, {
        scaleX: 1, duration: 0.35, ease: "power2.inOut",
      }, 0.50);

      // Beat 3 (0.85s – 1.15s): Hold phase
      tl.addLabel("holdEnd", 1.15);

      // Fade out lockup content before curtain wipe
      tl.to(lockupRef.current!, {
        scale: 0.95, opacity: 0, duration: 0.25, ease: "power1.in",
      }, "holdEnd");

      // Beat 4 (1.15s – 1.65s): Smooth bottom-up curtain wipe reveal
      if (overlayRef.current) overlayRef.current.style.willChange = "clip-path";

      tl.to(overlayRef.current!, {
        clipPath: "inset(0 0 100% 0)",
        duration: 0.50,
        ease: "power3.inOut",
      }, "holdEnd");

      // Handoff event at 1.40s (halfway through wipe)
      tl.add(() => {
        window.dispatchEvent(new CustomEvent("zen10:loader-complete"));
      }, "holdEnd+=0.25");
    };

    // Hero readiness & font gate
    const heroReadyPromise = new Promise<void>(res => {
      if ((window as any).__ZEN10_HERO_READY__) return res();
      window.addEventListener("zen10:hero-ready", () => res(), { once: true });
    });

    const heroImages = Array.from(
      document.querySelectorAll<HTMLImageElement>(".fan-hero-text img, .fan-card img")
    );
    const imgDecodes = heroImages.map(img =>
      img.decode?.().catch(() => null) ?? Promise.resolve(null)
    );

    Promise.race([
      Promise.all([document.fonts.ready, heroReadyPromise, ...imgDecodes]),
      new Promise<void>(r => setTimeout(r, 2500)),
    ]).then(buildTimeline);

    return () => {
      clearTimeout(failsafe);
      document.documentElement.classList.remove("loader-active");
      document.body.style.overflow = "visible";
      tlRef.current?.kill();
    };
  }, []);

  if (!isMounted) return null;

  return (
    <div
      ref={overlayRef}
      data-loader-overlay="true"
      className="zen10-loader"
    >
      {/* Symmetric Hairlines (Single Grid Parent) */}
      <div className="loader-rules" />

      {/* Centered Content Block */}
      <div ref={lockupRef} className="loader__content">
        <div ref={markRef} className="loader__mark">
          <Zen10Mark strokeColor="#141311" />
        </div>
        <div ref={textRef} className="loader__tagline">
          Websites and tools, built with care.
        </div>
        <div className="loader__underline-wrap">
          <div ref={lineRef} className="loader__underline" />
        </div>
      </div>
    </div>
  );
}
