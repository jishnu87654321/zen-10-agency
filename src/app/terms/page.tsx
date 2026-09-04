import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms governing use of the ZEN10 website and services.",
  robots: { index: false, follow: true },
  alternates: { canonical: "https://zen10.in/terms" },
};

export default function TermsPage() {
  return (
    <div className="bg-paper text-ink min-h-screen py-24 px-6 md:px-[clamp(1.25rem,5vw,6rem)]">
      <div className="max-w-[800px] mx-auto w-full flex flex-col gap-10">
        
        {/* Navigation */}
        <div className="flex justify-between items-center text-t-meta text-ink-3">
          <Link href="/" className="hover:text-jade transition-colors font-mono">
            ← BACK TO HOME
          </Link>
          <span>LEGAL NORM 02 / TERMS OF SERVICE</span>
        </div>

        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-hairline pb-8">
          <span className="text-xs font-mono text-jade uppercase tracking-widest font-semibold">
            TERMS & CONDITIONS OF SERVICE
          </span>
          <h1 className="t-d1 text-ink leading-tight">Terms of Service</h1>
          <p className="text-xs font-mono text-ink-3 uppercase">
            Effective Date: September 2026 · Last Updated: 2026-09-02 · Studio Terms & Conditions
          </p>
        </div>

        {/* Content Body */}
        <div className="flex flex-col gap-8 text-ink-2 leading-relaxed text-sm md:text-base">
          
          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-display font-medium text-ink">1. Acceptance of Terms</h2>
            <p>
              By accessing or using the website of ZEN10 Studio (&quot;ZEN10&quot;, &quot;we&quot;, &quot;our&quot;), or by submitting a project brief or commission inquiry, you agree to be bound by these Terms of Service. If you do not agree with any part of these terms, you must refrain from using our web services.
            </p>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-display font-medium text-ink">2. Studio Scope & Project Briefs</h2>
            <p>
              ZEN10 specializes in high-performance website development, custom web tools, Framer Motion editorial interfaces, and database integrations for clients globally.
            </p>
            <ul className="list-disc pl-6 flex flex-col gap-2">
              <li>
                <strong className="text-ink">Non-Binding Inquiry:</strong> Submitting a brief or pop-up inquiry does not create a binding legal contract or guarantee studio availability.
              </li>
              <li>
                <strong className="text-ink">Statement of Work (SOW):</strong> Formal project commencement occurs only upon mutual execution of a written Statement of Work (SOW) detailing exact deliverables, milestone schedules, and initial deposit receipt.
              </li>
            </ul>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-display font-medium text-ink">3. Intellectual Property & Source Code Ownership</h2>
            <p>
              We believe in complete client ownership with zero proprietary lock-in:
            </p>
            <ul className="list-disc pl-6 flex flex-col gap-2">
              <li>
                <strong className="text-ink">Full Code Transfer:</strong> Upon final milestone payment completion, 100% ownership of custom source code, application repositories, custom database schemas, and graphic design deliverables created for your project is transferred to you.
              </li>
              <li>
                <strong className="text-ink">Portfolio Exhibition Right:</strong> Unless explicitly restricted by a signed Non-Disclosure Agreement (NDA), ZEN10 retains a non-exclusive right to showcase completed client websites and screenshots as case studies in our studio portfolio.
              </li>
            </ul>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-display font-medium text-ink">4. Project Scope Tiers & Milestone Payments</h2>
            <p>
              Our studio operates on clear, transparent project scope tiers:
            </p>
            <ul className="list-disc pl-6 flex flex-col gap-2">
              <li><strong className="text-ink">Essential Web Work:</strong> Custom portfolio, marketing, or business storefront websites built for speed.</li>
              <li><strong className="text-ink">Websites + Booking System:</strong> Interactive web portals with integrated appointment scheduling & booking systems.</li>
              <li><strong className="text-ink">High-End Commercial & CRM Systems:</strong> Enterprise-grade commercial websites with full CRM integration & 99% uptime guarantee.</li>
            </ul>
            <p>
              Milestone payments are due according to the schedule agreed upon in your SOW. Late payments may pause project execution.
            </p>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-display font-medium text-ink">5. Performance Architecture & 99% Uptime Guarantee</h2>
            <p>
              Commercial websites engineered by ZEN10 are deployed on serverless cloud platforms (Next.js App Router, Neon Postgres DB) targeted for 99% operational uptime and sub-100ms hydration budgets.
            </p>
            <p>
              ZEN10 is not responsible for outages caused by third-party domain registrars, client DNS misconfigurations, or unapproved third-party plugin modifications introduced after project handover.
            </p>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-display font-medium text-ink">6. Limitation of Liability</h2>
            <p>
              To the maximum extent permitted by applicable law, ZEN10 shall not be liable for any indirect, incidental, special, or consequential damages (including loss of profits or business interruption) arising out of or in connection with the use of our services or completed web deliverables.
            </p>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-display font-medium text-ink">7. Governing Law & Dispute Resolution</h2>
            <p>
              These Terms of Service are governed by and construed in accordance with the laws of the Republic of India. Any disputes arising out of these terms or services shall be subject to the exclusive jurisdiction of the courts located in <strong className="text-ink">Hyderabad, Telangana, India</strong>.
            </p>
          </section>

          <section className="flex flex-col gap-3 border-t border-hairline pt-6">
            <h2 className="text-xl font-display font-medium text-ink">8. Contact & Formal Notices</h2>
            <p className="font-mono text-xs text-ink-3 leading-relaxed">
              ZEN10 Studio · Legal Department<br />
              Financial District, Gachibowli, Hyderabad, Telangana 500032, India<br />
              Direct Email: <a href="mailto:jishnu@zen10.in" className="text-jade underline">jishnu@zen10.in</a>
            </p>
          </section>

        </div>

      </div>
    </div>
  );
}
