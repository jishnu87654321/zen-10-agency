# ZEN10 Integration Map & Render Tree

This document outlines the component hierarchy and the strict import paths mapping to verify the integration of all frontend sections of the ZEN10 studio website.

```mermaid
graph TD
  layout.tsx[src/app/layout.tsx] --> lenis-provider[src/lib/lenis-provider.tsx]
  layout.tsx --> header[src/components/layout/header.tsx]
  layout.tsx --> loader[src/components/brand/zen10-loader.tsx]
  layout.tsx --> footer[src/components/layout/footer.tsx]
  
  page.tsx[src/app/page.tsx] --> fan-hero[src/components/sections/fan-out-hero.tsx]
  page.tsx --> services[src/components/sections/services-section.tsx]
  page.tsx --> process[src/components/sections/process-section.tsx]
  page.tsx --> details[src/components/sections/details-section.tsx]
  page.tsx --> pricing[src/components/sections/pricing-section.tsx]
  page.tsx --> cta[src/components/sections/cta-section.tsx]

  subgraph Sections [src/components/sections]
    fan-hero
    services
    process
    details
    pricing
    cta
  end

  subgraph Layout [src/components/layout]
    header
    footer
  end

  subgraph Brand [src/components/brand]
    loader
  end
```

## Component Registration & File Paths

All visual sections must declare their file names and versions on mount for Mechanism 1 (Boot Manifest) and Mechanism 3 (Version Strings) checks.

| Component / Section | File Path | Version | Mount Identifier |
| :--- | :--- | :--- | :--- |
| **Zen10Loader** | `src/components/brand/zen10-loader.tsx` | `v1.0` | `Zen10Loader v1.0` |
| **Header** | `src/components/layout/header.tsx` | `v1.0` | `Header v1.0` |
| **FanOutHero** | `src/components/sections/fan-out-hero.tsx` | `v1.0` | `FanOutHero v1.0` |
| **ServicesSection** | `src/components/sections/services-section.tsx` | `v1.0` | `ServicesSection v1.0` |
| **ProcessSection** | `src/components/sections/process-section.tsx` | `v1.0` | `ProcessSection v1.0` |
| **DetailsSection** | `src/components/sections/details-section.tsx` | `v1.0` | `DetailsSection v1.0` |
| **PricingSection** | `src/components/sections/pricing-section.tsx` | `v1.0` | `PricingSection v1.0` |
| **CtaSection** | `src/components/sections/cta-section.tsx` | `v1.0` | `CtaSection v1.0` |
| **Footer** | `src/components/layout/footer.tsx` | `v1.0` | `Footer v1.0` |
| **AnimatedCardsStack** | `src/components/ui/animated-cards-stack.tsx` | `v1.0` | `AnimatedCardsStack v1.0` |
