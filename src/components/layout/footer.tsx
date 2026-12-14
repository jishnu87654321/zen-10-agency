"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";

export default function Footer() {
  const [progress, setProgress] = useState(0);
  const [istTime, setIstTime] = useState("");
  const [copied, setCopied] = useState(false);
  const spacerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      const win = window as unknown as { __ZEN10_MOUNTED__?: string[] };
      win.__ZEN10_MOUNTED__ ??= [];
      win.__ZEN10_MOUNTED__.push("Footer v1.0");
    }

    // 1. Live IST Clock
    const updateTime = () => {
      const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
      setIstTime(formatter.format(new Date()) + " IST");
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);

    // 2. Y-Scroll Curtain Progress Tracker
    const handleScroll = () => {
      if (!spacerRef.current) return;
      const rect = spacerRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const totalScrollable = rect.height;
      const scrolledIntoView = viewportHeight - rect.top;
      
      const p = Math.min(1, Math.max(0, scrolledIntoView / totalScrollable));
      setProgress(p);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      clearInterval(interval);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText("zen10inquiry@gmail.com");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Helper to calculate interpolation values for sub-animations
  const getInterpolation = (start: number, end: number, current: number) => {
    const val = (current - start) / (end - start);
    return Math.min(1, Math.max(0, val));
  };

  // 1. Wordmark letters: Z-E-N-1-0 stagger config
  const letters = ["Z", "E", "N", "1", "0"];
  const letterProgress = letters.map((_, i) => {
    const start = 0.18 + i * 0.08;
    const end = start + 0.16;
    return getInterpolation(start, end, progress);
  });

  // 2. Ensō stroke draw config
  const ensoArcProgress = getInterpolation(0.34, 0.54, progress);
  const ensoLineProgress = getInterpolation(0.54, 0.62, progress);

  // 3. Hairline divider config
  const hairlineProgress = getInterpolation(0.74, 0.92, progress);

  return (
    <>
      {/* Fixed Footer Reveal Curtain */}
      <div
        className="fixed inset-x-0 bottom-0 h-[100svh] bg-paper-sunken z-1 select-none flex flex-col justify-end px-6 pb-8 md:px-[clamp(1.25rem,5vw,6rem)]"
        style={{ pointerEvents: progress > 0.1 ? "auto" : "none" }}
      >
        {/* Vector Field lines (Textural Background) */}
        <div 
          className="absolute inset-0 grid grid-cols-3 grid-rows-2 p-12 opacity-[0.12] pointer-events-none"
          style={{
            opacity: getInterpolation(0.45, 0.70, progress) * 0.15
          }}
        >
          {[...Array(6)].map((_, i) => (
            <div key={i} className="border border-jade/30 flex items-center justify-center p-8">
              <div className="w-16 h-16 border border-dashed border-jade/20 rounded-full" />
            </div>
          ))}
        </div>

        <div className="max-w-[1440px] mx-auto w-full relative z-10 flex flex-col gap-12">
          {/* Main wordmark and logo lockup */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            {/* Split letter wordmark */}
            <div className="flex overflow-hidden">
              {letters.map((char, i) => (
                <div
                  key={i}
                  className="font-display font-medium text-[clamp(4.5rem,14vw,14rem)] leading-[0.8] tracking-[-0.05em] text-ink"
                  style={{
                    transform: `translateY(${(1 - letterProgress[i]) * 100}%)`,
                    filter: `blur(${(1 - letterProgress[i]) * 12}px)`,
                    opacity: letterProgress[i],
                    willChange: "transform, opacity, filter"
                  }}
                >
                  {char}
                </div>
              ))}
            </div>

            {/* Self-drawing Ensō Mark */}
            <div className="footer-mark-wrapper w-[180px] h-[117px] shrink-0">
              <svg viewBox="0 0 160 104" fill="none" className="footer-mark w-full h-full text-jade">
                {/* Arc path */}
                <path
                  d="M 81.88 8.27 A 49.25 50 0 1 0 101.08 27.76"
                  stroke="currentColor"
                  strokeWidth="9"
                  strokeLinecap="butt"
                  strokeDasharray="328"
                  style={{
                    strokeDashoffset: 328 - 328 * ensoArcProgress,
                    willChange: "stroke-dashoffset"
                  }}
                />
                {/* Line path */}
                <line
                  x1="126.5"
                  y1="2"
                  x2="126.5"
                  y2="102"
                  stroke="currentColor"
                  strokeWidth="9"
                  strokeLinecap="butt"
                  strokeDasharray="100"
                  style={{
                    strokeDashoffset: 100 - 100 * ensoLineProgress,
                    willChange: "stroke-dashoffset"
                  }}
                />
              </svg>
            </div>
          </div>

          {/* Links & Contact sections */}
          <div 
            className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4 transition-all duration-500"
            style={{
              opacity: getInterpolation(0.52, 0.78, progress),
              transform: `translateY(${(1 - getInterpolation(0.52, 0.78, progress)) * 24}px)`
            }}
          >
            <div>
              <h4 className="t-meta text-ink-3 mb-4">NAVIGATE</h4>
              <ul className="flex flex-col gap-2 text-sm font-mono font-medium">
                <li><Link href="/work" className="hover:text-jade transition-colors">WORK</Link></li>
                <li><Link href="/motion" className="hover:text-jade transition-colors">MOTION</Link></li>
                <li><Link href="/studio" className="hover:text-jade transition-colors">STUDIO</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="t-meta text-ink-3 mb-4">SERVICES</h4>
              <ul className="flex flex-col gap-2 text-sm font-mono font-medium">
                <li>Websites</li>
                <li>Custom Tools</li>
                <li>Motion & Brand</li>
              </ul>
            </div>
            <div>
              <h4 className="t-meta text-ink-3 mb-4">CONNECT</h4>
              <ul className="flex flex-col gap-2 text-sm font-mono font-medium">
                <li><a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="hover:text-jade transition-colors">TWITTER</a></li>
                <li><a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="hover:text-jade transition-colors">LINKEDIN</a></li>
                <li><a href="https://github.com" target="_blank" rel="noopener noreferrer" className="hover:text-jade transition-colors">GITHUB</a></li>
              </ul>
            </div>
            <div className="col-span-2 md:col-span-1">
              <h4 className="t-meta text-ink-3 mb-4">CONTACT</h4>
              <button 
                onClick={handleCopy}
                className="group flex flex-col items-start gap-1 font-mono text-sm font-medium hover:text-jade transition-colors text-left"
              >
                <span>zen10inquiry@gmail.com</span>
                <span className="text-[10px] text-ink-3 group-hover:text-jade transition-colors uppercase">
                  {copied ? "Copied ✓" : "Click to copy email"}
                </span>
              </button>
            </div>
          </div>

          {/* Divider hairline */}
          <div className="w-full h-[1px] bg-hairline relative">
            <div 
              className="absolute inset-y-0 left-1/2 -translate-x-1/2 h-full bg-jade transition-all duration-300"
              style={{
                width: `${hairlineProgress * 100}%`
              }}
            />
          </div>

          {/* Bottom baseline */}
          <div 
            className="flex flex-col sm:flex-row justify-between items-center gap-4 t-meta text-ink-3"
            style={{
              opacity: getInterpolation(0.84, 1.00, progress)
            }}
          >
            <div>© 2026 ZEN10 STUDIO · Bangalore MG Road, India</div>
            <div className="flex items-center gap-6 font-mono text-xs">
              <Link href="/privacy" className="hover:text-jade transition-colors">PRIVACY POLICY</Link>
              <span className="text-hairline">•</span>
              <Link href="/terms" className="hover:text-jade transition-colors">TERMS OF SERVICE</Link>
            </div>
            <div className="font-mono font-medium text-xs tracking-wider">{istTime}</div>
          </div>
        </div>
      </div>

      {/* Footer Spacer in the layout page flow */}
      <div ref={spacerRef} className="footer-spacer w-full h-[100svh] pointer-events-none" />
    </>
  );
}
