"use client";
import { useState } from "react";
import Link from "next/link";

const BUDGET_OPTIONS = [
  "₹10,000 - ₹15,000",
  "₹15,000 - ₹20,000 (Negotiable)",
  "₹25,000+ (High-End Commercial)"
];

export default function ContactPage() {
  const [name, setName] = useState(() =>
    typeof window === "undefined" ? "" : localStorage.getItem("zen10-name") ?? ""
  );
  const [email, setEmail] = useState(() =>
    typeof window === "undefined" ? "" : localStorage.getItem("zen10-email") ?? ""
  );
  const [phone, setPhone] = useState(() =>
    typeof window === "undefined" ? "" : localStorage.getItem("zen10-phone") ?? ""
  );
  const [brief, setBrief] = useState("");
  const [budget, setBudget] = useState(BUDGET_OPTIONS[0]);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleNameChange = (val: string) => {
    setName(val);
    localStorage.setItem("zen10-name", val);
  };

  const handleEmailChange = (val: string) => {
    setEmail(val);
    localStorage.setItem("zen10-email", val);
  };

  const handlePhoneChange = (val: string) => {
    setPhone(val);
    localStorage.setItem("zen10-phone", val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) {
      setErrorMessage("Phone number is mandatory.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          brief: `[PHONE: ${phone.trim()}] ${brief.trim()}`,
          budget
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSubmitted(true);
        localStorage.removeItem("zen10-name");
        localStorage.removeItem("zen10-email");
        localStorage.removeItem("zen10-phone");
      } else {
        setErrorMessage(data.error || "Failed to submit brief. Please try again.");
      }
    } catch (err) {
      setErrorMessage("Network error. Please check connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-paper text-ink min-h-screen py-24 px-6 md:px-[clamp(1.25rem,5vw,6rem)]">
      <div className="max-w-[1440px] mx-auto w-full flex flex-col gap-16">
        
        {/* Navigation */}
        <div className="flex justify-between items-center text-t-meta text-ink-3">
          <Link href="/" className="hover:text-jade transition-colors">← BACK TO HOME</Link>
          <span>05 / PROJECT INQUIRY</span>
        </div>

        {/* Intro */}
        <div className="max-w-2xl flex flex-col gap-6">
          <h1 className="t-d1 text-ink leading-[1.05]">Start a project.</h1>
          <p className="t-lead text-ink-2 pl-0">
            Tell us about your project timeline and budget constraints. We read every brief and answer within 24 hours.
          </p>
        </div>

        {/* Grid Form / Details */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-start">
          {/* Form */}
          <div className="md:col-span-8 bg-paper-raised border border-hairline p-8 md:p-12 shadow-sm">
            {submitted ? (
              <div className="flex flex-col gap-6 py-12 text-center items-center">
                <div className="w-12 h-12 bg-jade-wash text-jade rounded-full flex items-center justify-center text-xl font-bold">
                  ✓
                </div>
                <h3 className="t-d3 text-ink">Brief received & synced.</h3>
                <p className="t-small text-ink-2 max-w-sm">
                  Thank you, <span className="font-semibold text-ink">{name}</span>. Your brief has been saved directly to our studio dashboard. We will call/email you at <span className="font-semibold text-ink">{phone}</span> / <span className="font-semibold text-ink">{email}</span> within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="text-xs font-mono text-jade hover:underline mt-4"
                >
                  Submit another brief →
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-8">
                {errorMessage && (
                  <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs font-mono">
                    {errorMessage}
                  </div>
                )}

                {/* Name */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-mono text-ink-3 uppercase">01 / YOUR NAME</label>
                  <input 
                    type="text" 
                    required 
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full py-3 bg-transparent border-b border-hairline focus:border-jade outline-none text-base text-ink transition-colors"
                  />
                </div>

                {/* Email */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-mono text-ink-3 uppercase">02 / EMAIL ADDRESS</label>
                  <input 
                    type="email" 
                    required 
                    value={email}
                    onChange={(e) => handleEmailChange(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full py-3 bg-transparent border-b border-hairline focus:border-jade outline-none text-base text-ink transition-colors"
                  />
                </div>

                {/* Phone Number (Mandatory) */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-mono text-ink-3 uppercase flex justify-between">
                    <span>03 / PHONE NUMBER</span>
                    <span className="text-jade font-semibold">* MANDATORY</span>
                  </label>
                  <input 
                    type="tel" 
                    required 
                    value={phone}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full py-3 bg-transparent border-b border-hairline focus:border-jade outline-none text-base font-mono text-ink transition-colors"
                  />
                </div>

                {/* Project Brief */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-mono text-ink-3 uppercase">04 / PROJECT BRIEF</label>
                  <textarea 
                    rows={4}
                    required
                    value={brief}
                    onChange={(e) => setBrief(e.target.value)}
                    placeholder="Describe your goals, timeline, and requirements..."
                    className="w-full py-3 bg-transparent border-b border-hairline focus:border-jade outline-none text-base text-ink transition-colors resize-none"
                  />
                </div>

                {/* Budget */}
                <div className="flex flex-col gap-3">
                  <label className="text-xs font-mono text-ink-3 uppercase">05 / PROJECT BUDGET</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {BUDGET_OPTIONS.map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setBudget(b)}
                        className={`py-3 px-4 text-xs font-mono border text-center transition-all ${
                          budget === b 
                            ? "bg-jade border-jade text-paper font-semibold" 
                            : "bg-paper-sunken border-hairline text-ink-2 hover:bg-paper-raised"
                        }`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4">
                  <button 
                    type="submit"
                    disabled={isSubmitting}
                    className="px-8 py-4 bg-jade text-paper font-mono text-xs tracking-wider uppercase font-medium hover:bg-jade-hover transition-colors w-full sm:w-auto disabled:opacity-50 cursor-pointer"
                  >
                    {isSubmitting ? "Syncing brief..." : "Submit project brief →"}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Direct channels */}
          <div className="md:col-span-4 flex flex-col gap-8">
            <div>
              <h4 className="t-meta text-ink-3 mb-4 font-mono text-xs">DIRECT CHANNELS</h4>
              <p className="t-small text-ink-2 mb-2 leading-relaxed">
                If you prefer to bypass the brief builder, write to us directly or schedule a call.
              </p>
              <a href="mailto:jishnu@zen10.in" className="font-mono text-sm font-semibold text-jade hover:text-jade-hover underline">
                jishnu@zen10.in
              </a>
            </div>
            
            <div className="w-full h-[1px] bg-hairline" />
            
            <div>
              <h4 className="t-meta text-ink-3 mb-4 font-mono text-xs">HYDERABAD OFFICE</h4>
              <p className="t-small text-ink-2 leading-relaxed">
                ZEN10 Studio<br />
                Financial District, Gachibowli<br />
                Hyderabad, Telangana, 500032
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
