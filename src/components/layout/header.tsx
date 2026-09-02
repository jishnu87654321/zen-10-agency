"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Zen10Mark from "@/components/brand/zen10-mark";
import "./header.css";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const isActive = (path: string) =>
    pathname === path || (path !== "/" && pathname?.startsWith(path));

  const close = () => {
    setOpen(false);
  };

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      const win = window as unknown as { __ZEN10_MOUNTED__?: string[] };
      win.__ZEN10_MOUNTED__ ??= [];
      win.__ZEN10_MOUNTED__.push("Header v2.0");
    }

    const handleScroll = () => {
      setScrolled(window.scrollY > 80);
    };

    window.addEventListener("scroll", handleScroll);

    const headerEl = document.querySelector("header.navbar");
    if (headerEl && document.documentElement.classList.contains("loader-active")) {
      gsap.set(headerEl, { opacity: 0, y: -10 });
    }

    const handleLoaderComplete = () => {
      if (headerEl) {
        gsap.to(headerEl, { opacity: 1, y: 0, duration: 0.25, ease: "power2.out" });
      }
    };

    window.addEventListener("zen10:loader-complete", handleLoaderComplete);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("zen10:loader-complete", handleLoaderComplete);
    };
  }, []);

  // Scroll lock management via html.nav-open class (never inline style)
  useEffect(() => {
    document.documentElement.classList.toggle("nav-open", open);
    return () => {
      document.documentElement.classList.remove("nav-open");
    };
  }, [open]);

  // Escape key to close panel and restore focus to toggle button
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  // Focus trap inside mobile nav panel
  useEffect(() => {
    if (!open || !panelRef.current) return;
    const focusable = panelRef.current.querySelectorAll<HTMLElement>(
      'a[href], button, [tabindex]:not([tabindex="-1"])'
    );
    if (focusable.length === 0) return;
    const firstEl = focusable[0];
    const lastEl = focusable[focusable.length - 1];

    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      if (e.shiftKey) {
        if (document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        }
      } else {
        if (document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    };

    window.addEventListener("keydown", handleTab);
    firstEl.focus();
    return () => window.removeEventListener("keydown", handleTab);
  }, [open]);

  // Entrance animation for panel links & CTA
  useGSAP(() => {
    if (!open || !panelRef.current) return;
    gsap.from(".mobile-nav-panel__links a", {
      y: 24,
      opacity: 0,
      duration: 0.5,
      stagger: 0.08,
      ease: "power3.out"
    });
    gsap.from(".mobile-nav-panel__cta", {
      y: 24,
      opacity: 0,
      duration: 0.5,
      delay: 0.24,
      ease: "power3.out"
    });
  }, { dependencies: [open], scope: panelRef });

  return (
    <>
      <header
        className={`navbar w-full sticky top-0 h-[72px] flex items-center justify-between px-6 bg-paper/72 backdrop-blur-md z-[9999] transition-all duration-300 ${
          scrolled ? "border-b border-hairline" : "border-b border-transparent"
        }`}
      >
        <Link
          href="/"
          onClick={close}
          className="header-logo-container flex items-center gap-2 font-display font-medium text-lg tracking-tight hover:opacity-90 transition-opacity"
        >
          <Zen10Mark className="h-5 w-auto text-ink" />
          <span className="font-display font-medium text-lg tracking-tight text-ink ml-1">
            ZEN10
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="header-desktop-nav flex gap-6 text-sm font-mono items-center">
          <Link
            href="/work"
            className={`hover:text-jade transition-colors tracking-widest text-xs py-1 ${
              isActive("/work")
                ? "text-jade border-b-2 border-jade font-medium"
                : "text-ink-2"
            }`}
          >
            WORK
          </Link>
          <Link
            href="/motion"
            className={`hover:text-jade transition-colors tracking-widest text-xs py-1 ${
              isActive("/motion")
                ? "text-jade border-b-2 border-jade font-medium"
                : "text-ink-2"
            }`}
          >
            MOTION
          </Link>
          <Link
            href="/studio"
            className={`hover:text-jade transition-colors tracking-widest text-xs py-1 ${
              isActive("/studio")
                ? "text-jade border-b-2 border-jade font-medium"
                : "text-ink-2"
            }`}
          >
            STUDIO
          </Link>
        </nav>

        {/* Desktop CTA Button */}
        <Link
          href="/contact"
          className="header-desktop-cta px-4 py-2 bg-jade text-paper text-sm font-medium hover:bg-jade-hover transition-colors rounded-none inline-flex items-center justify-center"
        >
          Start a project →
        </Link>

        {/* Mobile Hamburger Toggle Button */}
        <button
          ref={toggleRef}
          className="nav-toggle"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-nav-panel"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="nav-toggle__bar" />
          <span className="nav-toggle__bar" />
          <span className="nav-toggle__bar" />
        </button>
      </header>

      {/* Mobile Full-Screen Overlay Panel */}
      {open && (
        <div
          ref={panelRef}
          id="mobile-nav-panel"
          className="mobile-nav-panel"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation Menu"
        >
          <nav className="mobile-nav-panel__links">
            <Link href="/work" onClick={close}>
              Work
            </Link>
            <Link href="/motion" onClick={close}>
              Motion
            </Link>
            <Link href="/studio" onClick={close}>
              Studio
            </Link>
          </nav>
          <Link href="/contact" className="mobile-nav-panel__cta" onClick={close}>
            Start a project
          </Link>
        </div>
      )}
    </>
  );
}
