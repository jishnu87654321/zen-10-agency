"use client";
import * as React from "react";
import { useEffect, useRef, useMemo } from "react";
import {
  HTMLMotionProps,
  MotionValue,
  motion,
  useMotionTemplate,
  useScroll,
  useTransform,
} from "motion/react";
import "./details-section.css";

const TESTIMONIALS = [
  {
    id: "testimonial-1",
    badge: "BK",
    name: "BK Overseas Team",
    profession: "Flagship Client · Education Studio",
    rating: 5,
    description:
      "ZEN10 delivered a quiet, high-authority admissions interface. The editorial structure and marquee trajectory elevated our brand prestige immensely.",
  },
  {
    id: "testimonial-2",
    badge: "MO",
    name: "Melius Overseas Director",
    profession: "European Medical Placement Client",
    rating: 5,
    description:
      "The 3-step placement roadmap, university marquees, and admission letter reveal video gave prospective families total confidence in our services.",
  },
  {
    id: "testimonial-3",
    badge: "KS",
    name: "Kadai Restaurant",
    profession: "Hospitality & Brand Client",
    rating: 5,
    description:
      "From hearth typography to multi-cuisine menu interactions, ZEN10 captured our culinary legacy with exceptional digital craft.",
  },
  {
    id: "testimonial-4",
    badge: "HV",
    name: "Hyderabad Venture Founders",
    profession: "Digital Product Client",
    rating: 5,
    description:
      "Transparent scoping, zero fluff, and exceptional execution. The fastest site we have ever owned with flawless mobile responsiveness.",
  },
];

interface ReviewProps extends React.HTMLAttributes<HTMLDivElement> {
  rating: number;
}

interface CardStickyProps extends HTMLMotionProps<"div"> {
  arrayLength: number;
  index: number;
  incrementY?: number;
}

interface ContainerScrollContextValue {
  scrollYProgress: MotionValue<number>;
}

const ContainerScrollContext = React.createContext<ContainerScrollContextValue | undefined>(undefined);

function useContainerScrollContext() {
  const context = React.useContext(ContainerScrollContext);
  if (context === undefined) {
    throw new Error("useContainerScrollContext must be used within a ContainerScrollContextProvider");
  }
  return context;
}

export const ContainerScroll: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  style,
  className,
  ...props
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: scrollRef,
    offset: ["start 70%", "end 80%"],
  });

  return (
    <ContainerScrollContext.Provider value={{ scrollYProgress }}>
      <div
        ref={scrollRef}
        className={`relative min-h-0 w-full ${className || ""}`}
        style={{ perspective: "1200px", ...style }}
        {...props}
      >
        {children}
      </div>
    </ContainerScrollContext.Provider>
  );
};

export const CardsContainer: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className,
  ...props
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={containerRef}
      className={`relative ${className || ""}`}
      style={{ perspective: "1200px", ...props.style }}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardTransformed = React.forwardRef<HTMLDivElement, CardStickyProps>(
  (
    {
      arrayLength,
      index,
      incrementY = 8,
      className,
      style,
      ...props
    },
    ref
  ) => {
    const { scrollYProgress } = useContainerScrollContext();

    // Sequential scroll ranges: Card 0 peels up first, then Card 1, Card 2, Card 3
    const step = 1 / arrayLength;
    const start = index * step * 0.70;
    const end = Math.min((index + 1) * step * 0.85, 1.0);
    const range = useMemo(() => [start, end], [start, end]);

    // Lift card upward and scale down slightly as it clears
    const y = useTransform(scrollYProgress, range, ["0%", "-160%"]);
    const rotate = useTransform(scrollYProgress, range, [0, (index % 2 === 0 ? -2 : 2)]);
    const scale = useTransform(scrollYProgress, range, [1.0, 0.96]);

    const transform = useMotionTemplate`translateY(${y}) rotate(${rotate}deg) scale(${scale})`;

    // Shadows
    const shadowAlpha = useTransform(scrollYProgress, range, [0.08, 0.20]);
    const filter = useMotionTemplate`drop-shadow(0px 12px 24px rgba(20,19,17,${shadowAlpha}))`;

    // Stack z-index: Card 0 (front-most) = 100, Card 1 = 80, Card 2 = 60, Card 3 = 40
    const zIndex = (arrayLength - index) * 20 + 20;

    const cardStyle = {
      top: index * incrementY,
      transform,
      backfaceVisibility: "hidden" as const,
      zIndex,
      filter,
      ...style,
    };

    return (
      <motion.div
        ref={ref}
        style={cardStyle}
        className={`absolute will-change-transform flex size-full flex-col justify-between rounded-none border border-hairline bg-paper-raised p-7 shadow-sm ${className || ""}`}
        {...props}
      />
    );
  }
);
CardTransformed.displayName = "CardTransformed";

export const ReviewStars = React.forwardRef<HTMLDivElement, ReviewProps>(
  ({ rating, className, ...props }, ref) => {
    return (
      <div className={`flex items-center gap-1.5 ${className || ""}`} ref={ref} {...props}>
        <div className="flex items-center gap-0.5 text-jade">
          {[...Array(5)].map((_, i) => (
            <svg key={`filled-${i}`} className="w-4 h-4 fill-current" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.37 2.448a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.37-2.448a1 1 0 00-1.175 0l-3.37 2.448c-.784.57-1.838-.197-1.54-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.05 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z" />
            </svg>
          ))}
        </div>
        <span className="text-xs font-mono font-medium text-jade ml-1">{rating.toFixed(1)}</span>
      </div>
    );
  }
);
ReviewStars.displayName = "ReviewStars";

export default function DetailsSection() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      const win = window as unknown as { __ZEN10_MOUNTED__?: string[] };
      win.__ZEN10_MOUNTED__ ??= [];
      win.__ZEN10_MOUNTED__.push("DetailsSection v3.2 (Zero Bottom Void Stack)");
    }
  }, []);

  return (
    <section
      id="details"
      className="pt-16 pb-6 px-6 md:px-[clamp(1.25rem,5vw,6rem)] bg-paper-sunken border-t border-hairline relative z-10"
    >
      <div className="max-w-[1440px] mx-auto w-full flex flex-col gap-6">
        {/* Header */}
        <div className="flex flex-col gap-3">
          <div className="h-[1px] bg-hairline w-full" />
          <div className="flex justify-between items-center text-t-meta text-ink-3">
            <span>04 / TESTIMONIALS & RECOGNITION</span>
            <span>CLIENT EXPERIENCES</span>
          </div>
        </div>

        <div className="text-center">
          <h2 className="t-d2 text-ink">Client Stories & Recognition</h2>
          <p className="mx-auto mt-2 max-w-lg t-body text-ink-2">
            What creative directors, SaaS founders, and e-commerce leaders say about building with ZEN10.
          </p>
        </div>

        <ContainerScroll className="container h-[75vh] md:h-[80vh] max-w-5xl mx-auto">
          <div className="sticky top-28 pt-4 flex flex-col items-center justify-start">
            <CardsContainer className="mx-auto size-full h-[360px] w-[340px] sm:w-[440px]">
              {TESTIMONIALS.map((testimonial, index) => (
                <CardTransformed
                  arrayLength={TESTIMONIALS.length}
                  key={testimonial.id}
                  index={index}
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <ReviewStars rating={testimonial.rating} />
                      <span className="text-[10px] font-mono tracking-widest text-jade bg-jade-wash px-2.5 py-1 uppercase border border-jade-hairline font-semibold">
                        VERIFIED CLIENT
                      </span>
                    </div>
                    <blockquote className="text-sm md:text-base text-ink font-normal leading-relaxed">
                      &ldquo;{testimonial.description}&rdquo;
                    </blockquote>
                  </div>

                  {/* Clean Typographic Badge Footer (No Photos) */}
                  <div className="flex items-center gap-4 pt-4 border-t border-hairline/60">
                    <div className="w-10 h-10 rounded-full bg-jade-wash border border-jade-hairline flex items-center justify-center shrink-0">
                      <span className="font-mono text-xs font-semibold text-jade">
                        {testimonial.badge}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-ink tracking-tight">
                        {testimonial.name}
                      </span>
                      <span className="text-xs font-mono text-ink-3">
                        {testimonial.profession}
                      </span>
                    </div>
                  </div>
                </CardTransformed>
              ))}
            </CardsContainer>
          </div>
        </ContainerScroll>
      </div>
    </section>
  );
}
