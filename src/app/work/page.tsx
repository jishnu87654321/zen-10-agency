"use client";

import Link from "next/link";
import DeviceFrame from "@/components/ui/device-frame";
import AnimatedCardsStack from "@/components/ui/animated-cards-stack";

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://zen10.in" },
    { "@type": "ListItem", position: 2, name: "Work" },
  ],
};

const PROJECTS = [
  {
    slug: "bk-overseas",
    title: "BK Overseas",
    label: "EDUCATION",
    live: "https://bkoverseas.com",
    year: "2025",
    role: "Design & Build",
    desc: "A boutique MBBS admissions studio. Editorial type, a deep navy palette, and a marquee that carries you through the whole journey.",
    img: "/work/bk-overseas/desktop.webp",
    num: "01",
  },
  {
    slug: "melius-overseas",
    title: "Melius Overseas",
    label: "EDUCATION",
    live: "https://melius-overseas-three.vercel.app",
    year: "2025",
    role: "Design & Build",
    desc: "Medical placement across European universities. A three-step process made legible, with partner marquees and an admission-letter reveal.",
    img: "/work/melius/desktop.webp",
    num: "02",
  },
  {
    slug: "kadai",
    title: "Kadai",
    label: "HOSPITALITY",
    live: "https://kadai-silk.vercel.app",
    year: "2025",
    role: "Design & Build",
    desc: "Premier multi-cuisine fine dine identity & digital hearth. Deep culinary heritage, signature coastal specials, and an interactive menu reveal.",
    img: "/work/kadai/desktop.webp",
    num: "03",
  },
];

export default function WorkIndexPage() {
  return (
    <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
    />
    <div className="bg-paper text-ink min-h-screen py-24 px-6 md:px-[clamp(1.25rem,5vw,6rem)]">
      <div className="max-w-[1440px] mx-auto w-full flex flex-col gap-16">
        
        {/* Header */}
        <div className="flex flex-col gap-4">
          <div className="h-[1px] bg-hairline w-full" />
          <div className="flex justify-between items-center text-t-meta text-ink-3">
            <span>01 / CLIENT WEBSITES</span>
            <span>SHIPPED CLIENT WORK INDEX</span>
          </div>
        </div>

        {/* Intro */}
        <div className="max-w-2xl flex flex-col gap-6">
          <h1 className="t-d1 text-ink">Selected work.</h1>
          <p className="t-lead text-ink-2 pl-0">
            Three live, shipped client applications demonstrating editorial warmth, high-conversion structure, and fine-grained motion design.
          </p>
        </div>

        {/* List of projects */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
          {PROJECTS.map((project, idx) => (
            <Link 
              key={idx}
              href={`/work/${project.slug}`}
              className="group flex flex-col gap-6 border border-hairline bg-paper-raised p-6 hover:-translate-y-2 transition-all duration-300 shadow-sm justify-between"
            >
              <div className="flex flex-col gap-4">
                <DeviceFrame variant="laptop" src={project.img} alt={`${project.title} homepage — ${project.desc}`} />
                <div className="flex flex-col gap-2 mt-2">
                  <div className="flex justify-between items-center text-t-meta text-ink-3">
                    <span>{project.label} · {project.year}</span>
                    <span>{project.num}</span>
                  </div>
                  <h3 className="t-d3 text-ink font-medium mt-1">{project.title}</h3>
                  <p className="t-small text-ink-2 mt-1 leading-relaxed">{project.desc}</p>
                </div>
              </div>
              
              <div className="pt-4 border-t border-hairline flex justify-between items-center text-xs font-mono">
                <span className="text-jade font-medium group-hover:underline">About the website →</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    window.open(project.live, "_blank", "noopener,noreferrer");
                  }}
                  className="work-card__live text-ink-3 hover:text-jade font-medium transition-colors underline underline-offset-2 bg-transparent border-none p-0 cursor-pointer"
                >
                  Visit site ↗
                </button>
              </div>
            </Link>
          ))}
        </div>

        {/* Dedicated Animated Card Stack Showcase */}
        <div className="mt-16 border-t border-hairline pt-16">
          <AnimatedCardsStack />
        </div>

      </div>
    </div>
    </>
  );
}
