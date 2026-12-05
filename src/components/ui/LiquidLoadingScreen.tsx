"use client";

import React, { useEffect, useState } from "react";
import { Leaf } from "lucide-react";

interface LiquidLoadingScreenProps {
  reducedMotion: boolean;
  onFinished: () => void;
}

export function LiquidLoadingScreen({
  reducedMotion,
  onFinished,
}: LiquidLoadingScreenProps) {
  const [progress, setProgress] = useState(reducedMotion ? 100 : 12);

  useEffect(() => {
    if (reducedMotion) {
      const quickTimer = setTimeout(onFinished, 250);
      return () => clearTimeout(quickTimer);
    }

    const start = Date.now();
    const duration = 1250;

    const timer = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct >= 100) {
        clearInterval(timer);
        setTimeout(onFinished, 180);
      }
    }, 40);

    return () => clearInterval(timer);
  }, [onFinished, reducedMotion]);

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (progress / 100) * circumference;

  return (
    <div
      role="status"
      aria-label="Preparing your calm learning workspace"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#0E3B2E] px-6 text-[#F4F7F5]"
    >
      {/* Fluid emerald & sage liquid orbs (disabled under reducedMotion) */}
      {!reducedMotion && (
        <>
          <div
            aria-hidden="true"
            className="liquid-orb-animate pointer-events-none absolute -top-24 -left-16 h-80 w-80 bg-[#1B6B52]/55 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="liquid-orb-animate pointer-events-none absolute -bottom-24 -right-12 h-96 w-96 bg-[#8CE052]/20 blur-3xl"
            style={{ animationDelay: "1.5s" }}
          />
        </>
      )}

      <div className="liquid-glass-emerald relative z-10 flex w-full max-w-sm flex-col items-center rounded-[32px] p-8 text-center">
        <div className="relative flex h-24 w-24 items-center justify-center">
          <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
            <circle
              cx="48"
              cy="48"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="6"
            />
            <circle
              cx="48"
              cy="48"
              r={radius}
              fill="none"
              stroke="#8CE052"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
            />
          </svg>
          <span className="absolute inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#8CE052]/15 text-[#8CE052]">
            <Leaf className="h-6 w-6" aria-hidden="true" />
          </span>
        </div>

        <p className="font-editorial mt-5 text-2xl font-semibold tracking-tight text-white">
          Harbor<span className="italic text-[#8CE052]">Learn</span>
        </p>
        <p className="mt-2 text-sm text-[#D5E6DD]">
          Preparing your calm learning studio... {progress}%
        </p>

        <button
          type="button"
          onClick={onFinished}
          className="mt-5 min-h-[44px] rounded-full border border-white/25 bg-white/10 px-5 py-2 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
        >
          Enter Studio
        </button>
      </div>
    </div>
  );
}
