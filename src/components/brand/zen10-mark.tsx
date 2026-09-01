import React from "react";

interface Zen10MarkProps {
  className?: string;
  strokeColor?: string;
  ensoRef?: React.RefObject<SVGPathElement | null>;
  lineRef?: React.RefObject<SVGLineElement | null>;
}

export default function Zen10Mark({
  className = "",
  strokeColor = "currentColor",
  ensoRef,
  lineRef,
}: Zen10MarkProps) {
  // Ensō (the 0)
  // Center (58, 52)
  // Horizontal radius (rx): 49.25
  // Vertical radius (ry): 50
  // Arc gap: 32° centered on bearing 45° (upper-right) -> drawn from 61° to 29°
  // Coordinates calculated:
  // x1 = 58 + 49.25 * cos(61°) = 81.88
  // y1 = 52 - 50 * sin(61°) = 8.27
  // x2 = 58 + 49.25 * cos(29°) = 101.08
  // y2 = 52 - 50 * sin(29°) = 27.76
  //
  // Vertical Stroke (the 1)
  // Center X = 126.5
  // Y = 2 to 102
  // Width = 9
  return (
    <svg
      viewBox="0 0 160 104"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Ensō (the 0) */}
      <path
        ref={ensoRef}
        data-mark-element="enso"
        d="M 81.88 8.27 A 49.25 50 0 1 0 101.08 27.76"
        stroke={strokeColor}
        strokeWidth="9"
        strokeLinecap="butt"
        fill="none"
      />
      {/* Vertical Stroke (the 1) */}
      <line
        ref={lineRef}
        data-mark-element="line"
        x1="126.5"
        y1="2"
        x2="126.5"
        y2="102"
        stroke={strokeColor}
        strokeWidth="9"
        strokeLinecap="butt"
      />
    </svg>
  );
}
