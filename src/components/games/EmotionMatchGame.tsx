"use client";

import React, { useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Star, Volume2 } from "lucide-react";
import { SafePhoto } from "@/components/ui/SafePhoto";
import { MEDIA_PHOTOS } from "@/data/media";

interface EmotionRound {
  id: string;
  cue: string;
  targetEmotion: string;
  choices: { id: string; label: string; photoUrl: string }[];
}

const ROUNDS: EmotionRound[] = [
  {
    id: "em-1",
    cue: "Sitting calmly in a quiet room.",
    targetEmotion: "Calm",
    choices: [
      { id: "calm", label: "Calm", photoUrl: MEDIA_PHOTOS.emotionCalm },
      { id: "surprised", label: "Surprised", photoUrl: MEDIA_PHOTOS.emotionSurprised },
      { id: "sad", label: "Sad", photoUrl: MEDIA_PHOTOS.emotionSad },
    ],
  },
  {
    id: "em-2",
    cue: "Opening a kind birthday card.",
    targetEmotion: "Happy",
    choices: [
      { id: "tired", label: "Tired", photoUrl: MEDIA_PHOTOS.emotionTired },
      { id: "happy", label: "Happy", photoUrl: MEDIA_PHOTOS.emotionHappy },
      { id: "frustrated", label: "Frustrated", photoUrl: MEDIA_PHOTOS.emotionFrustrated },
    ],
  },
  {
    id: "em-3",
    cue: "Seeing a sudden rainbow outside.",
    targetEmotion: "Surprised",
    choices: [
      { id: "surprised-3", label: "Surprised", photoUrl: MEDIA_PHOTOS.emotionSurprised },
      { id: "calm-3", label: "Calm", photoUrl: MEDIA_PHOTOS.emotionCalm },
      { id: "tired-3", label: "Tired", photoUrl: MEDIA_PHOTOS.emotionTired },
    ],
  },
  {
    id: "em-4",
    cue: "Missing the afternoon bus home.",
    targetEmotion: "Sad",
    choices: [
      { id: "happy-4", label: "Happy", photoUrl: MEDIA_PHOTOS.emotionHappy },
      { id: "sad-4", label: "Sad", photoUrl: MEDIA_PHOTOS.emotionSad },
      { id: "calm-4", label: "Calm", photoUrl: MEDIA_PHOTOS.emotionCalm },
    ],
  },
];

interface EmotionMatchGameProps {
  onSpeak: (text: string) => void;
  onComplete: (score: number, stars: number) => void;
  onBack: () => void;
}

export function EmotionMatchGame({
  onSpeak,
  onComplete,
  onBack,
}: EmotionMatchGameProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [solved, setSolved] = useState(false);
  const [hintText, setHintText] = useState<string | null>(null);
  const [firstTryScore, setFirstTryScore] = useState(0);
  const [hadRetry, setHadRetry] = useState(false);
  const [done, setDone] = useState(false);

  const round = ROUNDS[roundIdx];

  const handlePick = (label: string) => {
    if (solved) return;
    if (label === round.targetEmotion) {
      setSolved(true);
      setHintText(null);
      if (!hadRetry) setFirstTryScore((s) => s + 25);
      onSpeak(`Nice work! ${round.targetEmotion}.`);
    } else {
      setHadRetry(true);
      setHintText(`Try again. Look for ${round.targetEmotion}.`);
      onSpeak(`Look closely for ${round.targetEmotion}.`);
    }
  };

  const handleNext = () => {
    if (roundIdx + 1 < ROUNDS.length) {
      setRoundIdx((i) => i + 1);
      setSolved(false);
      setHadRetry(false);
      setHintText(null);
    } else {
      const finalScore = Math.max(50, firstTryScore);
      setDone(true);
      onComplete(finalScore, 2);
      onSpeak("Well done! You matched every expression.");
    }
  };

  if (done) {
    return (
      <div className="liquid-glass rounded-3xl bg-[var(--bg-surface)] p-6 text-center shadow-sm">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--success-bg)] text-[var(--success-text)]">
          <Star className="h-8 w-8" aria-hidden="true" />
        </div>
        <h2 className="font-editorial text-3xl font-bold text-[var(--text-primary)]">
          Great Matching!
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
          {roundIdx + 1} of {ROUNDS.length}
        </span>
      </div>

      <div className="liquid-glass rounded-3xl bg-[var(--bg-surface)] p-5 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
            {round.cue}
          </h2>
          <button
            type="button"
            onClick={() => onSpeak(round.cue)}
            aria-label="Listen"
            className="inline-flex min-h-[56px] min-w-[56px] shrink-0 items-center justify-center rounded-full bg-[var(--bg-accent-soft)] text-[var(--accent)] cursor-pointer"
          >
            <Volume2 className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-1 text-sm font-semibold text-[var(--text-secondary)]">
          Pick the matching face.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {round.choices.map((choice) => {
            const isCorrect = solved && choice.label === round.targetEmotion;
            return (
              <button
                key={choice.id}
                type="button"
                onClick={() => handlePick(choice.label)}
                className={`flex min-h-[64px] flex-col overflow-hidden rounded-3xl border-2 text-left cursor-pointer ${
                  isCorrect
                    ? "border-[var(--success-border)] bg-[var(--success-bg)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-app)] hover:border-[var(--accent)]"
                }`}
              >
                <div className="h-44 w-full overflow-hidden">
                  <SafePhoto
                    src={choice.photoUrl}
                    alt={choice.label}
                    fallbackLabel={choice.label}
                    className="h-full w-full object-cover object-top"
                    roundedClassName="rounded-none"
                  />
                </div>
                <div className="flex items-center justify-between px-4 py-3">
                  <span className="text-lg font-bold text-[var(--text-primary)]">
                    {choice.label}
                  </span>
                  {isCorrect && (
                    <CheckCircle2
                      className="h-5 w-5 text-[var(--success-text)]"
                      aria-hidden="true"
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {hintText && (
          <p
            role="status"
            className="mt-4 rounded-2xl border border-[var(--support-border)] bg-[var(--support-bg)] px-4 py-3 text-sm font-bold text-[var(--support-text)]"
          >
            {hintText}
          </p>
        )}

        {solved && (
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex min-h-[56px] items-center gap-2 rounded-full bg-[var(--lime-cta)] px-7 py-3 text-base font-bold text-[var(--lime-cta-text)] cursor-pointer"
            >
              <span>{roundIdx + 1 < ROUNDS.length ? "Next Face" : "Finish"}</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
