import React from "react";
import { act, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SmartVideoPlayer } from "@/components/learning/SmartVideoPlayer";
import { getRotatedQueryForDate } from "@/data/topicVideoQueries";
import { parseVoiceCommand } from "@/hooks";
import {
  fetchAndVerifyYouTubeVideos,
  isVerifiedEmbeddableVideo,
} from "@/services/youtube/verifyYouTubeVideos";
import {
  applyEducatorVideoFilters,
  clearLocalVideoCacheForTests,
  getStudyVideosForTopic,
  reportBlockedVideo,
} from "@/services/youtube/youtubeService";
import type { StudyVideo } from "@/types";

describe("Cross-Device YouTube Two-Step Verification & Daily Cache", () => {
  beforeEach(() => {
    clearLocalVideoCacheForTests();
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("strictly filters out age-restricted, non-embeddable, private, and region-blocked videos", () => {
    expect(
      isVerifiedEmbeddableVideo({
        id: "ok-1",
        status: {
          uploadStatus: "processed",
          privacyStatus: "public",
          embeddable: true,
        },
        contentDetails: {},
      })
    ).toBe(true);

    expect(
      isVerifiedEmbeddableVideo({
        id: "no-embed",
        status: {
          uploadStatus: "processed",
          privacyStatus: "public",
          embeddable: false,
        },
      })
    ).toBe(false);

    expect(
      isVerifiedEmbeddableVideo({
        id: "age-restricted",
        status: {
          uploadStatus: "processed",
          privacyStatus: "public",
          embeddable: true,
        },
        contentDetails: { contentRating: { ytRating: "ytAgeRestricted" } },
      })
    ).toBe(false);

    expect(
      isVerifiedEmbeddableVideo({
        id: "region-blocked",
        status: {
          uploadStatus: "processed",
          privacyStatus: "public",
          embeddable: true,
        },
        contentDetails: { regionRestriction: { blocked: ["US"] } },
      })
    ).toBe(false);
  });

  it("performs two-step search.list + videos.list verification and rotates queries by date", async () => {
    const qDay1 = getRotatedQueryForDate("comm-feelings-1", "2026-12-05");
    const qDay2 = getRotatedQueryForDate("comm-feelings-1", "2026-12-06");
    expect(qDay1).not.toBe(qDay2);

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          items: [
            { id: { videoId: "vid-unplayable" } },
            { id: { videoId: "vid-good" } },
          ],
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          items: [
            {
              id: "vid-unplayable",
              status: {
                uploadStatus: "processed",
                privacyStatus: "public",
                embeddable: false,
              },
            },
            {
              id: "vid-good",
              status: {
                uploadStatus: "processed",
                privacyStatus: "public",
                embeddable: true,
              },
              contentDetails: { duration: "PT3M45S" },
              snippet: {
                title: "Verified Calm Feelings",
                channelTitle: "Edu Studio",
              },
            },
          ],
        }),
      });

    vi.stubGlobal("fetch", fetchMock);

    const verified = await fetchAndVerifyYouTubeVideos({
      apiKey: "test-key",
      topicId: "comm-feelings-1",
      topicTitle: "Understanding Feelings",
      moduleId: "communication",
      query: qDay1,
    });

    expect(verified).toHaveLength(1);
    expect(verified[0].youtubeId).toBe("vid-good");
    expect(verified[0].durationLabel).toBe("3:45");
  });

  it("returns needs-api-key gracefully with zero hardcoded video IDs when unconfigured", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ videos: [], source: "missing-api-key" }),
      })
    );

    const result = await getStudyVideosForTopic(
      "comm-feelings-1",
      "communication"
    );

    expect(result.videos).toEqual([]);
    expect(result.status).toBe("needs-api-key");
  });

  it("caches verified daily videos and removes reported blocked videos automatically", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        source: "youtube-api-verified",
        videos: [
          {
            id: "num-1-v1",
            youtubeId: "v1-broken",
            title: "Broken Video",
            channelTitle: "Edu",
            durationLabel: "2:00",
            thumbnailUrl: "https://i.ytimg.com/vi/v1-broken/hqdefault.jpg",
            topicId: "num-counting-1",
            moduleId: "numeracy",
            source: "youtube-api",
          },
          {
            id: "num-1-v2",
            youtubeId: "v2-working",
            title: "Working Counting Lesson",
            channelTitle: "Edu",
            durationLabel: "3:10",
            thumbnailUrl: "https://i.ytimg.com/vi/v2-working/hqdefault.jpg",
            topicId: "num-counting-1",
            moduleId: "numeracy",
            source: "youtube-api",
          },
        ],
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const first = await getStudyVideosForTopic("num-counting-1", "numeracy");
    expect(first.videos).toHaveLength(2);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await reportBlockedVideo("v1-broken", "youtube_error_150", 150);

    const second = await getStudyVideosForTopic("num-counting-1", "numeracy");
    expect(second.videos).toHaveLength(1);
    expect(second.videos[0].youtubeId).toBe("v2-working");
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const curated = applyEducatorVideoFilters(
      first.videos,
      ["v2-working"],
      []
    );
    expect(curated[0].youtubeId).toBe("v2-working");
  });
});

describe("SmartVideoPlayer self-healing auto-skip & cross-origin headers", () => {
  beforeEach(() => {
    clearLocalVideoCacheForTests();
    window.localStorage.clear();
  });

  afterEach(() => {
    delete window.YT;
    vi.restoreAllMocks();
  });

  it("initializes official youtube.com IFrame API and auto-skips on Error 150", async () => {
    const sampleVideos: StudyVideo[] = [
      {
        id: "t-v1",
        youtubeId: "bad-150",
        title: "First Candidate",
        channelTitle: "Channel A",
        durationLabel: "3:00",
        thumbnailUrl: "https://i.ytimg.com/vi/bad-150/hqdefault.jpg",
        topicId: "comm-feelings-1",
        moduleId: "communication",
        source: "youtube-api",
      },
      {
        id: "t-v2",
        youtubeId: "good-video",
        title: "Second Verified Lesson",
        channelTitle: "Channel B",
        durationLabel: "4:00",
        thumbnailUrl: "https://i.ytimg.com/vi/good-video/hqdefault.jpg",
        topicId: "comm-feelings-1",
        moduleId: "communication",
        source: "youtube-api",
      },
    ];

    const capturedConfigs: Array<{
      host: string;
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: { onError?: (e: { target: unknown; data: number }) => void };
    }> = [];

    window.YT = {
      Player: function MockPlayer(
        _el: HTMLElement | string,
        opts: (typeof capturedConfigs)[number]
      ) {
        capturedConfigs.push(opts);
        return {
          playVideo: vi.fn(),
          pauseVideo: vi.fn(),
          seekTo: vi.fn(),
          getCurrentTime: () => 0,
          getIframe: () => document.createElement("iframe"),
          destroy: vi.fn(),
        };
      } as unknown as NonNullable<typeof window.YT>["Player"],
    };

    render(
      <SmartVideoPlayer
        videos={sampleVideos}
        completedVideoIds={[]}
        onMarkWatched={vi.fn()}
        onReadyToPractice={vi.fn()}
        onReadTitle={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(capturedConfigs.length).toBeGreaterThanOrEqual(1);
    });

    expect(capturedConfigs[0].host).toBe("https://www.youtube.com");
    expect(capturedConfigs[0].playerVars?.playsinline).toBe(1);
    expect(capturedConfigs[0].playerVars?.origin).toBe(window.location.origin);

    // Simulate Error 150 from YouTube player -> should auto-skip to good-video
    act(() => {
      capturedConfigs[0].events?.onError?.({ target: {}, data: 150 });
    });

    await waitFor(() => {
      expect(screen.getByText("Second Verified Lesson")).toBeInTheDocument();
    });
  });

  it("recognizes Watch Video voice commands", () => {
    expect(parseVoiceCommand("watch video")).toBe("watch-video");
    expect(parseVoiceCommand("open study lesson")).toBe("watch-video");
  });
});
