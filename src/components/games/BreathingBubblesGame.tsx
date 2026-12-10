"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, Sparkles, Star, Volume2 } from "lucide-react";

interface BubbleSpec {
  id: number;
  baseX: number;
  baseY: number;
  phaseOffset: number;
}

const BUBBLE_SPECS: BubbleSpec[] = [
  { id: 1, baseX: 20, baseY: 30, phaseOffset: 0 },
  { id: 2, baseX: 70, baseY: 28, phaseOffset: 1.4 },
  { id: 3, baseX: 45, baseY: 56, phaseOffset: 2.6 },
  { id: 4, baseX: 24, baseY: 74, phaseOffset: 3.8 },
  { id: 5, baseX: 74, baseY: 72, phaseOffset: 5.0 },
];

const TARGET_TAPS = 5;

interface BreathingBubblesGameProps {
  reducedMotion: boolean;
  onSpeak: (text: string) => void;
  onComplete: (score: number, stars: number) => void;
  onBack: () => void;
}

export function BreathingBubblesGame({
  reducedMotion,
  onSpeak,
  onComplete,
  onBack,
}: BreathingBubblesGameProps) {
  const [taps, setTaps] = useState(0);
  const [phaseLabel, setPhaseLabel] = useState("Breathe In");
  const [done, setDone] = useState(false);

  const bubbleRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (reducedMotion || done) return;

    let start: number | null = null;
    const tick = (timestamp: number) => {
      if (start === null) start = timestamp;
      const elapsedSec = (timestamp - start) / 1000;

      // 6-second calm breath cycle (0..3s inhale, 3..6s exhale)
      const cycle = (elapsedSec % 6) / 6;
      setPhaseLabel(cycle < 0.5 ? "Breathe In" : "Breathe Out");

      BUBBLE_SPECS.forEach((spec, idx) => {
        const el = bubbleRefs.current[idx];
        if (!el) return;
        const scale = 0.94 + 0.14 * Math.sin(elapsedSec * 1.05 + spec.phaseOffset);
        const dy = Math.sin(elapsedSec * 0.9 + spec.phaseOffset) * 8;
        el.style.transform = `translate3d(0, ${dy.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`;
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [done, reducedMotion]);

  const handleTapBubble = () => {
    if (done) return;
    const next = taps + 1;
    setTaps(next);
    if (next >= TARGET_TAPS) {
      setDone(true);
      onComplete(100, 2);
      onSpeak("Calm and steady. Five breaths done.");
    } else {
      onSpeak(`${next}`);
    }
  };

  if (done) {
    return (
      <div className="liquid-glass rounded-3xl bg-[var(--bg-surface)] p-6 text-center shadow-sm">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--success-bg)] text-[var(--success-text)]">
          <Star className="h-8 w-8" aria-hidden="true" />
        </div>
        <h2 className="font-editorial text-3xl font-bold text-[var(--text-primary)]">
          Calm &amp; Centered
        </h2>
        <p className="mt-2 text-base font-semibold text-[var(--text-secondary)]">
          +2 Calm Stars Earned
        </p>
        <button
          type="button"
          onClick={onBack}
          className="mt-6 inline-flex min-h-[56px] items-center gap-2 rounded-full bg-[var(--lime-cta)] px-7 py-3 text-base font-bold text-[var(--lime-cta-text)] cursor-pointer"
        >
          <span>Back to Games</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[52px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-bold text-[var(--text-primary)] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Games</span>
        </button>
        <span className="text-sm font-bold text-[var(--text-secondary)]">
          {taps} of {TARGET_TAPS} breaths
        </span>
      </div>

      <div className="liquid-glass rounded-3xl bg-[var(--bg-surface)] p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
              {phaseLabel}
            </h2>
            <p className="text-sm font-semibold text-[var(--text-secondary)]">
              Tap a bubble gently.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSpeak("Breathe slowly and tap any bubble.")}
            aria-label="Listen"
            className="inline-flex min-h-[56px] min-w-[56px] items-center justify-center rounded-full bg-[var(--bg-accent-soft)] text-[var(--accent)] cursor-pointer"
          >
            <Volume2 className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>

        <div className="relative mt-4 h-72 w-full overflow-hidden rounded-3xl bg-gradient-to-br from-[#0E3B2E] to-[#1B5C47]">
          {BUBBLE_SPECS.map((spec, idx) => (
            <button
              key={spec.id}
              ref={(el) => {
                bubbleRefs.current[idx] = el;
              }}
              type="button"
              onClick={handleTapBubble}
              aria-label={`Calm bubble ${spec.id}`}
              style={{
                left: `${spec.baseX}%`,
                top: `${spec.baseY}%`,
                marginLeft: "-34px",
                marginTop: "-34px",
              }}
              className="liquid-glass-emerald gpu-bubble absolute flex h-[68px] w-[68px] items-center justify-center rounded-full text-[#8CE052] hover:bg-white/25 cursor-pointer"
            >
              <Sparkles className="h-6 w-6" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
