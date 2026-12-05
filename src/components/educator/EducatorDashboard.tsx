"use client";

import React, { useEffect, useState } from "react";
import {
  Camera,
  CheckSquare,
  Eye,
  EyeOff,
  Pin,
  RotateCcw,
  Square,
  TrendingUp,
} from "lucide-react";
import { SafePhoto } from "@/components/ui/SafePhoto";
import { LEARNING_MODULES } from "@/data/modules";
import { computeLevelProgress } from "@/services/curriculum/progressionEngine";
import { computeLearnerStats } from "@/services/storage";
import { getStudyVideosForTopic } from "@/services/youtube/youtubeService";
import type {
  AccessibilitySettings,
  FontScale,
  LearnerProfile,
  ModuleId,
  SensoryTheme,
  StudyVideo,
} from "@/types";

interface EducatorDashboardProps {
  learner: LearnerProfile;
  onUpdateSettings: (
    learnerId: string,
    patch: Partial<AccessibilitySettings>
  ) => void;
  onUpdateProfile: (
    learnerId: string,
    patch: Partial<
      Pick<
        LearnerProfile,
        "name" | "avatarUrl" | "supportNote" | "academicSemester"
      >
    >
  ) => void;
  onUploadAvatar: (learnerId: string, file: File) => Promise<string>;
  onUpdateEnabledModules: (learnerId: string, modules: ModuleId[]) => void;
  onToggleVideoModeration: (
    learnerId: string,
    youtubeId: string,
    action: "pin" | "hide"
  ) => void;
  onResetProgress: () => void;
  onExit: () => void;
}

export function EducatorDashboard({
  learner,
  onUpdateSettings,
  onUpdateProfile,
  onUploadAvatar,
  onUpdateEnabledModules,
  onToggleVideoModeration,
  onResetProgress,
  onExit,
}: EducatorDashboardProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [curatedVideos, setCuratedVideos] = useState<StudyVideo[]>([]);

  const stats = computeLearnerStats(learner);
  const levelProgress = computeLevelProgress(learner);

  useEffect(() => {
    let active = true;
    const activeLesson =
      LEARNING_MODULES[0].lessons.find(
        (l) => l.levelNumber === learner.currentLevel
      ) ?? LEARNING_MODULES[0].lessons[0];

    getStudyVideosForTopic(activeLesson.id, activeLesson.moduleId, {
      topicTitle: activeLesson.title,
      levelNumber: learner.currentLevel,
      semesterNumber: learner.currentSemester,
      pinnedVideoIds: learner.pinnedVideoIds,
      hiddenVideoIds: [],
    }).then((res) => {
      if (active) setCuratedVideos(res.videos);
    });
    return () => {
      active = false;
    };
  }, [
    learner.currentLevel,
    learner.currentSemester,
    learner.id,
    learner.pinnedVideoIds,
  ]);

  const handleToggleModule = (modId: ModuleId) => {
    const exists = learner.enabledModules.includes(modId);
    if (exists && learner.enabledModules.length === 1) return;
    const next = exists
      ? learner.enabledModules.filter((id) => id !== modId)
      : [...learner.enabledModules, modId];
    onUpdateEnabledModules(learner.id, next);
  };

  const handleAvatarFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadStatus("Compressing & saving profile photo...");
    try {
      await onUploadAvatar(learner.id, file);
      setUploadStatus("Profile photo updated and synced.");
    } catch {
      setUploadStatus("Could not process image file. Please try another photo.");
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 pb-28 md:pb-12 sm:px-6">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-sm">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-[var(--accent)]">
            Educator &amp; Parent Console (Private Account)
          </p>
          <h1 className="font-editorial text-3xl font-bold text-[var(--text-primary)]">
            {learner.name}&apos;s{" "}
            <span className="italic text-[var(--accent)]">Progress</span> &amp;
            Support Settings
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Level {learner.currentLevel} &bull; {learner.academicSemester} (
            {levelProgress.percent}% level progress)
          </p>
        </div>

        <button
          type="button"
          onClick={onExit}
          className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-[var(--emerald-deep)] px-5 py-2 text-sm font-bold text-white hover:bg-[var(--emerald-mid)] cursor-pointer"
        >
          <span>Return to Student View</span>
        </button>
      </section>

      {/* Personal Profile & Photo Upload Card */}
      <section className="rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex flex-col items-center gap-2.5">
            <div className="h-24 w-24 overflow-hidden rounded-3xl border-2 border-[var(--accent)] bg-[var(--bg-subtle)]">
              <SafePhoto
                src={learner.avatarUrl}
                alt={`${learner.name} portrait`}
                fallbackLabel={learner.initials}
                className="h-full w-full object-cover"
                roundedClassName="rounded-none"
              />
            </div>

            <label className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-app)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-accent-soft)] cursor-pointer">
              <Camera className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span>Upload Photo</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarFileChange}
                className="sr-only"
              />
            </label>
          </div>

          <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="edit-learner-name"
                className="mb-1 block text-xs font-bold uppercase text-[var(--text-secondary)]"
              >
                Learner Name
              </label>
              <input
                id="edit-learner-name"
                type="text"
                value={learner.name}
                onChange={(e) =>
                  onUpdateProfile(learner.id, { name: e.target.value })
                }
                className="min-h-[48px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-app)] px-3 text-sm font-bold text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label
                htmlFor="edit-learner-semester"
                className="mb-1 block text-xs font-bold uppercase text-[var(--text-secondary)]"
              >
                Active Level &amp; Semester
              </label>
              <input
                id="edit-learner-semester"
                type="text"
                readOnly
                value={`Level ${learner.currentLevel} • ${learner.academicSemester}`}
                className="min-h-[48px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 text-sm font-bold text-[var(--text-primary)]"
              />
            </div>
          </div>
        </div>

        {uploadStatus && (
          <p
            role="status"
            className="mt-3 rounded-xl border border-[var(--success-border)] bg-[var(--success-bg)] px-3.5 py-2 text-sm text-[var(--success-text)]"
          >
            {uploadStatus}
          </p>
        )}
      </section>

      {/* Progress Summary Cards */}
      <section
        aria-label="Student progress metrics"
        className="grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs font-bold uppercase text-[var(--text-secondary)]">
            Level {learner.currentLevel} Progress
          </p>
          <p className="mt-1 text-3xl font-bold text-[var(--accent)]">
            {levelProgress.percent}%
          </p>
        </div>
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs font-bold uppercase text-[var(--text-secondary)]">
            First-Try Clarity
          </p>
          <p className="mt-1 text-3xl font-bold text-[var(--text-primary)]">
            {stats.firstTryAccuracyPercent}%
          </p>
        </div>
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs font-bold uppercase text-[var(--text-secondary)]">
            Unseen Questions Done
          </p>
          <p className="mt-1 text-3xl font-bold text-[var(--text-primary)]">
            {learner.completedQuestionIds.length}
          </p>
        </div>
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs font-bold uppercase text-[var(--text-secondary)]">
            Completed Routines
          </p>
          <p className="mt-1 text-3xl font-bold text-[var(--text-primary)]">
            {stats.completedRoutinesCount}
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm">
          <h2 className="font-editorial text-xl font-bold text-[var(--text-primary)]">
            Accessibility &amp; Voice Settings
          </h2>

          <div className="mt-4 flex flex-col gap-4">
            <div>
              <label
                htmlFor="edu-theme"
                className="mb-1.5 block text-sm font-bold text-[var(--text-primary)]"
              >
                Visual Mode
              </label>
              <select
                id="edu-theme"
                value={learner.settings.theme}
                onChange={(e) =>
                  onUpdateSettings(learner.id, {
                    theme: e.target.value as SensoryTheme,
                  })
                }
                className="min-h-[52px] w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-app)] px-3.5 text-base font-semibold text-[var(--text-primary)]"
              >
                <option value="calm">Calm Emerald &amp; Liquid Glass</option>
                <option value="high-contrast">
                  High Contrast / Low Stimulation
                </option>
              </select>
            </div>

            <div>
              <label
                htmlFor="edu-font-scale"
                className="mb-1.5 block text-sm font-bold text-[var(--text-primary)]"
              >
                Font Scale
              </label>
              <select
                id="edu-font-scale"
                value={learner.settings.fontScale}
                onChange={(e) =>
                  onUpdateSettings(learner.id, {
                    fontScale: e.target.value as FontScale,
                  })
                }
                className="min-h-[52px] w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-app)] px-3.5 text-base font-semibold text-[var(--text-primary)]"
              >
                <option value="standard">Standard</option>
                <option value="large">Large</option>
                <option value="extra-large">Extra Large</option>
              </select>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                aria-pressed={learner.settings.autoRead}
                onClick={() =>
                  onUpdateSettings(learner.id, {
                    autoRead: !learner.settings.autoRead,
                  })
                }
                className={`min-h-[54px] rounded-2xl border-2 px-4 py-2 text-left text-sm font-bold cursor-pointer ${
                  learner.settings.autoRead
                    ? "border-[var(--accent)] bg-[var(--bg-accent-soft)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-app)]"
                }`}
              >
                Auto-Read: {learner.settings.autoRead ? "On" : "Off"}
              </button>

              <button
                type="button"
                aria-pressed={learner.settings.reducedMotion}
                onClick={() =>
                  onUpdateSettings(learner.id, {
                    reducedMotion: !learner.settings.reducedMotion,
                  })
                }
                className={`min-h-[54px] rounded-2xl border-2 px-4 py-2 text-left text-sm font-bold cursor-pointer ${
                  learner.settings.reducedMotion
                    ? "border-[var(--accent)] bg-[var(--bg-accent-soft)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-app)]"
                }`}
              >
                Reduced Motion: {learner.settings.reducedMotion ? "On" : "Off"}
              </button>
            </div>

            <div>
              <label
                htmlFor="edu-speech-rate"
                className="mb-1 block text-sm font-bold text-[var(--text-primary)]"
              >
                Speech Speed: {learner.settings.speechRate.toFixed(2)}x
              </label>
              <input
                id="edu-speech-rate"
                type="range"
                min={0.7}
                max={1.2}
                step={0.05}
                value={learner.settings.speechRate}
                onChange={(e) =>
                  onUpdateSettings(learner.id, {
                    speechRate: parseFloat(e.target.value),
                  })
                }
                className="h-3 w-full cursor-pointer accent-[var(--accent)]"
              />
            </div>

            <button
              type="button"
              aria-pressed={learner.settings.voiceCommandsEnabled}
              onClick={() =>
                onUpdateSettings(learner.id, {
                  voiceCommandsEnabled: !learner.settings.voiceCommandsEnabled,
                })
              }
              className={`min-h-[54px] rounded-2xl border-2 px-4 py-2 text-left text-sm font-bold cursor-pointer ${
                learner.settings.voiceCommandsEnabled
                  ? "border-[var(--accent)] bg-[var(--bg-accent-soft)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-app)]"
              }`}
            >
              Voice Input &amp; Commands:{" "}
              {learner.settings.voiceCommandsEnabled ? "Enabled" : "Hidden"}
            </button>
          </div>
        </section>

        <div className="flex flex-col gap-6">
          <section className="rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm">
            <h2 className="font-editorial text-xl font-bold text-[var(--text-primary)]">
              Enabled Learning Modules
            </h2>
            <div className="mt-4 flex flex-col gap-2.5">
              {LEARNING_MODULES.map((mod) => {
                const enabled = learner.enabledModules.includes(mod.id);
                return (
                  <button
                    key={mod.id}
                    type="button"
                    role="checkbox"
                    aria-checked={enabled}
                    onClick={() => handleToggleModule(mod.id)}
                    className={`flex min-h-[54px] items-center justify-between gap-3 rounded-2xl border-2 px-4 py-2.5 text-left cursor-pointer ${
                      enabled
                        ? "border-[var(--accent)] bg-[var(--bg-accent-soft)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-app)]"
                    }`}
                  >
                    <span className="flex items-center gap-3 font-bold text-[var(--text-primary)]">
                      {enabled ? (
                        <CheckSquare
                          className="h-5 w-5 text-[var(--accent)]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Square
                          className="h-5 w-5 text-[var(--text-secondary)]"
                          aria-hidden="true"
                        />
                      )}
                      <span>{mod.title}</span>
                    </span>
                    <span className="text-xs font-semibold text-[var(--text-secondary)]">
                      {stats.moduleMasteryPercent[mod.id] ?? 0}%
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm">
            <h2 className="font-editorial text-xl font-bold text-[var(--text-primary)]">
              Level {learner.currentLevel} Study Video Curation
            </h2>
            <div className="mt-3 flex flex-col gap-2.5">
              {curatedVideos.length === 0 ? (
                <p className="text-sm text-[var(--text-secondary)]">
                  Verified Level {learner.currentLevel} videos load here once
                  fetched.
                </p>
              ) : (
                curatedVideos.map((vid) => {
                  const isPinned = (learner.pinnedVideoIds ?? []).includes(
                    vid.youtubeId
                  );
                  const isHidden = (learner.hiddenVideoIds ?? []).includes(
                    vid.youtubeId
                  );
                  return (
                    <div
                      key={vid.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3.5 py-2.5"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                          {vid.title}
                        </p>
                        <p className="text-xs text-[var(--text-secondary)]">
                          {vid.channelTitle}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onToggleVideoModeration(
                              learner.id,
                              vid.youtubeId,
                              "pin"
                            )
                          }
                          aria-pressed={isPinned}
                          className={`inline-flex min-h-[40px] items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold cursor-pointer ${
                            isPinned
                              ? "border-[var(--accent)] bg-[var(--bg-accent-soft)] text-[var(--accent)]"
                              : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                          }`}
                        >
                          <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{isPinned ? "Pinned" : "Pin"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onToggleVideoModeration(
                              learner.id,
                              vid.youtubeId,
                              "hide"
                            )
                          }
                          aria-pressed={isHidden}
                          className={`inline-flex min-h-[40px] items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold cursor-pointer ${
                            isHidden
                              ? "border-[var(--support-border)] bg-[var(--support-bg)] text-[var(--support-text)]"
                              : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                          }`}
                        >
                          {isHidden ? (
                            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>{isHidden ? "Hidden" : "Hide"}</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          <section className="rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-editorial text-xl font-bold text-[var(--text-primary)]">
                <TrendingUp className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
                <span>Recent Sessions</span>
              </h2>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-app)] px-3.5 py-1.5 text-xs font-bold text-[var(--text-secondary)] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset to Level 1</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="rounded-full bg-[var(--emerald-deep)] px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-full border border-[var(--border-subtle)] px-3.5 py-1.5 text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            {learner.sessions.length === 0 ? (
              <p className="mt-3 text-sm text-[var(--text-secondary)]">
                No completed activities recorded yet.
              </p>
            ) : (
              <ul className="mt-3 flex flex-col gap-2.5">
                {learner.sessions.slice(0, 5).map((sess) => {
                  const pct =
                    sess.totalScoredSteps > 0
                      ? Math.round(
                          (sess.firstTryCount / sess.totalScoredSteps) * 100
                        )
                      : 100;
                  return (
                    <li
                      key={sess.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-4 py-3"
                    >
                      <div>
                        <p className="font-bold text-[var(--text-primary)]">
                          {sess.lessonTitle}
                        </p>
                        <p className="text-xs text-[var(--text-secondary)]">
                          {sess.stepsCompleted} steps &bull;{" "}
                          {new Date(sess.completedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="rounded-full border border-[var(--success-border)] bg-[var(--success-bg)] px-3 py-1 text-xs font-bold text-[var(--success-text)]">
                        {pct}% first-try
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
