import Link from "next/link";
import Zen10Mark from "@/components/brand/zen10-mark";

export default function NotFound() {
  return (
    <div className="bg-paper text-ink min-h-screen flex items-center justify-center px-6">
      <div className="max-w-md w-full text-center flex flex-col items-center gap-8">
        
        {/* Animated on-brand logo mark */}
        <div className="w-[120px] h-[78px] text-jade animate-pulse">
          <Zen10Mark className="w-full h-full" />
        </div>

        <div className="flex flex-col gap-3">
          <h1 className="t-d2 text-ink">404 · Page not found</h1>
          <p className="t-small text-ink-2 max-w-xs mx-auto leading-relaxed">
            The page you are looking for has been moved, renamed, or is currently outside our integration map.
          </p>
        </div>

        <Link
          href="/"
          className="px-6 py-3 bg-jade text-paper font-mono text-xs tracking-wider uppercase font-medium hover:bg-jade-hover transition-colors"
        >
          Return to home →
        </Link>
      </div>
    </div>
  );
}
