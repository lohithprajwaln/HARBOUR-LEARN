"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Volume2,
} from "lucide-react";
import { reportBlockedVideo } from "@/services/youtube/youtubeService";
import type { StudyVideo } from "@/types";

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getCurrentTime: () => number;
  getIframe: () => HTMLIFrameElement;
  destroy: () => void;
}

interface YTPlayerEvent {
  target: YTPlayerInstance;
  data: number;
}

interface YTGlobal {
  Player: new (
    element: HTMLElement | string,
    options: {
      host: string;
      videoId: string;
      width?: string | number;
      height?: string | number;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: YTPlayerEvent) => void;
        onStateChange?: (event: YTPlayerEvent) => void;
        onError?: (event: YTPlayerEvent) => void;
      };
    }
  ) => YTPlayerInstance;
}

declare global {
  interface Window {
    YT?: YTGlobal;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTGlobal | null> | null = null;

function loadYouTubeIframeApi(): Promise<YTGlobal | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve) => {
    const existingScript = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );

    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevReady?.();
      resolve(window.YT ?? null);
    };

    if (!existingScript) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.referrerPolicy = "strict-origin-when-cross-origin";
      script.onerror = () => resolve(null);
      document.head.appendChild(script);
    }

    // Safety resolve if script cannot load offline
    setTimeout(() => {
      if (window.YT?.Player) resolve(window.YT);
      else resolve(null);
    }, 5500);
  });

  return ytApiPromise;
}

const SKIPPABLE_ERROR_CODES = new Set([2, 5, 100, 101, 150, 153]);

interface SmartVideoPlayerProps {
  videos: StudyVideo[];
  initialVideoIndex?: number;
  completedVideoIds: string[];
  onVideoSelected?: (video: StudyVideo) => void;
  onMarkWatched: (youtubeId: string) => void;
  onReadyToPractice: () => void;
  onReadTitle: (title: string) => void;
  onAllVideosFailed?: () => void;
}

export function SmartVideoPlayer({
  videos,
  initialVideoIndex = 0,
  completedVideoIds,
  onVideoSelected,
  onMarkWatched,
  onReadyToPractice,
  onReadTitle,
  onAllVideosFailed,
}: SmartVideoPlayerProps) {
  const [currentIndex, setCurrentIndex] = useState(initialVideoIndex);
  const [failedIds, setFailedIds] = useState<string[]>([]);
  const [playerNote, setPlayerNote] = useState<string | null>(null);
  const [allExhausted, setAllExhausted] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const watchdogRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const healthyRef = useRef(false);

  const activeVideos = videos.filter((v) => !failedIds.includes(v.youtubeId));
  const currentVideo =
    activeVideos[Math.min(currentIndex, Math.max(0, activeVideos.length - 1))] ??
    null;

  const clearWatchdog = useCallback(() => {
    if (watchdogRef.current) {
      clearTimeout(watchdogRef.current);
      watchdogRef.current = null;
    }
  }, []);

  const handleVideoFailure = useCallback(
    (failedYoutubeId: string, errorCode?: number) => {
      clearWatchdog();
      void reportBlockedVideo(
        failedYoutubeId,
        errorCode ? `youtube_error_${errorCode}` : "watchdog_timeout",
        errorCode
      );

      setFailedIds((prev) => {
        const nextFailed = prev.includes(failedYoutubeId)
          ? prev
          : [...prev, failedYoutubeId];
        const remaining = videos.filter(
          (v) => !nextFailed.includes(v.youtubeId)
        );
        if (remaining.length === 0) {
          setAllExhausted(true);
          setPlayerNote(
            "Video lessons could not play on this network. You can go straight to guided practice."
          );
          onAllVideosFailed?.();
        } else {
          setCurrentIndex(0);
          setPlayerNote(
            "Switched automatically to the next verified study lesson."
          );
        }
        return nextFailed;
      });
    },
    [clearWatchdog, onAllVideosFailed, videos]
  );

  useEffect(() => {
    if (!currentVideo) return;
    onVideoSelected?.(currentVideo);
  }, [currentVideo, onVideoSelected]);

  useEffect(() => {
    if (!currentVideo || allExhausted) return;

    let cancelled = false;
    healthyRef.current = false;
    clearWatchdog();

    // 6-second playback watchdog to auto-skip stalled/blocked videos
    watchdogRef.current = setTimeout(() => {
      if (!cancelled && !healthyRef.current) {
        handleVideoFailure(currentVideo.youtubeId, 153);
      }
    }, 6000);

    loadYouTubeIframeApi().then((YT) => {
      if (cancelled || !containerRef.current) return;

      if (!YT?.Player) {
        // Fallback standard origin-safe iframe if YouTube IFrame JS API script is blocked
        containerRef.current.innerHTML = "";
        const iframe = document.createElement("iframe");
        iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(
          currentVideo.youtubeId
        )}?enablejsapi=1&playsinline=1&rel=0&modestbranding=1&origin=${encodeURIComponent(
          window.location.origin
        )}`;
        iframe.title = currentVideo.title;
        iframe.referrerPolicy = "strict-origin-when-cross-origin";
        iframe.allow =
          "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
        iframe.allowFullscreen = true;
        iframe.className = "h-full w-full border-0";
        iframe.onload = () => {
          healthyRef.current = true;
          clearWatchdog();
        };
        containerRef.current.appendChild(iframe);
        return;
      }

      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // Ignore destroy errors
        }
        playerRef.current = null;
      }

      containerRef.current.innerHTML = "";
      const mountEl = document.createElement("div");
      mountEl.className = "h-full w-full";
      containerRef.current.appendChild(mountEl);

      playerRef.current = new YT.Player(mountEl, {
        host: "https://www.youtube.com",
        videoId: currentVideo.youtubeId,
        width: "100%",
        height: "100%",
        playerVars: {
          origin: window.location.origin,
          enablejsapi: 1,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          fs: 1,
        },
        events: {
          onReady: (event) => {
            healthyRef.current = true;
            clearWatchdog();
            try {
              const iframe = event.target.getIframe();
              if (iframe) {
                iframe.setAttribute(
                  "referrerpolicy",
                  "strict-origin-when-cross-origin"
                );
                iframe.setAttribute("title", currentVideo.title);
                iframe.className = "h-full w-full border-0";
              }
            } catch {
              // Ignore iframe attribute errors
            }
          },
          onStateChange: (event) => {
            // 1 = PLAYING, 2 = PAUSED, 3 = BUFFERING, 5 = CUED
            if ([1, 2, 3, 5].includes(event.data)) {
              healthyRef.current = true;
              clearWatchdog();
            }
            // 0 = ENDED
            if (event.data === 0) {
              onMarkWatched(currentVideo.youtubeId);
            }
          },
          onError: (event) => {
            if (SKIPPABLE_ERROR_CODES.has(event.data) || event.data > 0) {
              handleVideoFailure(currentVideo.youtubeId, event.data);
            }
          },
        },
      });
    });

    return () => {
      cancelled = true;
      clearWatchdog();
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // Ignore cleanup errors
        }
        playerRef.current = null;
      }
    };
  }, [
    allExhausted,
    clearWatchdog,
    currentVideo,
    handleVideoFailure,
    onMarkWatched,
  ]);

  const handlePlay = () => {
    playerRef.current?.playVideo?.();
    setPlayerNote("Playing study lesson");
  };

  const handlePause = () => {
    playerRef.current?.pauseVideo?.();
    setPlayerNote("Paused — take your time");
  };

  const handleReplay10s = () => {
    try {
      const now = playerRef.current?.getCurrentTime?.() ?? 0;
      playerRef.current?.seekTo?.(Math.max(0, now - 10), true);
      playerRef.current?.playVideo?.();
      setPlayerNote("Replayed back 10 seconds");
    } catch {
      setPlayerNote("Use video controls to replay");
    }
  };

  const handleNextVideo = () => {
    if (activeVideos.length <= 1) return;
    setCurrentIndex((idx) => (idx + 1) % activeVideos.length);
  };

  if (allExhausted || !currentVideo) {
    return (
      <div className="liquid-glass rounded-[28px] bg-[var(--bg-surface)] p-6 text-center shadow-sm">
        <h3 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
          Ready for Guided Practice
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)]">
          {playerNote ||
            "No playable video is needed right now—you can begin interactive practice with spoken audio."}
        </p>
        <button
          type="button"
          onClick={onReadyToPractice}
          className="mt-5 inline-flex min-h-[56px] items-center gap-2 rounded-full bg-[var(--lime-cta)] px-7 py-3 text-base font-bold text-[var(--lime-cta-text)] cursor-pointer"
        >
          <span>Ready to Practice</span>
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    );
  }

  const isWatched = completedVideoIds.includes(currentVideo.youtubeId);

  return (
    <div className="liquid-glass overflow-hidden rounded-[28px] bg-[var(--bg-surface)] p-4 sm:p-6 shadow-md">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-accent-soft)] px-3 py-1 text-xs font-bold text-[var(--accent)]">
            Verified Study Theatre &bull; {currentVideo.durationLabel}
          </span>
          <h3 className="font-editorial mt-1.5 text-2xl font-bold text-[var(--text-primary)]">
            {currentVideo.title}
          </h3>
          <p className="text-sm text-[var(--text-secondary)]">
            {currentVideo.channelTitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onReadTitle(currentVideo.title)}
          className="inline-flex min-h-[52px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-app)] px-4 py-2 text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-accent-soft)] cursor-pointer"
        >
          <Volume2 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          <span>Read Title</span>
        </button>
      </div>

      {/* 16:9 Universal YouTube IFrame API Mount */}
      <div
        ref={containerRef}
        data-testid="smart-video-mount"
        className="relative aspect-video w-full overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[#0E3B2E]"
      />

      {playerNote && (
        <p
          role="status"
          className="mt-2.5 text-sm font-semibold text-[var(--text-secondary)]"
        >
          {playerNote}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handlePlay}
            className="inline-flex min-h-[56px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-app)] px-5 py-2.5 text-base font-bold text-[var(--text-primary)] hover:bg-[var(--bg-accent-soft)] cursor-pointer"
          >
            <Play className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <span>Play</span>
          </button>

          <button
            type="button"
            onClick={handlePause}
            className="inline-flex min-h-[56px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-app)] px-5 py-2.5 text-base font-bold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <Pause className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <span>Pause</span>
          </button>

          <button
            type="button"
            onClick={handleReplay10s}
            className="inline-flex min-h-[56px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-app)] px-5 py-2.5 text-base font-bold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <RotateCcw className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <span>Replay 10s</span>
          </button>

          {activeVideos.length > 1 && (
            <button
              type="button"
              onClick={handleNextVideo}
              className="inline-flex min-h-[56px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-app)] px-5 py-2.5 text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              <SkipForward className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span>Next Video</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onMarkWatched(currentVideo.youtubeId)}
            aria-pressed={isWatched}
            className={`inline-flex min-h-[56px] items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-bold cursor-pointer ${
              isWatched
                ? "border-[var(--success-border)] bg-[var(--success-bg)] text-[var(--success-text)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
            }`}
          >
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            <span>{isWatched ? "Watched" : "Mark Watched"}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            onMarkWatched(currentVideo.youtubeId);
            onReadyToPractice();
          }}
          className="inline-flex min-h-[56px] items-center gap-2.5 rounded-full bg-[var(--lime-cta)] px-7 py-3 text-base font-bold text-[var(--lime-cta-text)] hover:bg-[var(--lime-cta-hover)] shadow-sm cursor-pointer"
        >
          <span>Ready to Practice</span>
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
