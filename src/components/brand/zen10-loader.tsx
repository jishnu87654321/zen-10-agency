"use client";
import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import "./zen10-loader.css";

export default function Zen10Loader() {
  const [isMounted, setIsMounted] = useState(true);

  const overlayRef   = useRef<HTMLDivElement>(null);
  const lockupRef    = useRef<HTMLDivElement>(null);
  const titleRef     = useRef<HTMLDivElement>(null);
  const textRef      = useRef<HTMLDivElement>(null);
  const lineRef      = useRef<HTMLDivElement>(null);
  const tlRef        = useRef<gsap.core.Timeline | null>(null);
  const navStart     = useRef(0);

  useLayoutEffect(() => {
    navStart.current = performance.now();

    // ── Boot manifest registration (always first, sync) ───────────────────
    if (process.env.NODE_ENV !== "production") {
      const win = window as unknown as { __ZEN10_MOUNTED__?: string[] };
      win.__ZEN10_MOUNTED__ ??= [];
      win.__ZEN10_MOUNTED__.push("Zen10Loader v12.0 (Speeder Motion Loader)");
    }

    const params = new URLSearchParams(window.location.search);
    const skip   = params.get("loader") === "skip";
    const debug  = params.get("loaderDebug") === "1";
    const test   = params.get("loaderTest") === "1";
    const slow   = params.get("loader") === "slow";
    const inject = params.get("__injectError") === "1";
    const noMo   = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const willPlay = !noMo && !skip;
    const reason = skip ? "skip-param" : noMo ? "reduced-motion" : "fresh-load";

    console.log(
      `%c[Zen10Loader] v12.0 · reducedMotion=${noMo} · willPlay=${willPlay} · reason=${reason}`,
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

    // Synchronous initial states (prevents 0ms flash)
    gsap.set(overlayRef.current, { clipPath: "inset(0 0 0% 0)" });
    if (titleRef.current) gsap.set(titleRef.current, { opacity: 0, y: 10 });
    gsap.set(textRef.current,    { opacity: 0, y: 10 });
    gsap.set(lineRef.current,    { scaleX: 0, transformOrigin: "left center" });
    gsap.set(lockupRef.current,  { scale: 1, opacity: 1 });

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

        console.log("%c[Zen10Loader] v12.0 VISIBILITY REPORT", "font-weight:bold;color:#1F4D42");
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
          document.documentElement.classList.remove("loader-active");
          document.body.style.overflow = "visible";
          if (overlayRef.current) overlayRef.current.style.willChange = "auto";
          setIsMounted(false);
        },
      });
      if (slow) tl.timeScale(0.25);
      tlRef.current = tl;

      // --- SPEEDER LOADER TIMELINE ---

      // Beat 1 (0.00s – 0.50s): ZEN10 Brand Logo Title + Tagline entrance
      if (titleRef.current) {
        tl.to(titleRef.current, {
          opacity: 1, y: 0, duration: 0.40, ease: "power1.out",
        }, 0.10);
      }

      tl.to(textRef.current!, {
        opacity: 1, y: 0, duration: 0.40, ease: "power1.out",
      }, 0.15);

      tl.to(lineRef.current!, {
        scaleX: 1, duration: 0.40, ease: "power2.inOut",
      }, 0.15);

      // Beat 2 (0.50s – 0.90s): Lockup hold
      tl.addLabel("holdEnd", 0.90);

      // Fade out lockup content slightly before wipe
      tl.to(lockupRef.current!, {
        scale: 0.90, opacity: 0, duration: 0.25, ease: "power1.in",
      }, "holdEnd");

      // Beat 3 (0.90s – 1.50s): Smooth bottom-up curtain wipe (clip-path, 0.6s, power3.inOut)
      if (overlayRef.current) overlayRef.current.style.willChange = "clip-path";

      let wipeStart = 0;
      const measurements: Array<{ f: number; ms: number; cov: string }> = [];
      let frameCounter = 0;
      let tracking = false;

      tl.to(overlayRef.current!, {
        clipPath: "inset(0 0 100% 0)",
        duration: 0.60,
        ease: "power3.inOut",
        onStart: () => {
          if (!test) return;
          wipeStart = performance.now();
          tracking = true;

          const trackFrame = () => {
            if (!tracking) return;
            const now = performance.now();
            const elapsedMs = Math.round(now - wipeStart);
            const overlayEl = overlayRef.current;
            let covPct = "0%";
            if (overlayEl) {
              const cp = getComputedStyle(overlayEl).clipPath;
              const match = cp.match(/inset\(0px 0px ([\d.]+)%/);
              if (match) {
                covPct = `${(100 - parseFloat(match[1])).toFixed(1)}%`;
              }
            }
            measurements.push({ f: frameCounter++, ms: elapsedMs, cov: covPct });
            if (elapsedMs < 750) {
              requestAnimationFrame(trackFrame);
            }
          };
          requestAnimationFrame(trackFrame);
        },
        onComplete: () => {
          if (!test) return;
          tracking = false;
          console.log("%c[Zen10Loader] v12.0 WIPE MEASUREMENT", "font-weight:bold;color:#1F4D42");
          console.table(measurements);
          const count = measurements.length;
          const pass = count >= 14 && count <= 20;
          console.log(
            `%cframes in wipe: ${count} (target 16-18) ${pass ? "✓ PASS" : "✗ FAIL"}`,
            pass ? "color:green;font-weight:bold" : "color:red;font-weight:bold"
          );
        },
      }, "holdEnd");

      // Handoff event at 1.20s (halfway through wipe)
      tl.add(() => {
        window.dispatchEvent(new CustomEvent("zen10:loader-complete"));
      }, "holdEnd+=0.30");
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
      {/* Full-Screen Longfazer Speed Lines */}
      <div className="longfazers">
        <span></span>
        <span></span>
        <span></span>
        <span></span>
      </div>

      {/* Speeder Vehicle Stage */}
      <div ref={lockupRef} className="speeder-stage flex flex-col items-center justify-center">
        {/* Speeder Vehicle Structure */}
        <div className="loader">
          <span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
          </span>
          <div className="base">
            <span></span>
            <div className="face"></div>
          </div>
        </div>

        {/* Brand Logo & Tagline */}
        <div className="zen10-speeder-brand">
          <div ref={titleRef} className="zen10-speeder-title">
            ZEN10
          </div>
          <div ref={textRef} className="zen10-speeder-tagline">
            Websites and tools, built with care.
          </div>
          <div className="zen10-speeder-rule-wrap">
            <div ref={lineRef} className="zen10-speeder-rule" />
          </div>
        </div>
      </div>
    </div>
  );
}
