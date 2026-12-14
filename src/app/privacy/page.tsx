import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How ZEN10 collects, uses, and protects information from visitors and clients.",
  robots: { index: false, follow: true },
  alternates: { canonical: "https://zen10.in/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="bg-paper text-ink min-h-screen py-24 px-6 md:px-[clamp(1.25rem,5vw,6rem)]">
      <div className="max-w-[800px] mx-auto w-full flex flex-col gap-10">
        
        {/* Navigation */}
        <div className="flex justify-between items-center text-t-meta text-ink-3">
          <Link href="/" className="hover:text-jade transition-colors font-mono">
            ← BACK TO HOME
          </Link>
          <span>LEGAL NORM 01 / PRIVACY POLICY</span>
        </div>

        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-hairline pb-8">
          <span className="text-xs font-mono text-jade uppercase tracking-widest font-semibold">
            LEGAL & DATA PROTECTION NORMS
          </span>
          <h1 className="t-d1 text-ink leading-tight">Privacy Policy</h1>
          <p className="text-xs font-mono text-ink-3 uppercase">
            Effective Date: September 2026 · Last Updated: 2026-09-02 · Compliant with GDPR, CCPA & IT Act 2000
          </p>
        </div>

        {/* Content Body */}
        <div className="flex flex-col gap-8 text-ink-2 leading-relaxed text-sm md:text-base">
          
          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-display font-medium text-ink">1. Overview & Data Controller</h2>
            <p>
              ZEN10 Studio (&quot;ZEN10&quot;, &quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) operates a boutique web engineering and design agency headquartered in Bangalore MG Road, Karnataka, India. We are committed to safeguarding the privacy and confidential business information of every visitor, client, and inquiry applicant.
            </p>
            <p>
              This Privacy Policy explains how we collect, process, store, and protect your personal information when you visit our website, use our inquiry tools, or submit project briefs.
            </p>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-display font-medium text-ink">2. Information We Collect</h2>
            <p>We collect information that you voluntarily provide to us when expressing interest in our services:</p>
            <ul className="list-disc pl-6 flex flex-col gap-2">
              <li>
                <strong className="text-ink">Project Inquiry Form Submissions (/contact):</strong> Full Name, Business Email Address, Mandatory Phone Number, Project Scope Description, and Selected Project Scope Tier.
              </li>
              <li>
                <strong className="text-ink">Quick Pop-Up Inquiries:</strong> Full Name, Mandatory Phone Number, and Brief Requirements.
              </li>
              <li>
                <strong className="text-ink">Technical Metadata:</strong> Anonymized browser type, screen viewport dimensions, and HTTP request headers necessary for server performance optimization.
              </li>
            </ul>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-display font-medium text-ink">3. Purpose and Legal Basis for Processing</h2>
            <p>Your personal data is processed strictly under legitimate business grounds:</p>
            <ul className="list-disc pl-6 flex flex-col gap-2">
              <li>Evaluating project feasibility, technical scope, and issuing custom commercial proposals.</li>
              <li>Contacting you via phone or email to schedule project discovery consultations.</li>
              <li>Managing client accounts and maintaining lead records inside our authenticated Studio Admin Dashboard.</li>
              <li>Complying with statutory accounting and tax obligations under Indian law.</li>
            </ul>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-display font-medium text-ink">4. Cloud Storage & Data Security</h2>
            <p>
              All client inquiries and lead submissions are transmitted over encrypted TLS 1.3 channels and stored in a high-security <strong className="text-ink">Neon Postgres Database</strong> featuring AES-256 encryption at rest.
            </p>
            <p>
              Access to submitted inquiries is strictly restricted to authorized ZEN10 studio administrators via two-factor protected authentication. We maintain administrative, physical, and technical safeguards to prevent unauthorized access, disclosure, or alteration.
            </p>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-display font-medium text-ink">5. Zero Advertising & Third-Party Disclosure Policy</h2>
            <p>
              <strong className="text-ink">We do not sell, rent, trade, or monetize your personal information or business briefs to any third-party advertisers, brokers, or marketing networks.</strong>
            </p>
            <p>
              Information is only shared with infrastructure subprocessors (such as serverless database providers and cloud hosting platforms) necessary to execute core agency services under strict confidentiality agreements.
            </p>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-display font-medium text-ink">6. Cookies & Local Session Preference</h2>
            <p>
              ZEN10 operates a zero-tracking cookie policy. We do not place third-party tracking pixels or marketing cookies on your browser.
            </p>
            <p>
              We utilize browser local storage (<code className="font-mono text-xs bg-paper-sunken px-1.5 py-0.5 border border-hairline">localStorage</code> / <code className="font-mono text-xs bg-paper-sunken px-1.5 py-0.5 border border-hairline">sessionStorage</code>) exclusively to preserve your draft form inputs and remember your pop-up dismissal preferences during your session.
            </p>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-display font-medium text-ink">7. Your Data Protection Rights</h2>
            <p>Under international privacy regulations (including GDPR and Indian IT Act 2000 rules), you possess the right to:</p>
            <ul className="list-disc pl-6 flex flex-col gap-2">
              <li>Request a copy of all personal information held about you.</li>
              <li>Request correction or rectification of any inaccurate information.</li>
              <li>Request permanent deletion (&quot;Right to be Forgotten&quot;) of your lead records from our database.</li>
            </ul>
            <p>
              To exercise any of these rights, please email our Data Protection Lead directly at <a href="mailto:zen10inquiry@gmail.com" className="text-jade font-semibold underline">zen10inquiry@gmail.com</a>.
            </p>
          </section>

          <section className="flex flex-col gap-3 border-t border-hairline pt-6">
            <h2 className="text-xl font-display font-medium text-ink">8. Contact Information</h2>
            <p className="font-mono text-xs text-ink-3 leading-relaxed">
              ZEN10 Studio · Data Protection Office<br />
              MG Road, Bangalore, Karnataka 560001, India<br />
              Direct Email: <a href="mailto:zen10inquiry@gmail.com" className="text-jade underline">zen10inquiry@gmail.com</a>
            </p>
          </section>

        </div>

      </div>
    </div>
  );
}
