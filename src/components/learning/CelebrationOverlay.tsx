"use client";

import React from "react";
import { Award, CheckCircle2, Home, RotateCcw, Volume2 } from "lucide-react";
import { SafePhoto } from "@/components/ui/SafePhoto";
import { MEDIA_PHOTOS } from "@/data/media";

interface CelebrationOverlayProps {
  learnerName: string;
  lessonTitle: string;
  stepsCompleted: number;
  reducedMotion: boolean;
  onSpeakPraise: () => void;
  onBackHome: () => void;
  onPracticeAgain: () => void;
}

export function CelebrationOverlay({
  learnerName,
  lessonTitle,
  stepsCompleted,
  reducedMotion,
  onSpeakPraise,
  onBackHome,
  onPracticeAgain,
}: CelebrationOverlayProps) {
  return (
    <main className="relative mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center overflow-hidden px-4 py-8 sm:px-6">
      {/* Gentle non-flashing floating shimmer circles (suppressed under reducedMotion) */}
      {!reducedMotion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <span className="shimmer-particle absolute top-12 left-10 h-6 w-6 rounded-full bg-[#8CE052]/35 blur-[1px]" />
          <span
            className="shimmer-particle absolute top-24 right-14 h-8 w-8 rounded-full bg-[#134E3A]/20 blur-[1px]"
            style={{ animationDelay: "1.1s" }}
          />
          <span
            className="shimmer-particle absolute bottom-16 left-20 h-5 w-5 rounded-full bg-[#8CE052]/40 blur-[1px]"
            style={{ animationDelay: "2s" }}
          />
        </div>
      )}

      <section
        aria-label="Lesson completed achievement"
        className="liquid-glass relative z-10 overflow-hidden rounded-[32px] p-6 sm:p-8 shadow-lg"
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
          {/* Unlockable Real-Photo Milestone Card */}
          <div className="md:col-span-5">
            <div className="relative h-56 overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[#0E3B2E]">
              <SafePhoto
                src={MEDIA_PHOTOS.milestoneNature}
                alt="Peaceful forest sunlight milestone card"
                className="h-full w-full object-cover"
                roundedClassName="rounded-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E3B2E]/90 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 flex items-center gap-2 text-white">
                <Award className="h-5 w-5 text-[#8CE052]" aria-hidden="true" />
                <span className="text-sm font-bold">
                  Milestone Card Unlocked
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 md:col-span-7">
            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-[var(--success-bg)] px-4 py-1.5 text-sm font-bold text-[var(--success-text)]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Session Complete</span>
            </div>

            <h1 className="font-editorial text-3xl font-semibold text-[var(--text-primary)] sm:text-4xl">
              Steady work,{" "}
              <span className="italic text-[var(--accent)]">
                {learnerName.split(" ")[0]}
              </span>
              .
            </h1>

            <p className="text-base text-[var(--text-secondary)]">
              You finished <span className="font-bold text-[var(--text-primary)]">{lessonTitle}</span>{" "}
              ({stepsCompleted} calm steps). Your progress is saved across your devices.
            </p>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="button"
                onClick={onBackHome}
                className="inline-flex min-h-[56px] items-center gap-2 rounded-full bg-[var(--lime-cta)] px-6 py-3 text-base font-bold text-[var(--lime-cta-text)] hover:bg-[var(--lime-cta-hover)] cursor-pointer"
              >
                <Home className="h-5 w-5" aria-hidden="true" />
                <span>Back to Home</span>
              </button>

              <button
                type="button"
                onClick={onPracticeAgain}
                className="inline-flex min-h-[56px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-3 text-base font-bold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <RotateCcw className="h-5 w-5" aria-hidden="true" />
                <span>Practice Again</span>
              </button>

              <button
                type="button"
                onClick={onSpeakPraise}
                aria-label="Hear encouraging praise aloud"
                className="inline-flex min-h-[56px] min-w-[56px] items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-app)] text-[var(--accent)] hover:bg-[var(--bg-accent-soft)] cursor-pointer"
              >
                <Volume2 className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
