"use client";

import { useState, useEffect } from "react";

export default function InquiryModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    // Check if user already dismissed or submitted during this session
    if (typeof window !== "undefined") {
      const dismissed = sessionStorage.getItem("zen10-inquiry-dismissed");
      if (dismissed === "true") return;
    }

    // Trigger pop-up after 3 seconds (3000ms)
    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    sessionStorage.setItem("zen10-inquiry-dismissed", "true");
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
          name: name.trim() || "Inquirer",
          email: `${phone.replace(/\s+/g, "")}@phone-inquiry.zen10`,
          brief: `[PHONE INQUIRY - ${phone}] ${description.trim() || "Requested a quick callback / inquiry."}`,
          budget: "Quick Inquiry Pop-up"
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSubmitted(true);
        sessionStorage.setItem("zen10-inquiry-dismissed", "true");
        setTimeout(() => {
          setIsOpen(false);
        }, 2500);
      } else {
        setErrorMessage(data.error || "Failed to submit inquiry. Please try again.");
      }
    } catch (err) {
      setErrorMessage("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg bg-white border border-[--color-hairline] p-8 md:p-10 shadow-2xl rounded-2xl text-[--color-ink] opacity-100">
        
        {/* Close (×) Button */}
        <button
          onClick={handleClose}
          type="button"
          aria-label="Close Inquiry Pop-up"
          className="absolute top-5 right-5 text-xl font-mono text-[--color-ink-3] hover:text-[--color-ink] transition-colors size-8 flex items-center justify-center rounded-full hover:bg-[--color-paper-sunken] cursor-pointer"
        >
          ✕
        </button>

        {submitted ? (
          <div className="flex flex-col items-center gap-4 py-8 text-center">
            <div className="size-12 rounded-full bg-[--color-jade-wash] text-[--color-jade] flex items-center justify-center text-xl font-bold">
              ✓
            </div>
            <h3 className="text-2xl font-display font-medium text-[--color-ink]">
              Inquiry Received!
            </h3>
            <p className="text-sm text-[--color-ink-2] max-w-xs leading-relaxed">
              Thank you. Our studio team will call you back on <span className="font-semibold font-mono text-[--color-ink]">{phone}</span> shortly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-mono text-[--color-jade] uppercase tracking-widest font-semibold">
                QUICK STUDIO INQUIRY
              </span>
              <h3 className="text-2xl font-display font-medium text-[--color-ink] tracking-tight">
                Start Your Project Call
              </h3>
              <p className="text-xs text-[--color-ink-2] leading-relaxed">
                Leave your details below and our team will get back to you within 24 hours.
              </p>
            </div>

            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-mono rounded">
                {errorMessage}
              </div>
            )}

            <div className="flex flex-col gap-4">
              {/* Name */}
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-mono text-[--color-ink-3] uppercase">
                  01 / YOUR NAME
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full py-2.5 px-3 bg-transparent border-b border-[--color-hairline] focus:border-[--color-jade] outline-none text-sm text-[--color-ink] transition-colors"
                />
              </div>

              {/* Phone Number (Mandatory) */}
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-mono text-[--color-ink-3] uppercase flex justify-between">
                  <span>02 / PHONE NUMBER</span>
                  <span className="text-[--color-jade] font-semibold">* MANDATORY</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full py-2.5 px-3 bg-transparent border-b border-[--color-hairline] focus:border-[--color-jade] outline-none text-sm font-mono text-[--color-ink] transition-colors"
                />
              </div>

              {/* Description */}
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-mono text-[--color-ink-3] uppercase">
                  03 / PROJECT DESCRIPTION
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your requirements or project scope..."
                  className="w-full py-2 px-3 bg-transparent border-b border-[--color-hairline] focus:border-[--color-jade] outline-none text-sm text-[--color-ink] transition-colors resize-none"
                />
              </div>
            </div>

            <div className="pt-2 flex flex-col gap-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 bg-[--color-jade] text-[--color-paper] font-mono text-xs tracking-widest uppercase font-medium hover:bg-[--color-jade-hover] transition-colors rounded-none cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? "Submitting Inquiry..." : "Inquire Now →"}
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="w-full py-2 text-[11px] font-mono text-[--color-ink-3] hover:text-[--color-ink] text-center"
              >
                No thanks, dismiss
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
