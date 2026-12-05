"use client";

import React, { useEffect } from "react";
import { ArrowRight, Award, Sparkles, Volume2 } from "lucide-react";
import { SafePhoto } from "@/components/ui/SafePhoto";
import { MEDIA_PHOTOS } from "@/data/media";
import { getLevelTitle } from "@/services/curriculum/progressionEngine";
import type { LevelUpEvent } from "@/types";

interface LevelUpOverlayProps {
  learnerName: string;
  event: LevelUpEvent;
  reducedMotion: boolean;
  onSpeakCongratulations: (text: string) => void;
  onContinue: () => void;
}

export function LevelUpOverlay({
  learnerName,
  event,
  reducedMotion,
  onSpeakCongratulations,
  onContinue,
}: LevelUpOverlayProps) {
  const firstName = learnerName.split(" ")[0];
  const nextLevelTitle = getLevelTitle(event.nextLevel);
  const message = event.isSemesterAdvance
    ? `Congratulations, ${firstName}! You completed Semester ${event.previousSemester} and unlocked Semester ${event.nextSemester}, Level 1!`
    : `Congratulations, ${firstName}! You completed Level ${event.previousLevel} and unlocked Level ${event.nextLevel}: ${nextLevelTitle}!`;

  useEffect(() => {
    onSpeakCongratulations(message);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-up-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
    >
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <span className="shimmer-particle absolute top-16 left-16 h-7 w-7 rounded-full bg-[#8CE052]/40 blur-[1px]" />
          <span
            className="shimmer-particle absolute bottom-24 right-20 h-9 w-9 rounded-full bg-[#8CE052]/30 blur-[1px]"
            style={{ animationDelay: "1.2s" }}
          />
        </div>
      )}

      <div className="liquid-glass relative z-10 w-full max-w-2xl overflow-hidden rounded-[32px] bg-[var(--bg-surface)] p-6 sm:p-8 shadow-2xl">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
          <div className="md:col-span-5">
            <div className="relative h-56 overflow-hidden rounded-3xl bg-[#0E3B2E]">
              <SafePhoto
                src={MEDIA_PHOTOS.milestoneSunrise}
                alt="Sunrise over peaceful hills milestone"
                className="h-full w-full object-cover"
                roundedClassName="rounded-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E3B2E]/90 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 flex items-center gap-2 text-white">
                <Award className="h-5 w-5 text-[#8CE052]" aria-hidden="true" />
                <span className="text-sm font-bold">
                  {event.isSemesterAdvance
                    ? `Semester ${event.nextSemester} Unlocked`
                    : `Level ${event.nextLevel} Unlocked`}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 md:col-span-7">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[var(--success-bg)] px-4 py-1.5 text-sm font-bold text-[var(--success-text)]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Level Up!</span>
            </span>

            <h2
              id="level-up-title"
              className="font-editorial text-3xl font-bold text-[var(--text-primary)] sm:text-4xl"
            >
              {event.isSemesterAdvance
                ? `Welcome to Semester ${event.nextSemester}`
                : `Welcome to Level ${event.nextLevel}`}
              , <span className="italic text-[var(--accent)]">{firstName}</span>!
            </h2>

            <p className="text-base text-[var(--text-secondary)]">{message}</p>

            <p className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)]">
              Your lessons, non-repeating questions, and daily YouTube study
              videos have updated to{" "}
              <span className="font-bold text-[var(--accent)]">
                Level {event.nextLevel} &bull; Semester {event.nextSemester}
              </span>
              .
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onContinue}
                className="inline-flex min-h-[56px] items-center gap-2 rounded-full bg-[var(--lime-cta)] px-7 py-3 text-base font-bold text-[var(--lime-cta-text)] hover:bg-[var(--lime-cta-hover)] cursor-pointer"
              >
                <span>
                  Explore Level {event.nextLevel}
                </span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onSpeakCongratulations(message)}
                aria-label="Hear Level Up congratulations again"
                className="inline-flex min-h-[56px] min-w-[56px] items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-app)] text-[var(--accent)] cursor-pointer"
              >
                <Volume2 className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
