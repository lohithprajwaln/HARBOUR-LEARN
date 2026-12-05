"use client";

import React, { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Play, Video, Volume2 } from "lucide-react";
import { SafePhoto } from "@/components/ui/SafePhoto";
import { getStudyVideosForTopic } from "@/services/youtube/youtubeService";
import type { LearnerProfile, ModuleId, StudyVideo } from "@/types";
import { SmartVideoPlayer } from "./SmartVideoPlayer";

interface StudyLessonsSectionProps {
  topicId: string;
  topicTitle: string;
  moduleId: ModuleId;
  learner: LearnerProfile;
  autoOpenFirst?: boolean;
  onMarkWatched: (youtubeId: string) => void;
  onReadyToPractice: () => void;
  onReadTitle: (title: string) => void;
}

export function StudyLessonsSection({
  topicId,
  topicTitle,
  moduleId,
  learner,
  autoOpenFirst = false,
  onMarkWatched,
  onReadyToPractice,
  onReadTitle,
}: StudyLessonsSectionProps) {
  const requestKey = `${topicId}:s${learner.currentSemester}:l${learner.currentLevel}:${learner.id}`;
  const [videos, setVideos] = useState<StudyVideo[]>([]);
  const [videoStatus, setVideoStatus] = useState<
    "ready" | "needs-api-key" | "empty"
  >("ready");
  const [loadedKey, setLoadedKey] = useState<string>("");
  const [selectedVideoIndex, setSelectedVideoIndex] = useState<number | null>(
    null
  );
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    let active = true;
    getStudyVideosForTopic(topicId, moduleId, {
      topicTitle,
      levelNumber: learner.currentLevel,
      semesterNumber: learner.currentSemester,
      pinnedVideoIds: learner.pinnedVideoIds,
      hiddenVideoIds: learner.hiddenVideoIds,
    }).then((result) => {
      if (!active) return;
      setVideos(result.videos);
      setVideoStatus(result.status);
      setSelectedVideoIndex(
        autoOpenFirst && result.videos.length > 0 ? 0 : null
      );
      setLoadedKey(requestKey);
    });
    return () => {
      active = false;
    };
  }, [
    autoOpenFirst,
    learner.currentLevel,
    learner.currentSemester,
    learner.hiddenVideoIds,
    learner.pinnedVideoIds,
    moduleId,
    requestKey,
    topicId,
    topicTitle,
  ]);

  const completedList = learner.semesterQueue.completedVideoIds ?? [];
  const completedSet = new Set(completedList);

  return (
    <section
      aria-label="Study Video Lessons"
      className="flex flex-col gap-5 rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-accent-soft)] px-3.5 py-1 text-xs font-bold text-[var(--accent)]">
            <Video className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Today&apos;s Verified Study Lessons</span>
          </span>
          <h2 className="font-editorial mt-2 text-2xl font-semibold text-[var(--text-primary)]">
            Watch Before You Practice:{" "}
            <span className="italic text-[var(--accent)]">{topicTitle}</span>
          </h2>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[0, 1].map((idx) => (
            <div
              key={idx}
              className="h-44 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4"
            >
              <div className="h-full w-full rounded-2xl bg-[var(--bg-subtle)]" />
            </div>
          ))}
        </div>
      ) : videos.length === 0 ? (
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-6 text-center">
          <h3 className="font-editorial text-xl font-bold text-[var(--text-primary)]">
            {videoStatus === "needs-api-key"
              ? "Connect Daily YouTube Discovery to Stream Videos"
              : "No Verified Videos Available Today"}
          </h3>
          <p className="mx-auto mt-2 max-w-lg text-sm text-[var(--text-secondary)]">
            {videoStatus === "needs-api-key"
              ? "Add your YouTube API key to Supabase Edge Function secrets (or .env.local) to load automatically verified daily lessons across all devices. You can begin interactive practice right now."
              : "All candidate videos for this query were filtered out or unreachable. You can continue straight into interactive practice."}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                onReadTitle(
                  `${topicTitle}. Begin interactive guided practice whenever you are ready.`
                )
              }
              className="inline-flex min-h-[52px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-bold text-[var(--text-primary)] cursor-pointer"
            >
              <Volume2 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span>Listen to Topic Intro</span>
            </button>
            <button
              type="button"
              onClick={onReadyToPractice}
              className="inline-flex min-h-[56px] items-center gap-2 rounded-full bg-[var(--lime-cta)] px-7 py-3 text-base font-bold text-[var(--lime-cta-text)] cursor-pointer"
            >
              <span>Start Practice</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        <>
          {selectedVideoIndex !== null && videos[selectedVideoIndex] && (
            <SmartVideoPlayer
              videos={videos}
              initialVideoIndex={selectedVideoIndex}
              completedVideoIds={completedList}
              onMarkWatched={onMarkWatched}
              onReadyToPractice={onReadyToPractice}
              onReadTitle={onReadTitle}
            />
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {videos.slice(0, 3).map((video, idx) => {
              const isSelected = selectedVideoIndex === idx;
              const isWatched = completedSet.has(video.youtubeId);
              return (
                <article
                  key={video.id}
                  className={`flex flex-col justify-between gap-4 rounded-3xl border-2 p-4 ${
                    isSelected
                      ? "border-[var(--accent)] bg-[var(--bg-accent-soft)]/50"
                      : "border-[var(--border-subtle)] bg-[var(--bg-app)]"
                  }`}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-2xl bg-[#0E3B2E] sm:w-44">
                      <SafePhoto
                        src={video.thumbnailUrl}
                        alt={video.title}
                        fallbackLabel={video.channelTitle}
                        className="h-full w-full object-cover"
                        roundedClassName="rounded-none"
                      />
                      <span className="liquid-glass-emerald absolute bottom-2 right-2 rounded-full px-2.5 py-0.5 text-xs font-bold text-white">
                        {video.durationLabel}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-[var(--accent)]">
                          {video.channelTitle}
                        </span>
                        {isWatched && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--success-bg)] px-2 py-0.5 text-[11px] font-bold text-[var(--success-text)]">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            Watched
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold leading-snug text-[var(--text-primary)]">
                        {video.title}
                      </h3>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedVideoIndex(idx)}
                      className="inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-full bg-[var(--emerald-deep)] px-4 py-2 text-sm font-bold text-white hover:bg-[var(--emerald-mid)] cursor-pointer"
                    >
                      <Play className="h-4 w-4 text-[#8CE052]" aria-hidden="true" />
                      <span>
                        {isSelected ? "Playing Above" : "Watch Today's Lesson"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onReadTitle(video.title)}
                      aria-label={`Read video title: ${video.title}`}
                      className="inline-flex min-h-[52px] items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-accent-soft)] cursor-pointer"
                    >
                      <Volume2 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                      <span>Read Title</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
