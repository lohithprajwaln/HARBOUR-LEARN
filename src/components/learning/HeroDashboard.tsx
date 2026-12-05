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
  MAX_LEVEL_PER_SEMESTER,
  computeLevelProgress,
  getLessonsForLevelAndSemester,
  getLevelTitle,
} from "@/services/curriculum/progressionEngine";
import {
  getCurrentQueueItem,
  getQueuePendingStepsCount,
} from "@/services/curriculum/queueEngine";
import { computeLearnerStats } from "@/services/storage";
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
        className="w-36 overflow-visible"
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
  const stats = computeLearnerStats(activeLearner);
  const levelSnapshot = computeLevelProgress(activeLearner);
  const currentQueueItem = getCurrentQueueItem(activeLearner.semesterQueue);
  const pendingSteps = getQueuePendingStepsCount(activeLearner.semesterQueue);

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
    <div className="flex flex-col gap-12">
      {/* GROUP 1: Editorial Scenic Hero + Floating Liquid Glass Widgets + Emerald Strip */}
      <section
        aria-label="Learner dashboard hero"
        className="overflow-hidden rounded-[28px] shadow-md"
      >
        <div className="relative min-h-[420px] w-full overflow-hidden bg-[#0E3B2E]">
          <SafePhoto
            src={MEDIA_PHOTOS.heroScenic}
            alt="Peaceful lakeside mountains at sunrise"
            className="absolute inset-0 h-full w-full object-cover opacity-80"
            roundedClassName="rounded-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0E3B2E]/95 via-[#0E3B2E]/78 to-[#0E3B2E]/35"
          />

          <div className="relative z-10 grid grid-cols-1 gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
            <div className="flex flex-col items-start gap-5 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-bold tracking-wide text-[#E7F5EC]">
                  <span>
                    Level {activeLearner.currentLevel} &bull;{" "}
                    {getLevelTitle(activeLearner.currentLevel)}
                  </span>
                  <span>&bull;</span>
                  <span>{activeLearner.academicSemester}</span>
                </span>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-[#8CE052]">
                  <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {cloudConfigured ? "Cloud Sync Active" : "Local Mode"}
                  </span>
                </span>
              </div>

              <h1 className="font-editorial text-3xl leading-[1.15] font-semibold text-white sm:text-5xl">
                Learning at{" "}
                <span className="italic font-normal text-[#CFEFD9]">
                  Your Own Pace
                </span>{" "}
                &mdash; Growth in{" "}
                <span className="italic font-normal text-[#8CE052]">
                  Every Step
                </span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[#E3EFE8] sm:text-lg">
                Welcome back,{" "}
                <span className="font-bold text-white">{activeLearner.name}</span>
                .
                {isReviewCycle
                  ? ` You completed all Level ${activeLearner.currentLevel} questions—ready for review!`
                  : ` ${unseenRemaining} fresh Level ${activeLearner.currentLevel} activities are ready today.`}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onStartDailySession}
                  className="inline-flex min-h-[56px] items-center gap-2.5 rounded-full bg-[var(--lime-cta)] px-7 py-3.5 text-base font-bold text-[var(--lime-cta-text)] hover:bg-[var(--lime-cta-hover)] shadow-md cursor-pointer"
                >
                  <span>Start Level {activeLearner.currentLevel} Practice</span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>

                {currentQueueItem && (
                  <button
                    type="button"
                    onClick={onResumeQueueLesson}
                    className="liquid-glass-emerald inline-flex min-h-[56px] items-center gap-2 rounded-full px-5 py-3 text-sm font-bold text-white hover:bg-white/20 cursor-pointer"
                  >
                    <Play className="h-4 w-4 text-[#8CE052]" aria-hidden="true" />
                    <span>Resume: {currentQueueItem.title}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    onSpeakText(
                      `Welcome back, ${activeLearner.name}. You are on Level ${activeLearner.currentLevel}, ${activeLearner.academicSemester}.`,
                      "hero-greeting"
                    )
                  }
                  aria-label="Read welcome message aloud"
                  className="liquid-glass-emerald inline-flex min-h-[56px] min-w-[56px] items-center justify-center rounded-full text-white hover:bg-white/20 cursor-pointer"
                >
                  <Volume2 className="h-5 w-5 text-[#8CE052]" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* 2 Streamlined Liquid Glass Widgets */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
              <div className="liquid-glass rounded-3xl p-5 text-[var(--text-primary)]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wide text-[var(--accent)]">
                    Level {activeLearner.currentLevel} Queue
                  </span>
                  <CalendarCheck2 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                </div>
                <p className="mt-2 text-lg font-bold">
                  {currentQueueItem?.title ?? "Level Complete!"}
                </p>
                <div className="mt-2 flex items-center gap-3 text-xs font-semibold text-[var(--text-secondary)]">
                  <span>
                    {pendingSteps > 0
                      ? `${pendingSteps} pending steps`
                      : `${levelSnapshot.completedTopics}/${levelSnapshot.totalTopics} topics done`}
                  </span>
                  <span>&bull;</span>
                  <span className="inline-flex items-center gap-1 text-[var(--accent)]">
                    <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                    {activeLearner.dailyStreak} day streak
                  </span>
                </div>
              </div>

              <div className="liquid-glass flex items-center justify-between rounded-3xl px-5 py-4 text-[var(--text-primary)]">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wide text-[var(--accent)]">
                    Level {activeLearner.currentLevel} Progress
                  </span>
                  <p className="mt-1 text-sm font-semibold text-[var(--text-secondary)]">
                    {levelSnapshot.completedQuestions} of{" "}
                    {levelSnapshot.totalQuestions} steps mastered
                  </p>
                </div>
                <SemiCircularGauge
                  percentage={levelSnapshot.percent}
                  label={`Level ${activeLearner.currentLevel} Mastery`}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Dark Emerald Module Strip */}
        <div className="bg-[var(--emerald-deep)] px-4 py-4 sm:px-8">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {visibleModules.map((mod) => {
              const Icon = MODULE_ICONS[mod.iconName];
              const isSelected = activeModule?.id === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onSelectModule(mod.id)}
                  aria-pressed={isSelected}
                  className={`flex min-h-[56px] items-center justify-center gap-2.5 rounded-2xl px-4 py-2.5 text-sm font-bold cursor-pointer ${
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

      {/* GROUP 2: Unlocked Active Level Topic + Sequential Level Lock Roadmap */}
      {activeModule && (
        <section aria-label="Active level lessons and roadmap" className="flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="inline-block rounded-full bg-[var(--bg-accent-soft)] px-3.5 py-1 text-xs font-bold text-[var(--accent)]">
                Level {activeLearner.currentLevel} Unlocked &bull; Semester{" "}
                {activeLearner.currentSemester}
              </span>
              <h2 className="font-editorial mt-2 text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
                {activeModule.title}
              </h2>
              <p className="mt-1 text-base text-[var(--text-secondary)]">
                {activeModule.shortDescription}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {unlockedLessonsForModule.map((lesson) => {
              const doneBefore = completedLessonIds.has(lesson.id);
              return (
                <article
                  key={lesson.id}
                  className="flex flex-col justify-between gap-5 rounded-3xl border-2 border-[var(--accent)]/35 bg-[var(--bg-surface)] p-6 shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-app)] px-3 py-1 text-xs font-bold text-[var(--text-secondary)]">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        Level {activeLearner.currentLevel} &bull;{" "}
                        {lesson.estimatedMinutes} min
                      </span>
                      {doneBefore && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--success-bg)] px-2.5 py-1 text-xs font-bold text-[var(--success-text)]">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Done
                        </span>
                      )}
                    </div>
                    <h3 className="mt-4 text-xl font-bold text-[var(--text-primary)]">
                      {lesson.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                      {lesson.subtitle}
                    </p>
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
                      <span>Watch Today&apos;s Lesson</span>
                    </button>
                  </div>
                </article>
              );
            })}

            {/* Locked Higher Level Cards */}
            <div className="flex flex-col justify-center gap-3 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/55 p-6">
              <p className="text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
                Sequential Level Path (Semester {activeLearner.currentSemester})
              </p>
              <div className="flex flex-col gap-2.5">
                {[1, 2, 3].map((lvl) => {
                  const isUnlocked = lvl <= activeLearner.currentLevel;
                  const isCurrent = lvl === activeLearner.currentLevel;
                  const isDone = lvl < activeLearner.currentLevel;
                  return (
                    <div
                      key={lvl}
                      className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm ${
                        isCurrent
                          ? "border-[var(--accent)] bg-[var(--bg-surface)] font-bold text-[var(--text-primary)]"
                          : isDone
                          ? "border-[var(--success-border)] bg-[var(--success-bg)] text-[var(--success-text)]"
                          : "border-[var(--border-subtle)] bg-[var(--bg-app)]/75 text-[var(--text-secondary)]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        {isUnlocked ? (
                          <Unlock
                            className="h-4 w-4 text-[var(--accent)]"
                            aria-hidden="true"
                          />
                        ) : (
                          <Lock className="h-4 w-4" aria-hidden="true" />
                        )}
                        <span>
                          Level {lvl}: {getLevelTitle(lvl)}
                        </span>
                      </span>
                      <span className="text-xs font-bold">
                        {isDone
                          ? "Completed"
                          : isCurrent
                          ? `${levelSnapshot.percent}% Active`
                          : `Complete Level ${lvl - 1} to unlock`}
                      </span>
                    </div>
                  );
                })}

                <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-app)]/75 px-4 py-3 text-sm text-[var(--text-secondary)]">
                  <span className="flex items-center gap-2.5">
                    <Lock className="h-4 w-4" aria-hidden="true" />
                    <span>
                      Semester {activeLearner.currentSemester + 1} Curriculum
                    </span>
                  </span>
                  <span className="text-xs font-bold">
                    Complete Level {MAX_LEVEL_PER_SEMESTER} to unlock
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* GROUP 3: About HarborLearn & Subject Mastery Split */}
      <section
        aria-label="About HarborLearn and Progress Overview"
        className="rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-10 shadow-sm"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <span className="inline-block rounded-full border border-[var(--border-subtle)] bg-[var(--bg-app)] px-4 py-1.5 text-xs font-bold text-[var(--accent)]">
              About HarborLearn
            </span>
            <h2 className="font-editorial mt-4 text-3xl leading-snug font-semibold text-[var(--text-primary)] sm:text-4xl">
              Empowering Every Learner to Grow with{" "}
              <span className="italic text-[var(--accent)]">Confidence</span>{" "}
              and Calm.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
              Each level unlocks step by step as {activeLearner.name} masters
              topics in {activeLearner.academicSemester}, refreshing daily
              YouTube study videos and unseen questions automatically.
            </p>
          </div>

          <div className="flex flex-col gap-5 lg:col-span-6">
            {LEARNING_MODULES.map((mod) => {
              const pct = stats.moduleMasteryPercent[mod.id] ?? 0;
              return (
                <div key={mod.id} className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-base font-bold text-[var(--text-primary)]">
                    <span>{mod.title}</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-3.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#0E3B2E] via-[#1B6B52] to-[#8CE052]"
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
