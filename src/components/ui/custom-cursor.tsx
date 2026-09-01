"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = window.matchMedia("(pointer: coarse)").matches;
    if (reduced || touch) return;

    const mouse = { x: 0, y: 0 };
    const dot = { x: 0, y: 0 };
    const ring = { x: 0, y: 0 };

    const onMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      
      if (!visible) {
        setVisible(true);
        // Instant lock on first move to prevent sliding in from (0,0)
        dot.x = mouse.x;
        dot.y = mouse.y;
        ring.x = mouse.x;
        ring.y = mouse.y;
        gsap.set(dotRef.current, { x: dot.x, y: dot.y, opacity: 1 });
        gsap.set(ringRef.current, { x: ring.x, y: ring.y, opacity: 1 });
      }
    };

    window.addEventListener("mousemove", onMouseMove);

    const tick = () => {
      if (!visible) return;
      
      // Lerp calculations (0.20 for dot, 0.12 for ring)
      dot.x += (mouse.x - dot.x) * 0.20;
      dot.y += (mouse.y - dot.y) * 0.20;
      
      ring.x += (mouse.x - ring.x) * 0.12;
      ring.y += (mouse.y - ring.y) * 0.12;

      if (dotRef.current) {
        gsap.set(dotRef.current, { x: dot.x, y: dot.y });
      }
      if (ringRef.current) {
        gsap.set(ringRef.current, { x: ring.x, y: ring.y });
      }
    };

    gsap.ticker.add(tick);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      gsap.ticker.remove(tick);
    };
  }, [visible]);

  return (
    <>
      {/* 8px Jade Dot */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 w-2 h-2 bg-jade rounded-full pointer-events-none z-[99999] opacity-0"
        style={{
          marginLeft: "-4px",
          marginTop: "-4px",
          willChange: "transform, opacity",
        }}
      />
      {/* 36px Ring */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 w-9 h-9 border-[1.5px] border-jade/28 rounded-full pointer-events-none z-[99998] opacity-0 mix-blend-multiply"
        style={{
          marginLeft: "-18px",
          marginTop: "-18px",
          willChange: "transform, opacity",
        }}
      />
    </>
  );
}
