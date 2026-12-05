"use client";

import React, { useState } from "react";

interface SafePhotoProps {
  src: string;
  alt: string;
  fallbackLabel?: string;
  className?: string;
  roundedClassName?: string;
}

/**
 * Renders real-human or scenic photography with an automatic zero-broken-image fallback.
 */
export function SafePhoto({
  src,
  alt,
  fallbackLabel,
  className = "h-full w-full object-cover",
  roundedClassName = "rounded-2xl",
}: SafePhotoProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    const initials = (fallbackLabel || alt || "HL")
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("");

    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-gradient-to-br from-[#134E3A] to-[#0E3B2E] text-[#F4F7F5] font-bold select-none ${roundedClassName} ${className}`}
      >
        <span className="tracking-wide">{initials || "HL"}</span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      loading="lazy"
      className={`${roundedClassName} ${className}`}
    />
  );
}
