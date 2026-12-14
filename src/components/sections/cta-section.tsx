"use client";
import { useEffect } from "react";
import Link from "next/link";

export default function CtaSection() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      const win = window as unknown as { __ZEN10_MOUNTED__?: string[] };
      win.__ZEN10_MOUNTED__ ??= [];
      win.__ZEN10_MOUNTED__.push("CtaSection v1.0");
    }
  }, []);

  return (
    <section 
      id="contact" 
      className="py-32 px-6 md:px-[clamp(1.25rem,5vw,6rem)] bg-jade text-paper relative z-10 border-t border-jade-hairline"
    >
      <div className="max-w-[1440px] mx-auto w-full flex flex-col md:flex-row md:items-center justify-between gap-12">
        <div className="flex flex-col gap-6 max-w-xl">
          <span className="font-mono text-xs text-jade-wash tracking-[0.14em]">05 / COMMISSION WORK</span>
          <h2 className="t-d1 text-paper leading-[1.05] tracking-tight">
            Ready to build a premium web product?
          </h2>
          <p className="t-lead text-jade-wash pl-0">
            Send us a brief description of your project. We respond to all qualified studio requests in Bangalore within 24 hours.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 shrink-0">
          <Link
            href="/contact"
            className="px-8 py-4 bg-paper text-jade text-center font-mono text-xs tracking-wider uppercase font-medium hover:bg-jade-wash transition-colors inline-block"
          >
            Start a project →
          </Link>
          <a
            href="mailto:zen10inquiry@gmail.com"
            className="px-8 py-4 border border-jade-hairline text-center font-mono text-xs tracking-wider uppercase font-medium hover:bg-jade-hover transition-colors inline-block"
          >
            Direct email
          </a>
        </div>
      </div>
    </section>
  );
}
