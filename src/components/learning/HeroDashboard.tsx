"use client";

import React from "react";
import {
  ArrowRight,
  BookOpenText,
  Calculator,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Cloud,
  Flame,
  ListChecks,
  Lock,
  MessageCircleHeart,
  Play,
  Unlock,
  Video,
  Volume2,
} from "lucide-react";
import { SafePhoto } from "@/components/ui/SafePhoto";
import { MEDIA_PHOTOS } from "@/data/media";
import { LEARNING_MODULES } from "@/data/modules";
import {
  computeLevelProgress,
  getLessonsForLevelAndSemester,
  getLevelTitle,
} from "@/services/curriculum/progressionEngine";
import { getCurrentQueueItem } from "@/services/curriculum/queueEngine";
import type {
  LearnerProfile,
  LearningModule,
  Lesson,
  ModuleId,
} from "@/types";

interface HeroDashboardProps {
  activeLearner: LearnerProfile;
  cloudConfigured: boolean;
  selectedModuleId: ModuleId;
  unseenRemaining: number;
  isReviewCycle: boolean;
  onSelectModule: (moduleId: ModuleId) => void;
  onStartDailySession: () => void;
  onResumeQueueLesson: () => void;
  onWatchLessonVideo: (lesson: Lesson) => void;
  onStartLesson: (lesson: Lesson) => void;
  onSpeakText: (text: string, id?: string) => void;
}

const MODULE_ICONS: Record<
  LearningModule["iconName"],
  React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>
> = {
  MessageCircleHeart,
  BookOpenText,
  Calculator,
  ListChecks,
};

function SemiCircularGauge({
  percentage,
  label,
}: {
  percentage: number;
  label: string;
}) {
  const clamped = Math.min(100, Math.max(0, percentage));
  const radius = 58;
  const arcLength = Math.PI * radius;
  const strokeDashoffset = arcLength - (clamped / 100) * arcLength;

  return (
    <div className="relative flex flex-col items-center">
      <svg
        viewBox="0 0 150 86"
        className="w-32 sm:w-36 overflow-visible"
        role="img"
        aria-label={`${clamped}% ${label}`}
      >
        <path
          d="M 17 74 A 58 58 0 0 1 133 74"
          fill="none"
          stroke="rgba(14, 59, 46, 0.16)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M 17 74 A 58 58 0 0 1 133 74"
          fill="none"
          stroke="url(#harborGaugeGrad)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={arcLength}
          strokeDashoffset={strokeDashoffset}
        />
        <defs>
          <linearGradient id="harborGaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#134E3A" />
            <stop offset="100%" stopColor="#8CE052" />
          </linearGradient>
        </defs>
      </svg>
      <div className="-mt-7 text-center">
        <span className="text-2xl font-bold text-[var(--text-primary)]">
          {clamped}%
        </span>
        <p className="text-[11px] font-semibold text-[var(--text-secondary)]">
          {label}
        </p>
      </div>
    </div>
  );
}

export function HeroDashboard({
  activeLearner,
  cloudConfigured,
  selectedModuleId,
  unseenRemaining,
  isReviewCycle,
  onSelectModule,
  onStartDailySession,
  onResumeQueueLesson,
  onWatchLessonVideo,
  onStartLesson,
  onSpeakText,
}: HeroDashboardProps) {
  const levelSnapshot = computeLevelProgress(activeLearner);
  const currentQueueItem = getCurrentQueueItem(activeLearner.semesterQueue);

  const visibleModules = LEARNING_MODULES.filter((m) =>
    activeLearner.enabledModules.includes(m.id)
  );
  const activeModule =
    visibleModules.find((m) => m.id === selectedModuleId) ?? visibleModules[0];

  const unlockedLessonsForModule = getLessonsForLevelAndSemester(
    activeLearner.currentLevel,
    activeLearner.currentSemester,
    activeLearner.enabledModules
  ).filter((lesson) => lesson.moduleId === activeModule?.id);

  const completedLessonIds = new Set(
    activeLearner.sessions.map((s) => s.lessonId)
  );

  return (
    <div className="flex w-full max-w-full flex-col gap-10">
      {/* GROUP 1: Airy Hero + 2 Compact Glass Widgets + Module Strip */}
      <section
        aria-label="Learner dashboard hero"
        className="w-full max-w-full overflow-hidden rounded-[28px] shadow-md"
      >
        <div className="relative min-h-[360px] w-full overflow-hidden bg-[#0E3B2E]">
          <SafePhoto
            src={MEDIA_PHOTOS.heroScenic}
            alt="Peaceful lakeside mountains"
            className="absolute inset-0 h-full w-full object-cover opacity-80"
            roundedClassName="rounded-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0E3B2E]/95 via-[#0E3B2E]/78 to-[#0E3B2E]/35"
          />

          <div className="relative z-10 grid grid-cols-1 gap-6 p-5 sm:p-9 lg:grid-cols-12 lg:items-center">
            <div className="flex flex-col items-start gap-4 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-bold text-[#E7F5EC]">
                  <span>
                    Level {activeLearner.currentLevel} &bull;{" "}
                    {activeLearner.academicSemester}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold text-[#8CE052]">
                  <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{cloudConfigured ? "Cloud Active" : "Local"}</span>
                </span>
              </div>

              <h1 className="font-editorial text-3xl leading-[1.15] font-semibold text-white sm:text-5xl">
                Learn at{" "}
                <span className="italic font-normal text-[#8CE052]">
                  Your Pace
                </span>
              </h1>

              <p className="text-base font-medium text-[#E3EFE8] sm:text-lg">
                Hi, <span className="font-bold text-white">{activeLearner.name}</span>.{" "}
                {isReviewCycle
                  ? `Level ${activeLearner.currentLevel} review ready.`
                  : `${unseenRemaining} fresh steps today.`}
              </p>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onStartDailySession}
                  className="inline-flex min-h-[56px] items-center gap-2 rounded-full bg-[var(--lime-cta)] px-6 py-3 text-base font-bold text-[var(--lime-cta-text)] hover:bg-[var(--lime-cta-hover)] shadow-md cursor-pointer"
                >
                  <span>Start Practice</span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>

                {currentQueueItem && (
                  <button
                    type="button"
                    onClick={onResumeQueueLesson}
                    className="liquid-glass-emerald inline-flex min-h-[56px] items-center gap-2 rounded-full px-5 py-3 text-sm font-bold text-white hover:bg-white/20 cursor-pointer"
                  >
                    <Play className="h-4 w-4 text-[#8CE052]" aria-hidden="true" />
                    <span className="truncate max-w-[180px]">
                      {currentQueueItem.title}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    onSpeakText(
                      `Hi ${activeLearner.name}. Level ${activeLearner.currentLevel}. Tap Start Practice.`,
                      "hero-greeting"
                    )
                  }
                  aria-label="Tap to Hear"
                  className="liquid-glass-emerald inline-flex min-h-[56px] min-w-[56px] items-center justify-center rounded-full text-white hover:bg-white/20 cursor-pointer"
                >
                  <Volume2 className="h-5 w-5 text-[#8CE052]" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
              <div className="liquid-glass rounded-3xl p-4 text-[var(--text-primary)]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase text-[var(--accent)]">
                    Up Next
                  </span>
                  <CalendarCheck2 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                </div>
                <p className="mt-1 text-base font-bold truncate">
                  {currentQueueItem?.title ?? "Level Complete"}
                </p>
                <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-secondary)]">
                  <Flame className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                  <span>{activeLearner.dailyStreak} day streak</span>
                </p>
              </div>

              <div className="liquid-glass flex items-center justify-between rounded-3xl px-5 py-3.5 text-[var(--text-primary)]">
                <div>
                  <span className="text-xs font-bold uppercase text-[var(--accent)]">
                    Level {activeLearner.currentLevel}
                  </span>
                  <p className="mt-0.5 text-sm font-semibold text-[var(--text-secondary)]">
                    {levelSnapshot.completedQuestions}/{levelSnapshot.totalQuestions} done
                  </p>
                </div>
                <SemiCircularGauge
                  percentage={levelSnapshot.percent}
                  label={`Level ${activeLearner.currentLevel}`}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[var(--emerald-deep)] px-3 py-3.5 sm:px-8">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {visibleModules.map((mod) => {
              const Icon = MODULE_ICONS[mod.iconName];
              const isSelected = activeModule?.id === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onSelectModule(mod.id)}
                  aria-pressed={isSelected}
                  className={`flex min-h-[54px] items-center justify-center gap-2 rounded-2xl px-3 py-2 text-sm font-bold cursor-pointer ${
                    isSelected
                      ? "bg-[#8CE052] text-[#0A2920]"
                      : "bg-white/10 text-white hover:bg-white/18"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden={true} />
                  <span className="truncate">
                    {mod.id === "communication"
                      ? "Communication"
                      : mod.id === "literacy"
                      ? "Literacy"
                      : mod.id === "numeracy"
                      ? "Numeracy"
                      : "Life Skills"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* GROUP 2: Active Level Activity Card + Level Lock Roadmap */}
      {activeModule && (
        <section
          aria-label="Active level lessons and roadmap"
          className="grid grid-cols-1 gap-5 md:grid-cols-2"
        >
          {unlockedLessonsForModule.map((lesson) => {
            const doneBefore = completedLessonIds.has(lesson.id);
            return (
              <article
                key={lesson.id}
                className="flex flex-col justify-between gap-5 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-app)] px-3 py-1 text-xs font-bold text-[var(--text-secondary)]">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {lesson.estimatedMinutes} min
                    </span>
                    {doneBefore && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--success-bg)] px-2.5 py-1 text-xs font-bold text-[var(--success-text)]">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Done
                      </span>
                    )}
                  </div>
                  <h2 className="font-editorial mt-3 text-2xl font-bold text-[var(--text-primary)]">
                    {lesson.title}
                  </h2>
                </div>

                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => onStartLesson(lesson)}
                    className="inline-flex min-h-[56px] flex-1 items-center justify-center gap-2 rounded-full bg-[var(--emerald-deep)] px-5 py-3 text-sm font-bold text-white hover:bg-[var(--emerald-mid)] cursor-pointer"
                  >
                    <Play className="h-4 w-4 text-[#8CE052]" aria-hidden="true" />
                    <span>Start Practice</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onWatchLessonVideo(lesson)}
                    className="inline-flex min-h-[56px] flex-1 items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-app)] px-4 py-2.5 text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-accent-soft)] cursor-pointer"
                  >
                    <Video className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                    <span>Watch Lesson</span>
                  </button>
                </div>
              </article>
            );
          })}

          <div className="flex flex-col justify-center gap-2.5 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm">
            {[1, 2, 3].map((lvl) => {
              const isUnlocked = lvl <= activeLearner.currentLevel;
              const isCurrent = lvl === activeLearner.currentLevel;
              const isDone = lvl < activeLearner.currentLevel;
              return (
                <div
                  key={lvl}
                  className={`flex items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-sm ${
                    isCurrent
                      ? "border-[var(--accent)] bg-[var(--bg-accent-soft)] font-bold text-[var(--text-primary)]"
                      : isDone
                      ? "border-[var(--success-border)] bg-[var(--success-bg)] text-[var(--success-text)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-app)] text-[var(--text-secondary)]"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {isUnlocked ? (
                      <Unlock className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                    ) : (
                      <Lock className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>
                      Level {lvl}: {getLevelTitle(lvl)}
                    </span>
                  </span>
                  <span className="text-xs font-bold">
                    {isDone
                      ? "Done"
                      : isCurrent
                      ? `${levelSnapshot.percent}%`
                      : `Complete Level ${lvl - 1} to unlock`}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
