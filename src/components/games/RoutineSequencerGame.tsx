"use client";

import React, { useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw, Star, Volume2 } from "lucide-react";
import { SafePhoto } from "@/components/ui/SafePhoto";
import { MEDIA_PHOTOS } from "@/data/media";

interface RoutineTask {
  id: string;
  title: string;
  steps: { id: string; label: string; order: number; photoUrl: string }[];
}

const ROUTINE_TASKS: RoutineTask[] = [
  {
    id: "rs-1",
    title: "Brushing Teeth",
    steps: [
      { id: "t-2", label: "Brush gently", order: 2, photoUrl: MEDIA_PHOTOS.morningRoutine },
      { id: "t-3", label: "Rinse with water", order: 3, photoUrl: MEDIA_PHOTOS.emotionCalm },
      { id: "t-1", label: "Put paste on brush", order: 1, photoUrl: MEDIA_PHOTOS.morningRoutine },
    ],
  },
  {
    id: "rs-2",
    title: "Packing a Bag",
    steps: [
      { id: "b-3", label: "Zip bag closed", order: 3, photoUrl: MEDIA_PHOTOS.packingBag },
      { id: "b-1", label: "Put notebook inside", order: 1, photoUrl: MEDIA_PHOTOS.readingBook },
      { id: "b-2", label: "Add water bottle", order: 2, photoUrl: MEDIA_PHOTOS.packingBag },
    ],
  },
  {
    id: "rs-3",
    title: "Crossing Street Safely",
    steps: [
      { id: "c-2", label: "Look left and right", order: 2, photoUrl: MEDIA_PHOTOS.streetCrossing },
      { id: "c-1", label: "Stop at curb", order: 1, photoUrl: MEDIA_PHOTOS.streetCrossing },
      { id: "c-3", label: "Walk across calmly", order: 3, photoUrl: MEDIA_PHOTOS.politeThanks },
    ],
  },
];

interface RoutineSequencerGameProps {
  onSpeak: (text: string) => void;
  onComplete: (score: number, stars: number) => void;
  onBack: () => void;
}

export function RoutineSequencerGame({
  onSpeak,
  onComplete,
  onBack,
}: RoutineSequencerGameProps) {
  const [taskIdx, setTaskIdx] = useState(0);
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [hintText, setHintText] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const task = ROUTINE_TASKS[taskIdx];
  const nextExpectedOrder = pickedIds.length + 1;
  const taskComplete = pickedIds.length === task.steps.length;

  const handlePickStep = (step: RoutineTask["steps"][number]) => {
    if (pickedIds.includes(step.id) || taskComplete) return;
    if (step.order === nextExpectedOrder) {
      setPickedIds((prev) => [...prev, step.id]);
      setHintText(null);
      onSpeak(`Step ${step.order}: ${step.label}`);
    } else {
      setHintText(`Find step ${nextExpectedOrder} first.`);
      onSpeak(`Look for step ${nextExpectedOrder} first.`);
    }
  };

  const handleNext = () => {
    if (taskIdx + 1 < ROUTINE_TASKS.length) {
      setTaskIdx((i) => i + 1);
      setPickedIds([]);
      setHintText(null);
    } else {
      setDone(true);
      onComplete(100, 2);
      onSpeak("Well done! Every routine is in order.");
    }
  };

  if (done) {
    return (
      <div className="liquid-glass rounded-3xl bg-[var(--bg-surface)] p-6 text-center shadow-sm">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--success-bg)] text-[var(--success-text)]">
          <Star className="h-8 w-8" aria-hidden="true" />
        </div>
        <h2 className="font-editorial text-3xl font-bold text-[var(--text-primary)]">
          Routine Mastered!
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
          {taskIdx + 1} of {ROUTINE_TASKS.length}
        </span>
      </div>

      <div className="liquid-glass rounded-3xl bg-[var(--bg-surface)] p-5 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
              {task.title}
            </h2>
            <p className="text-sm font-semibold text-[var(--text-secondary)]">
              Tap steps 1, 2, 3 in order.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSpeak(`${task.title}. Tap steps 1, 2, 3 in order.`)}
            aria-label="Listen"
            className="inline-flex min-h-[56px] min-w-[56px] items-center justify-center rounded-full bg-[var(--bg-accent-soft)] text-[var(--accent)] cursor-pointer"
          >
            <Volume2 className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          {task.steps.map((step) => {
            const placedIndex = pickedIds.indexOf(step.id);
            const isPlaced = placedIndex !== -1;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => handlePickStep(step)}
                className={`flex min-h-[64px] flex-col overflow-hidden rounded-3xl border-2 text-left cursor-pointer ${
                  isPlaced
                    ? "border-[var(--success-border)] bg-[var(--success-bg)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-app)] hover:border-[var(--accent)]"
                }`}
              >
                <div className="h-32 w-full overflow-hidden">
                  <SafePhoto
                    src={step.photoUrl}
                    alt={step.label}
                    fallbackLabel={step.label}
                    className="h-full w-full object-cover"
                    roundedClassName="rounded-none"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 px-4 py-3">
                  <span className="text-base font-bold text-[var(--text-primary)]">
                    {isPlaced ? `${placedIndex + 1}. ` : ""}
                    {step.label}
                  </span>
                  {isPlaced && (
                    <CheckCircle2
                      className="h-5 w-5 shrink-0 text-[var(--success-text)]"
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

        <div className="mt-5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setPickedIds([]);
              setHintText(null);
            }}
            className="inline-flex min-h-[52px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-app)] px-4 py-2 text-sm font-bold text-[var(--text-primary)] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset</span>
          </button>

          {taskComplete && (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex min-h-[56px] items-center gap-2 rounded-full bg-[var(--lime-cta)] px-7 py-3 text-base font-bold text-[var(--lime-cta-text)] cursor-pointer"
            >
              <span>{taskIdx + 1 < ROUTINE_TASKS.length ? "Next Routine" : "Finish"}</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
