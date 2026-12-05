"use client";

import React from "react";

interface StepProgressDotsProps {
  currentIndex: number;
  totalSteps: number;
}

export function StepProgressDots({
  currentIndex,
  totalSteps,
}: StepProgressDotsProps) {
  return (
    <div
      className="flex flex-wrap items-center justify-between gap-3"
      aria-label={`Step ${currentIndex + 1} of ${totalSteps}`}
    >
      <div className="flex items-center gap-2.5">
        {Array.from({ length: totalSteps }).map((_, idx) => {
          const isCurrent = idx === currentIndex;
          const isDone = idx < currentIndex;
          return (
            <span
              key={idx}
              className={`inline-flex h-4 rounded-full border ${
                isCurrent
                  ? "w-10 border-[var(--accent)] bg-[var(--accent)]"
                  : isDone
                  ? "w-4 border-[var(--accent)] bg-[var(--bg-accent-soft)]"
                  : "w-4 border-[var(--border-strong)] bg-[var(--bg-app)]"
              }`}
              aria-hidden="true"
            />
          );
        })}
      </div>
      <span className="text-base font-bold text-[var(--text-secondary)]">
        Step {currentIndex + 1} of {totalSteps}
      </span>
    </div>
  );
}
