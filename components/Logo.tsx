"use client";

import React from "react";
import BrandMark from "@/components/BrandMark";
import { usePlatformData } from "@/components/PlatformDataContext";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
  lightText?: boolean;
  headerMark?: boolean;
  mobileTagline?: boolean;
}

export default function Logo({
  className = "",
  size = "md",
  showText = true,
  lightText = false,
  headerMark = false,
  mobileTagline = false,
}: LogoProps) {
  const { siteSettings } = usePlatformData();

  const brand1 = siteSettings?.brand_name_1 || "SEEYAM";
  const tagline = siteSettings?.brand_tagline || "IT Training • Certification • Placement";

  const sizeDimensions = {
    sm: "size-10",
    md: "size-12",
    lg: "size-14",
    xl: "size-20",
  };

  return (
    <div className={`inline-flex items-center gap-2 ${className}`}>
      <span className={headerMark ? "seeyam-header-mark grid size-12 shrink-0 place-items-center rounded-full bg-white p-1 sm:size-16" : "contents"}>
        <BrandMark className={`seeyam-mark ${headerMark ? "size-full" : sizeDimensions[size]} motion-safe:transition-transform motion-safe:group-hover:scale-105`} alt={showText ? "" : brand1} />
      </span>

      {showText && (
        <div className="leading-tight">
          <div className="flex items-center gap-1.5">
            <span
              className={`seeyam-wordmark font-black ${size === "sm" ? "text-xs sm:text-sm" : "text-sm sm:text-lg"} tracking-tight ${
                lightText ? "text-white" : "text-[#071938]"
              }`}
            >
              {brand1}
            </span>
          </div>
          <div
            className={`seeyam-tagline ${mobileTagline ? "block" : "hidden sm:block"} text-[8px] sm:text-[9.5px] font-bold tracking-wider uppercase ${
              lightText ? "text-slate-400" : "text-slate-500"
            }`}
          >
            {tagline}
          </div>
        </div>
      )}
    </div>
  );
}
