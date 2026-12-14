import type { Metadata } from "next";
import "./globals.css";
import "@/components/brand/zen10-loader.css";
import { LenisProvider } from "@/lib/lenis-provider";
import BootManifest from "@/components/layout/boot-manifest";
import Zen10LoaderClient from "@/components/brand/zen10-loader-client";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";

import InquiryModal from "@/components/ui/inquiry-modal";

export const metadata: Metadata = {
  metadataBase: new URL("https://zen10.in"),
  title: {
    default: "ZEN10 — Web Design Studio in Bangalore",
    template: "%s · ZEN10",
  },
  description:
    "ZEN10, a design studio in Bangalore MG Road making premium web work at honest prices. Websites and custom tools, built with care.",
  keywords: [
    "web design Bangalore",
    "website design agency India",
    "custom web development",
    "UI UX design studio",
  ],
  authors: [{ name: "ZEN10" }],
  alternates: { canonical: "https://zen10.in" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://zen10.in",
    siteName: "ZEN10",
  },
  twitter: { card: "summary_large_image" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  verification: {
    google: "google8c1eb9c0dad7bdbd",
  },
};

// Organization + LocalBusiness (Part 3.1). Every value below matches copy
// that is genuinely live on the site — the contact page's real Bangalore MG Road
// address and the studio's own description. No sameAs profiles are listed
// because none are confirmed live; add one only once it's a real, live URL.
const organizationSchema = {
  "@context": "https://schema.org",
  "@type": ["Organization", "LocalBusiness"],
  "@id": "https://zen10.in/#organization",
  name: "ZEN10",
  url: "https://zen10.in",
  description:
    "ZEN10, a web design studio in Bangalore MG Road making premium web work at honest prices.",
  address: {
    "@type": "PostalAddress",
    streetAddress: "MG Road",
    addressLocality: "Bangalore",
    addressRegion: "Karnataka",
    postalCode: "560001",
    addressCountry: "IN",
  },
  areaServed: { "@type": "Country", name: "India" },
  priceRange: "₹₹",
};

// WebSite schema (Part 3.2). No SearchAction: /work does not support a
// ?q= query parameter, so declaring one would be a false capability claim.
const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  url: "https://zen10.in",
  name: "ZEN10",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        {/*
          Blocking inline script: adds `loader-active` to <html> during HTML
          PARSING, before the browser's first paint and before React has
          loaded (see node_modules/next/dist/docs/01-app/02-guides/
          preventing-flash-before-hydration.md — "Why not useEffect/
          useLayoutEffect": both run after the HTML-arrival-to-hydration
          gap this closes). Zen10Loader is a client-only component
          (ssr:false) so it never exists in the server HTML; without this,
          the page paints its real (light) background for however long the
          client bundle takes to load on that connection, before the
          loader's own skip/reduced-motion check ever runs. Doing the same
          skip/reduced-motion check here, before the class is even added,
          means those users never see the dark chamber background at all —
          matching Zen10Loader's own runtime check exactly so the two never
          disagree. suppressHydrationWarning above accepts this script's
          DOM mutation instead of having React's hydration reset it.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{
              var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
              var skip = new URLSearchParams(location.search).get('loader') === 'skip';
              if (!reduced && !skip) document.documentElement.classList.add('loader-active');
            } catch(e) {}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-paper text-ink selection:bg-jade-hairline selection:text-ink">
        <LenisProvider>
          <BootManifest />
          <Zen10LoaderClient />
          <InquiryModal />
          <Header />
          <div className="page-curtain relative z-10 bg-paper w-full flex-1">
            {children}
          </div>
          <Footer />
        </LenisProvider>
      </body>
    </html>
  );
}
