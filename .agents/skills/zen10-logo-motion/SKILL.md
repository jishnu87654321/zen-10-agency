---
name: zen10-logo-motion
description: Master motion graphic specification and implementation skill for ZEN10 symbol sweep & text clip reveal animation system.
---

# ZEN10 Logo & Text Motion Graphic Skill

This skill defines the authoritative mathematical specification and implementation patterns for replicating the ZEN10 symbol sweep and dynamic text clip-reveal animation.

---

## 1. Frame-by-Frame Motion Breakdown

### Frame 1: Initial Symbol Stasis (00:00.000 - 00:00.600)
- **Background**: Solid black (`#000000` / `#141311`).
- **Symbol (`Zen10Mark`)**: Centered at screen coordinate `(X: center, Y: center)`.
- **Initial Scale**: `scale(0.88)` with `opacity: 0`.
- **Glow state**: `opacity: 0`.

### Frame 2: Neon Bloom & Scale Pulse (00:00.600 - 00:01.200)
- **Symbol Scale**: Scale expands to `1.00x` with `power4.out` ease over 600ms.
- **Radial Glow**: Multi-tier drop-shadow filter fades in behind symbol:
  ```css
  filter: drop-shadow(0 0 24px rgba(255,255,255,0.70))
          drop-shadow(0 0 56px rgba(255,255,255,0.40))
          drop-shadow(0 0 120px rgba(255,255,255,0.25));
  ```

### Frame 3: Horizontal Sweep & Leading Edge Welding (00:01.200 - 00:02.400)
- **Symbol Sweep**: Mark translates horizontally to the right (`translateX(+240px)` relative to center).
- **Sweep Ease Curve**: `expo.inOut` or `power3.inOut` over 1200ms.
- **Dynamic Clip-Path Welding**: As the mark sweeps right, the tagline text (`"Everything We Do"` or `"Websites and tools, built with care."`) reveals from left to right.
- **Welding Equation**:
  ```typescript
  const currentX = gsap.getProperty(markRef.current, "x") as number;
  // Weld tagline's right clip inset directly to mark's trailing left edge
  const revealWidth = Math.max(0, currentX - taglineLeftOffset);
  taglineRef.current.style.setProperty("--reveal-x", `${revealWidth}px`);
  ```
- **CSS Clip Inset**:
  ```css
  clip-path: inset(0 calc(100% - var(--reveal-x, 0px)) 0 0);
  ```

### Frame 4: Hold & Liquid Handshake Exit (00:02.400 - 00:03.600)
- **Static Lockup**: Mark and text rest in full lockup state for 400ms.
- **Camera Zoom Exit**: Mark and text scale up (`scale(1.20)`, `opacity: 0`) as chamber background contracts cleanly (`clipPath: inset(50% 0% 50% 0%)`).
- **Event Dispatch**: `window.dispatchEvent(new CustomEvent("zen10:loader-complete"))`.

---

## 2. GSAP Implementation Reference

```typescript
import gsap from "gsap";

export function playZen10LogoMotionSequence({
  markRef,
  glowRef,
  taglineRef,
  overlayRef,
  onComplete,
}: {
  markRef: React.RefObject<HTMLDivElement>;
  glowRef: React.RefObject<HTMLDivElement>;
  taglineRef: React.RefObject<HTMLDivElement>;
  overlayRef: React.RefObject<HTMLDivElement>;
  onComplete: () => void;
}) {
  const tl = gsap.timeline({ onComplete });

  // Initial State
  gsap.set(markRef.current, { opacity: 0, scale: 0.85, x: 0, y: 0 });
  gsap.set(glowRef.current, { opacity: 0 });
  gsap.set(taglineRef.current, { "--reveal-x": "0px" });

  // 1. Symbol Fade & Scale In
  tl.to(markRef.current, { opacity: 1, scale: 1.0, duration: 0.6, ease: "power3.out" }, 0.1);
  
  // 2. Glow Flare
  tl.to(glowRef.current, { opacity: 1, duration: 0.4, ease: "power2.out" }, 0.5);

  // 3. Mark Horizontal Sweep & Tagline Reveal
  tl.to(markRef.current, {
    x: 240,
    duration: 1.2,
    ease: "power3.inOut",
    onUpdate: () => {
      if (!markRef.current || !taglineRef.current) return;
      const currentX = gsap.getProperty(markRef.current, "x") as number;
      taglineRef.current.style.setProperty("--reveal-x", `${currentX + 120}px`);
    }
  }, 1.0);

  // 4. Exit Hand-off
  tl.to(overlayRef.current, {
    clipPath: "inset(50% 0% 50% 0%)",
    duration: 0.6,
    ease: "power4.inOut"
  }, 2.5);

  return tl;
}
```

---

## 3. Watermark-Free Fallback Video Asset
For fallback video rendering, use the compressed 60FPS 1080p asset with the watermark removed:
- **Clean Video Path**: `/logo-anim-clean.mp4`
- **Resolution**: 1920x1080 @ 60 FPS
- **File Size**: ~207 KB (Web-optimized H.264, zero buffering)
