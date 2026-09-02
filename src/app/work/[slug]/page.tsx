import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import DeviceFrame from "@/components/ui/device-frame";

// Dynamic routing pre-render params
export function generateStaticParams() {
  return [
    { slug: "bk-overseas" },
    { slug: "melius-overseas" },
    { slug: "kadai" }
  ];
}

const PROJECTS = {
  "bk-overseas": {
    title: "BK Overseas",
    tagline: "The quiet hand behind loud acceptance letters.",
    type: "Education Admissions Studio",
    live: "https://bkoverseas.com",
    year: "2025",
    role: "Design & Full Stack Build",
    partnerUniversities: "42 Universities across 11 Countries",
    tech: ["Next.js App Router", "Tailwind CSS v4", "Lenis Scroll", "GSAP Marquee"],
    brief: "ZEN10 built BK Overseas a boutique editorial studio interface — communicating trust, strategic clarity, and quiet confidence instead of aggressive lead-gen forms, to match the gravity of medical school admissions.",
    approach: "Built around a deep navy (#0d1b3e) chamber palette, high-contrast display typography, and a continuous horizontal ticker marquee. We structured the advisory journey with numbered section markers (021 — 112) to make university selection clear and methodical.",
    built: [
      "Editorial university matrix across 11 countries (Russia, Georgia, Kazakhstan, Uzbekistan, Caribbean).",
      "Continuous admissions trajectory ticker marquee (STRATEGY ✦ COUNSELLING ✦ ADMISSION ✦ VISA ✦ ARRIVAL).",
      "Bespoke mobile consultation interface with zero loading latency.",
      "Live deployment on a custom production domain serving active applicants."
    ],
    detail: "The quiet hand positioning — placing quiet confidence and editorial clarity ahead of generic marketing badges, giving the firm immediate authority.",
    folder: "bk-overseas"
  },
  "melius-overseas": {
    title: "Melius Overseas",
    tagline: "Your Medical Future Starts Here.",
    type: "European Medical Placement",
    live: "https://melius-overseas-three.vercel.app",
    year: "2025",
    role: "Design & Full Stack Build",
    partnerUniversities: "15+ European Partner Faculties",
    tech: ["Next.js", "Motion", "Material Symbols", "WebP Asset Optimization"],
    brief: "ZEN10 built Melius Overseas an accessible digital portal guiding aspiring doctors toward top European medical faculties, including Semmelweis, Charles University, and the Medical University of Warsaw.",
    approach: "Engineered around a clear 3-step placement roadmap: Profile Evaluation → Application & Strategy → Departure & Stay. We introduced dual scrolling university partner marquees and an embedded video reveal for physical admission letters.",
    built: [
      "Dual scrolling university partner marquees featuring top European medical institutions.",
      "Inline video reveal component showing physical student admission letters.",
      "Two-row scrolling testimonial wall with verified student placement records.",
      "Structured departure and stay assistance guide for international students."
    ],
    detail: "The admission letter video reveal component — providing prospective families with immediate proof of placement success before scheduling counselling.",
    folder: "melius"
  },
  "kadai": {
    title: "Kadai Restaurant",
    tagline: "Where hearth met metal, and flavor became legend.",
    type: "Hospitality & Digital Brand",
    live: "https://kadai-silk.vercel.app",
    year: "2025",
    role: "Brand Identity & Web",
    partnerUniversities: "Established 1999 · Yelahanka New Town",
    tech: ["Client-Side React", "CSS Grid Layouts", "Custom SVG Vector Graphics"],
    brief: "ZEN10 built Kadai an online dining experience reflecting their multi-cuisine heritage — Coastal Mangalore specialties, Naati dishes, Tandoori delights, and authentic Andhra meals — for a restaurant serving Yelahanka New Town since 1999.",
    approach: "Created a dark luxury hearth atmosphere featuring rich culinary photography, gold accents, and single-page section scrolling navigation (#story, #craft, #artisans, #menu).",
    built: [
      "Interactive multi-cuisine menu showcase with regional specialty filtering.",
      "Culinary Maestros highlight featuring Executive Chef Raghavan and the culinary team.",
      "Single-page smooth section scrolling architecture for seamless exploration.",
      "Direct reservation and location contact pathways tailored for mobile dining."
    ],
    detail: "The culinary craft story section — presenting decades of spice, fire, and coastal mastery in an elevated editorial format.",
    folder: "kadai"
  }
};

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const project = PROJECTS[slug as keyof typeof PROJECTS];
  if (!project) return {};

  return {
    title: `${project.title} — Case Study`,
    description: project.brief,
    alternates: { canonical: `https://zen10.in/work/${slug}` },
    openGraph: {
      images: [{ url: `/work/${project.folder}/desktop.webp` }],
    },
  };
}

export default async function ProjectPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const project = PROJECTS[slug as keyof typeof PROJECTS];

  if (!project) {
    notFound();
  }

  const nextSlug = slug === "bk-overseas" ? "melius-overseas" : slug === "melius-overseas" ? "kadai" : "bk-overseas";
  const nextProjectTitle = PROJECTS[nextSlug].title;

  // CreativeWork (Part 3.4) + BreadcrumbList (Part 3.5), values pulled
  // directly from the `project` object rendered on this page.
  const creativeWorkSchema = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.brief,
    creator: { "@id": "https://zen10.in/#organization" },
    url: `https://zen10.in/work/${slug}`,
    image: `https://zen10.in/work/${project.folder}/desktop.webp`,
    dateCreated: project.year,
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://zen10.in" },
      { "@type": "ListItem", position: 2, name: "Work", item: "https://zen10.in/work" },
      { "@type": "ListItem", position: 3, name: project.title },
    ],
  };

  return (
    <div className="bg-paper text-ink min-h-screen py-16 px-6 md:px-[clamp(1.25rem,5vw,6rem)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(creativeWorkSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <div className="max-w-[1440px] mx-auto w-full flex flex-col gap-16">

        {/* Navigation Breadcrumb */}
        <div className="flex justify-between items-center text-t-meta text-ink-3">
          <Link href="/work" className="hover:text-jade transition-colors">← BACK TO ALL WORK</Link>
          <div className="flex items-center gap-4">
            <span>{project.type.toUpperCase()} · {project.year}</span>
            <a
              href={project.live}
              target="_blank"
              rel="noopener noreferrer"
              className="text-jade font-medium underline underline-offset-2 hover:opacity-80 transition-opacity"
            >
              Visit live site ↗
            </a>
          </div>
        </div>

        {/* Hero Title & Tagline */}
        <div className="flex flex-col gap-4 max-w-4xl">
          <div className="text-xs font-mono text-jade uppercase tracking-widest">{project.role}</div>
          <h1 className="t-d1 text-ink">{project.title}</h1>
          <p className="t-lead text-ink-2 pl-0 font-medium">{project.tagline}</p>
        </div>

        {/* Lead Device Frame Hero */}
        <div className="w-full max-w-5xl mx-auto py-6">
          <DeviceFrame variant="laptop" src={`/work/${project.folder}/desktop.webp`} alt={`${project.title} homepage — ${project.tagline}`} priority />
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pt-8 border-t border-hairline">
          {/* Metadata Sidebar */}
          <div className="md:col-span-4 flex flex-col gap-8">
            <div>
              <h4 className="t-meta text-ink-3 mb-2">PROJECT ROLE & SCOPE</h4>
              <p className="text-sm font-medium">{project.role}</p>
            </div>
            <div>
              <h4 className="t-meta text-ink-3 mb-2">SCALE & REACH</h4>
              <p className="text-sm font-medium">{project.partnerUniversities}</p>
            </div>
            <div>
              <h4 className="t-meta text-ink-3 mb-2">TECHNOLOGIES</h4>
              <div className="flex flex-wrap gap-2">
                {project.tech.map((t, idx) => (
                  <span key={idx} className="text-xs font-mono px-2 py-1 border border-hairline bg-paper-raised text-ink-2">
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h4 className="t-meta text-ink-3 mb-2">PRODUCTION STATUS</h4>
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-mono text-jade border border-jade-hairline bg-jade-wash px-3 py-1.5 font-medium hover:bg-jade hover:text-paper transition-colors"
              >
                <span>Live in Production ↗</span>
              </a>
            </div>
          </div>

          {/* Narrative Main Content */}
          <div className="md:col-span-8 flex flex-col gap-10">
            <div>
              <h3 className="t-d3 text-ink mb-3 font-medium">The Brief</h3>
              <p className="t-body text-ink-2 pl-0 leading-relaxed">{project.brief}</p>
            </div>

            <div>
              <h3 className="t-d3 text-ink mb-3 font-medium">The Approach</h3>
              <p className="t-body text-ink-2 pl-0 leading-relaxed">{project.approach}</p>
            </div>

            <div>
              <h3 className="t-d3 text-ink mb-4 font-medium">What We Built</h3>
              <ul className="flex flex-col gap-3">
                {project.built.map((item, idx) => (
                  <li key={idx} className="flex gap-3 text-sm text-ink-2 leading-relaxed">
                    <span className="text-jade font-mono select-none">0{idx + 1}.</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-6 border border-hairline bg-paper-raised flex flex-col gap-2">
              <h4 className="t-meta text-jade uppercase">THE DETAIL WE ARE PROUD OF</h4>
              <p className="text-sm text-ink-2 leading-relaxed">{project.detail}</p>
            </div>
          </div>
        </div>

        {/* Desktop & Mobile Dual Frames */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 py-12 items-center border-t border-hairline">
          <div className="md:col-span-8">
            <DeviceFrame variant="laptop" src={`/work/${project.folder}/detail-1.webp`} alt={`${project.title} desktop interface detail — ${project.detail}`} />
          </div>
          <div className="md:col-span-4">
            <DeviceFrame variant="mobile" src={`/work/${project.folder}/mobile.webp`} alt={`${project.title} on mobile, showing the responsive layout`} />
          </div>
        </div>

        {/* Secondary Detail Capture */}
        <div className="w-full max-w-5xl mx-auto py-6">
          <DeviceFrame variant="laptop" src={`/work/${project.folder}/detail-2.webp`} alt={`${project.title} interface detail, second view`} />
        </div>

        {/* Next Case Study Router */}
        <div className="w-full h-[1px] bg-hairline mt-12" />
        <div className="flex justify-between items-center py-6">
          <span className="text-t-meta text-ink-3">SHIPPED CLIENT WORK · 2025</span>
          <Link 
            href={`/work/${nextSlug}`}
            className="t-lead font-medium text-ink hover:text-jade transition-colors flex items-center gap-2"
          >
            <span>Next Project ({nextProjectTitle})</span>
            <span>→</span>
          </Link>
        </div>

      </div>
    </div>
  );
}
