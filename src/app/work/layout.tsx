import type { Metadata } from "next";

// work/page.tsx is a Client Component ("use client", for its GSAP-driven
// card stack), so it cannot export `metadata` itself — the Metadata API
// only works from a Server Component. This layout carries the route's
// metadata only. Its BreadcrumbList JSON-LD lives in work/page.tsx itself
// (not here) because this layout also wraps /work/[slug], which needs its
// own 3-level breadcrumb — putting one here too would render two
// conflicting BreadcrumbList blocks on every case-study page.
//
// title.template is re-declared here (identical suffix to the root's) so
// it cascades to /work/[slug]'s generateMetadata — per Next.js's metadata
// docs, a parent's title.template does not propagate past a segment that
// sets its own plain-string title without redeclaring a template. Without
// this, case-study titles would silently lose the "· ZEN10" suffix.
export const metadata: Metadata = {
  title: {
    template: "%s · ZEN10",
    default: "Our Work — Websites & Platforms",
  },
  description:
    "BK Overseas, Melius Overseas, Kadai — real client work in education and hospitality, built by ZEN10.",
  alternates: { canonical: "https://zen10.in/work" },
};

export default function WorkLayout({ children }: { children: React.ReactNode }) {
  return children;
}
