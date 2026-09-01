import type { Metadata } from "next";
import "./globals.css";
import "@/components/brand/zen10-loader.css";
import { LenisProvider } from "@/lib/lenis-provider";
import BootManifest from "@/components/layout/boot-manifest";
import Zen10LoaderClient from "@/components/brand/zen10-loader-client";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import CustomCursor from "@/components/ui/custom-cursor";

import InquiryModal from "@/components/ui/inquiry-modal";

export const metadata: Metadata = {
  title: "ZEN10 · Premium Web Work",
  description: "A design studio in Hyderabad making premium web work at honest prices.",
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
      </head>
      <body className="min-h-full flex flex-col bg-paper text-ink selection:bg-jade-hairline selection:text-ink">
        <LenisProvider>
          <BootManifest />
          <CustomCursor />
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
