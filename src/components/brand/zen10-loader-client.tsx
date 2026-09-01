"use client";
import dynamic from "next/dynamic";

// ssr:false must live in a Client Component in Next.js App Router.
// This wrapper ensures Zen10Loader never runs on the server, eliminating
// the SSR/hydration mismatch that caused the t=0.43 flash (Defect 2).
const Zen10Loader = dynamic(() => import("./zen10-loader"), { ssr: false });

export default function Zen10LoaderClient() {
  return <Zen10Loader />;
}
