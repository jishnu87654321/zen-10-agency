import type { Metadata } from "next";

// contact/page.tsx is a Client Component (the brief form uses useState),
// so metadata lives in this layout instead — see the same note in
// src/app/work/layout.tsx.
export const metadata: Metadata = {
  title: "Start a Project",
  description:
    "Tell us about your project scope and timeline. We read every brief and reply within 24 hours.",
  alternates: { canonical: "https://zen10.in/contact" },
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://zen10.in" },
    { "@type": "ListItem", position: 2, name: "Contact" },
  ],
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {children}
    </>
  );
}
