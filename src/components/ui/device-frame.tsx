import React from "react";
import Image from "next/image";

export interface DeviceFrameProps {
  variant?: "laptop" | "mobile";
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}

export function DeviceFrame({
  variant = "laptop",
  src,
  alt,
  className = "",
  priority = false,
}: DeviceFrameProps) {
  if (variant === "mobile") {
    return (
      <div className={`relative w-full max-w-[280px] mx-auto aspect-[9/19.5] rounded-[2.2rem] p-2 bg-[#1C1B18] border border-[--color-hairline] shadow-[0_20px_50px_rgba(20,19,17,0.15)] flex flex-col items-center justify-between ${className}`}>
        {/* Top Dynamic Island / Speaker Pill */}
        <div className="w-16 h-3 bg-black rounded-full z-20 mt-1 mb-1 shrink-0" />
        {/* Mobile Display Screen */}
        <div className="relative w-full h-full rounded-[1.6rem] overflow-hidden bg-[--color-paper-sunken]">
          <Image
            src={src}
            alt={alt}
            fill
            sizes="(max-width: 768px) 80vw, 300px"
            priority={priority}
            className="object-cover object-top"
          />
        </div>
        {/* Home Bar Indicator */}
        <div className="w-20 h-1 bg-[--color-paper-edge] rounded-full mt-2 shrink-0" />
      </div>
    );
  }

  return (
    <div className={`relative w-full flex flex-col items-center ${className}`}>
      {/* Laptop Screen Body */}
      <div className="relative w-full aspect-[16/10] rounded-t-xl rounded-b-xs p-[2%] bg-[#1F1E1B] border border-[--color-hairline] shadow-[0_24px_60px_rgba(20,19,17,0.14)] overflow-hidden">
        {/* Camera Dot */}
        <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-[#0D0D0C] rounded-full z-20 border border-white/10" />
        {/* Display Screen */}
        <div className="relative w-full h-full rounded-md overflow-hidden bg-[--color-paper-sunken] border border-black/20">
          <Image
            src={src}
            alt={alt}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 800px"
            priority={priority}
            className="object-cover object-top"
          />
        </div>
      </div>
      {/* Laptop Base & Hinge Strip */}
      <div className="relative w-[106%] h-3.5 md:h-4.5 bg-[#E4DFD5] border border-[--color-hairline] rounded-b-lg flex justify-center items-start shadow-sm z-10">
        <div className="w-14 h-1.5 bg-[--color-hairline] rounded-b-md" />
      </div>
    </div>
  );
}

export default DeviceFrame;
