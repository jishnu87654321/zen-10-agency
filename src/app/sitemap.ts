import { MetadataRoute } from "next";

// Case-study slugs mirror generateStaticParams() in src/app/work/[slug]/page.tsx.
// If a project is added there, add its slug here too (no shared data module
// exists yet to generate this automatically — see the SEO audit report).
const PROJECT_SLUGS = ["bk-overseas", "melius-overseas", "kadai"];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://zen10.in", changeFrequency: "monthly", priority: 1.0 },
    { url: "https://zen10.in/work", changeFrequency: "monthly", priority: 0.9 },
    { url: "https://zen10.in/motion", changeFrequency: "monthly", priority: 0.8 },
    { url: "https://zen10.in/studio", changeFrequency: "monthly", priority: 0.8 },
    { url: "https://zen10.in/contact", changeFrequency: "yearly", priority: 0.7 },
    ...PROJECT_SLUGS.map((slug) => ({
      url: `https://zen10.in/work/${slug}`,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
