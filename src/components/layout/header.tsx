"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import Zen10Mark from "@/components/brand/zen10-mark";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  const isActive = (path: string) =>
    pathname === path || (path !== "/" && pathname?.startsWith(path));

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      const win = window as unknown as { __ZEN10_MOUNTED__?: string[] };
      win.__ZEN10_MOUNTED__ ??= [];
      win.__ZEN10_MOUNTED__.push("Header v1.0");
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

  return (
    <header
      className={`navbar w-full sticky top-0 h-[72px] flex items-center justify-between px-6 bg-paper/72 backdrop-blur-md z-50 transition-all duration-300 ${
        scrolled ? "border-b border-hairline" : "border-b border-transparent"
      }`}
    >
      <Link
        href="/"
        className="header-logo-container flex items-center gap-2 font-display font-medium text-lg tracking-tight hover:opacity-90 transition-opacity"
      >
        <Zen10Mark className="h-5 w-auto text-ink" />
        <span className="font-display font-medium text-lg tracking-tight text-ink ml-1">
          ZEN10
        </span>
      </Link>
      <nav className="flex gap-6 text-sm font-mono items-center">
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
      <Link
        href="/contact"
        className="px-4 py-2 bg-jade text-paper text-sm font-medium hover:bg-jade-hover transition-colors rounded-none inline-flex items-center justify-center"
      >
        Start a project →
      </Link>
    </header>
  );
}
