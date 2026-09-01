export const MOTION_TIMINGS = {
  // Entrance transition timings (from Part 5.8)
  entrance: {
    duration: 0.9,
    ease: "power3.out",
    stagger: 0.08,
    triggerHook: "top 85%",
  },
  // Hover interaction transitions (from Part 5.4, 5.5)
  hover: {
    duration: 0.28,
    ease: "power3.out", // or custom hover ease
  },
  // Image pull-through reveal transitions (from Part 5.8)
  imageReveal: {
    clipDuration: 1.1,
    clipEase: "power4.inOut",
    imageDuration: 1.4,
    imageEase: "power3.out",
    overlap: 0.15, // image starts 0.15s before clip completes
  },
};

export const MOTION_EASES = {
  entrance: "cubic-bezier(0.33, 1, 0.68, 1)",
  travel:   "cubic-bezier(0.65, 0, 0.35, 1)",
  dash:     "cubic-bezier(0.16, 1, 0.30, 1)",
  hover:    "cubic-bezier(0.32, 0.72, 0, 1)",
};
