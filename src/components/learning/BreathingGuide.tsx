"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Play, Wind } from "lucide-react";

interface BreathingGuideProps {
  breathSeconds: number;
  isDone: boolean;
  onComplete: () => void;
}

type BreathPhase = "idle" | "inhale" | "pause" | "exhale" | "complete";

export function BreathingGuide({
  breathSeconds,
  isDone,
  onComplete,
}: BreathingGuideProps) {
  const [phase, setPhase] = useState<BreathPhase>(isDone ? "complete" : "idle");
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (phase === "idle" || phase === "complete") return;

    const timer = setTimeout(() => {
      if (phase === "inhale") {
        if (count < breathSeconds) {
          setCount((c) => c + 1);
        } else {
          setPhase("pause");
          setCount(1);
        }
      } else if (phase === "pause") {
        if (count < 2) {
          setCount((c) => c + 1);
        } else {
          setPhase("exhale");
          setCount(1);
        }
      } else if (phase === "exhale") {
        if (count < breathSeconds) {
          setCount((c) => c + 1);
        } else {
          setPhase("complete");
          onComplete();
        }
      }
    }, 950);

    return () => clearTimeout(timer);
  }, [breathSeconds, count, onComplete, phase]);

  const startGuide = () => {
    setPhase("inhale");
    setCount(1);
  };

  const phaseText: Record<BreathPhase, string> = {
    idle: "Press Start when you feel ready for one slow breath.",
    inhale: `Breathe in gently... ${count} of ${breathSeconds}`,
    pause: `Hold softly... ${count} of 2`,
    exhale: `Breathe out slowly... ${count} of ${breathSeconds}`,
    complete: "One calm breath completed.",
  };

  const progressPct =
    phase === "idle"
      ? 0
      : phase === "inhale"
      ? Math.round((count / breathSeconds) * 40)
      : phase === "pause"
      ? 55
      : phase === "exhale"
      ? 60 + Math.round((count / breathSeconds) * 40)
      : 100;

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-app)] p-6 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[var(--accent)] bg-[var(--bg-accent-soft)]">
        {phase === "complete" || isDone ? (
          <CheckCircle2 className="h-10 w-10 text-[var(--accent)]" aria-hidden="true" />
        ) : (
          <Wind className="h-10 w-10 text-[var(--accent)]" aria-hidden="true" />
        )}
      </div>

      <p className="text-xl font-bold text-[var(--text-primary)]" role="status" aria-live="polite">
        {phaseText[isDone ? "complete" : phase]}
      </p>

      <div className="h-3 w-full max-w-md overflow-hidden rounded-full bg-[var(--bg-subtle)]">
        <div
          className="h-full rounded-full bg-[var(--accent)]"
          style={{ width: `${isDone ? 100 : progressPct}%` }}
        />
      </div>

      {!isDone && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {phase === "idle" && (
            <button
              type="button"
              onClick={startGuide}
              className="inline-flex min-h-[56px] items-center gap-2 rounded-2xl border-2 border-[var(--accent)] bg-[var(--accent)] px-6 py-3 text-base font-bold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] cursor-pointer"
            >
              <Play className="h-5 w-5" aria-hidden="true" />
              <span>Start Guided Breath</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setPhase("complete");
              onComplete();
            }}
            className="inline-flex min-h-[56px] items-center gap-2 rounded-2xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-3 text-base font-bold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <CheckCircle2 className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <span>I Completed This Breath</span>
          </button>
        </div>
      )}
    </div>
  );
}
