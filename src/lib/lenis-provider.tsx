"use client";
import { createContext, useContext, useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// The Lenis instance is exposed as a ref, not state: nothing currently
// consuming useLenis() needs a re-render when the instance appears (it's
// read imperatively, same as any other external-library handle), and a
// ref sidesteps calling setState synchronously inside the effect body
// below (react-hooks/set-state-in-effect) since instance creation is a
// one-shot side effect, not a subscription reacting to external updates.
const LenisContext = createContext<React.RefObject<Lenis | null> | null>(null);
export const useLenis = () => useContext(LenisContext);

export function LenisProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const raf = useRef<(t: number) => void>(undefined);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = window.matchMedia("(pointer: coarse)").matches;
    if (reduced || touch) return;                 // native scroll on touch + reduced motion

    const l = new Lenis({ lerp: 0.085, wheelMultiplier: 1, smoothWheel: true });
    l.on("scroll", ScrollTrigger.update);          // ← MANDATORY. Without this every
    raf.current = (t: number) => l.raf(t * 1000);  //   ScrollTrigger reads stale scroll.
    gsap.ticker.add(raf.current);
    gsap.ticker.lagSmoothing(0);
    lenisRef.current = l;

    return () => {
      if (raf.current) gsap.ticker.remove(raf.current);
      l.destroy();
      lenisRef.current = null;
    };
  }, []);

  return <LenisContext.Provider value={lenisRef}>{children}</LenisContext.Provider>;
}
