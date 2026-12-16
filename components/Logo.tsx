"use client";

import React from "react";
import BrandMark from "@/components/BrandMark";
import { usePlatformData } from "@/components/PlatformDataContext";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
  lightText?: boolean;
}

export default function Logo({
  className = "",
  size = "md",
  showText = true,
  lightText = false,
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
      <BrandMark className={`seeyam-mark ${sizeDimensions[size]} motion-safe:transition-transform motion-safe:group-hover:scale-105`} alt={showText ? "" : brand1} />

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
            className={`seeyam-tagline hidden sm:block text-[8px] sm:text-[9.5px] font-bold tracking-wider uppercase ${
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
