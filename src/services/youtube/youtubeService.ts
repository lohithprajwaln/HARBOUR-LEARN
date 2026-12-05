import { getRotatedQueryForDate } from "@/data/topicVideoQueries";
import {
  getNormalizedSupabaseUrl,
  getSupabaseClient,
} from "@/lib/supabase/client";
import type { ModuleId, StudyVideo } from "@/types";
import { fetchAndVerifyYouTubeVideos } from "./verifyYouTubeVideos";

const DAILY_CACHE_KEY = "harborlearn.daily_videos.v2";
const BLOCKED_VIDEOS_KEY = "harborlearn.blocked_videos.v1";

interface LocalDailyEntry {
  topicId: string;
  dateKey: string;
  videos: StudyVideo[];
}

export interface StudyVideosResult {
  videos: StudyVideo[];
  status: "ready" | "needs-api-key" | "empty";
  source: string;
}

export function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function readLocalBlockedIds(): string[] {
  if (typeof window === "undefined" || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(BLOCKED_VIDEOS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function writeLocalBlockedId(videoId: string): void {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    const existing = new Set(readLocalBlockedIds());
    existing.add(videoId);
    window.localStorage.setItem(
      BLOCKED_VIDEOS_KEY,
      JSON.stringify(Array.from(existing))
    );
  } catch {
    // Ignore storage quota errors
  }
}

function readLocalDailyVideos(
  cacheKey: string
): StudyVideo[] | null {
  if (typeof window === "undefined" || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(DAILY_CACHE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, LocalDailyEntry>;
    const entry = map[cacheKey];
    return entry && Array.isArray(entry.videos) ? entry.videos : null;
  } catch {
    return null;
  }
}

function writeLocalDailyVideos(
  cacheKey: string,
  topicId: string,
  dateKey: string,
  videos: StudyVideo[]
): void {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    const raw = window.localStorage.getItem(DAILY_CACHE_KEY);
    const map = raw
      ? (JSON.parse(raw) as Record<string, LocalDailyEntry>)
      : {};
    map[cacheKey] = { topicId, dateKey, videos };
    window.localStorage.setItem(DAILY_CACHE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

async function fetchBlockedIdsFromSupabase(): Promise<string[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from("blocked_video_ids")
      .select("video_id");
    if (error || !data) return [];
    return data.map((row) => String(row.video_id));
  } catch {
    return [];
  }
}

async function readSupabaseDailyVideos(
  cacheKey: string
): Promise<StudyVideo[] | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("daily_topic_videos")
      .select("videos")
      .eq("cache_key", cacheKey)
      .maybeSingle();

    if (error || !data || !Array.isArray(data.videos)) return null;
    return data.videos as StudyVideo[];
  } catch {
    return null;
  }
}

async function writeSupabaseDailyVideos(
  cacheKey: string,
  topicId: string,
  levelNumber: number,
  semesterNumber: number,
  dateKey: string,
  queryUsed: string,
  videos: StudyVideo[]
): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase || videos.length === 0) return;
  try {
    await supabase.from("daily_topic_videos").upsert(
      {
        cache_key: cacheKey,
        topic_id: topicId,
        level_number: levelNumber,
        semester_number: semesterNumber,
        date_key: dateKey,
        query_used: queryUsed,
        videos,
      },
      { onConflict: "cache_key" }
    );
  } catch {
    // Ignore write failure when unauthenticated
  }
}

export async function reportBlockedVideo(
  videoId: string,
  reason = "playback_error",
  errorCode?: number
): Promise<void> {
  if (!videoId) return;
  writeLocalBlockedId(videoId);

  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    await supabase.from("blocked_video_ids").upsert({
      video_id: videoId,
      reason,
      error_code: errorCode ?? null,
      reported_at: new Date().toISOString(),
    });
  } catch {
    // Local blocked mirror remains active
  }
}

export function applyEducatorVideoFilters(
  videos: StudyVideo[],
  pinnedIds: string[] = [],
  hiddenIds: string[] = [],
  blockedIds: string[] = []
): StudyVideo[] {
  const hiddenSet = new Set([...hiddenIds, ...blockedIds]);
  const pinnedSet = new Set(pinnedIds);

  const visible = videos.filter((v) => !hiddenSet.has(v.youtubeId));
  return visible.sort((a, b) => {
    const aPinned = pinnedSet.has(a.youtubeId) ? 1 : 0;
    const bPinned = pinnedSet.has(b.youtubeId) ? 1 : 0;
    return bPinned - aPinned;
  });
}

export interface VideoDiscoveryOptions {
  topicTitle?: string;
  levelNumber?: number;
  semesterNumber?: number;
  language?: string;
  dateKey?: string;
  pinnedVideoIds?: string[];
  hiddenVideoIds?: string[];
}

export async function getStudyVideosForTopic(
  topicId: string,
  moduleId: ModuleId,
  options: VideoDiscoveryOptions = {}
): Promise<StudyVideosResult> {
  const dateKey = options.dateKey || getTodayDateKey();
  const topicTitle = options.topicTitle || topicId;
  const levelNumber = options.levelNumber ?? 1;
  const semesterNumber = options.semesterNumber ?? 1;
  const language = options.language || "en";
  const cacheKey = `${topicId}:s${semesterNumber}:l${levelNumber}:${dateKey}`;

  const [localBlocked, remoteBlocked] = await Promise.all([
    Promise.resolve(readLocalBlockedIds()),
    fetchBlockedIdsFromSupabase(),
  ]);
  const allBlocked = Array.from(new Set([...localBlocked, ...remoteBlocked]));

  // 1. Check today's local daily cache
  const localDaily = readLocalDailyVideos(cacheKey);
  if (localDaily && localDaily.length > 0) {
    const filtered = applyEducatorVideoFilters(
      localDaily,
      options.pinnedVideoIds,
      options.hiddenVideoIds,
      allBlocked
    );
    if (filtered.length > 0) {
      return { videos: filtered, status: "ready", source: "local-daily-cache" };
    }
  }

  // 2. Check today's shared Supabase daily_topic_videos table
  const supabaseDaily = await readSupabaseDailyVideos(cacheKey);
  if (supabaseDaily && supabaseDaily.length > 0) {
    writeLocalDailyVideos(cacheKey, topicId, dateKey, supabaseDaily);
    const filtered = applyEducatorVideoFilters(
      supabaseDaily,
      options.pinnedVideoIds,
      options.hiddenVideoIds,
      allBlocked
    );
    if (filtered.length > 0) {
      return {
        videos: filtered,
        status: "ready",
        source: "supabase-daily-cache",
      };
    }
  }

  const supabaseUrl = getNormalizedSupabaseUrl();
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  // 3. Call Supabase Edge Function (`fetch-daily-videos`)
  if (supabaseUrl && supabaseAnonKey && typeof fetch !== "undefined") {
    try {
      const edgeRes = await fetch(
        `${supabaseUrl}/functions/v1/fetch-daily-videos`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: supabaseAnonKey,
            Authorization: `Bearer ${supabaseAnonKey}`,
          },
          body: JSON.stringify({
            topicId,
            topicTitle,
            moduleId,
            levelNumber,
            semesterNumber,
            date: dateKey,
            language,
          }),
        }
      );

      if (edgeRes.ok) {
        const payload = (await edgeRes.json()) as {
          videos?: StudyVideo[];
          source?: string;
        };
        if (Array.isArray(payload.videos) && payload.videos.length > 0) {
          writeLocalDailyVideos(cacheKey, topicId, dateKey, payload.videos);
          const filtered = applyEducatorVideoFilters(
            payload.videos,
            options.pinnedVideoIds,
            options.hiddenVideoIds,
            allBlocked
          );
          if (filtered.length > 0) {
            return {
              videos: filtered,
              status: "ready",
              source: payload.source || "edge-function",
            };
          }
        }
      }
    } catch {
      // Fall through cleanly to Next.js API route or client key fallback
    }
  }

  const rotatedQuery = getRotatedQueryForDate(
    topicId,
    dateKey,
    topicTitle,
    levelNumber,
    semesterNumber
  );

  // 4. Fallback to Next.js server route `/api/youtube` (performs strict two-step verification)
  if (typeof fetch !== "undefined") {
    try {
      const res = await fetch(
        `/api/youtube?topicId=${encodeURIComponent(
          topicId
        )}&topicTitle=${encodeURIComponent(
          topicTitle
        )}&moduleId=${encodeURIComponent(
          moduleId
        )}&level=${levelNumber}&semester=${semesterNumber}&date=${encodeURIComponent(
          dateKey
        )}&lang=${encodeURIComponent(language)}&q=${encodeURIComponent(
          rotatedQuery
        )}&blocked=${encodeURIComponent(allBlocked.join(","))}`
      );

      if (res.ok) {
        const json = (await res.json()) as {
          videos?: StudyVideo[];
          source?: string;
        };
        if (Array.isArray(json.videos) && json.videos.length > 0) {
          writeLocalDailyVideos(cacheKey, topicId, dateKey, json.videos);
          void writeSupabaseDailyVideos(
            cacheKey,
            topicId,
            levelNumber,
            semesterNumber,
            dateKey,
            rotatedQuery,
            json.videos
          );
          const filtered = applyEducatorVideoFilters(
            json.videos,
            options.pinnedVideoIds,
            options.hiddenVideoIds,
            allBlocked
          );
          if (filtered.length > 0) {
            return {
              videos: filtered,
              status: "ready",
              source: json.source || "api-youtube",
            };
          }
        } else if (json.source === "missing-api-key") {
          const clientKey =
            process.env.NEXT_PUBLIC_YOUTUBE_API_KEY ||
            process.env.NEXT_PUBLIC_VITE_YOUTUBE_API_KEY;
          if (!clientKey) {
            return { videos: [], status: "needs-api-key", source: "missing-api-key" };
          }
        }
      }
    } catch {
      // Fall through to client fallback if key is set
    }
  }

  // 5. Optional client-side fallback when `NEXT_PUBLIC_YOUTUBE_API_KEY` is provided
  const clientKey =
    process.env.NEXT_PUBLIC_YOUTUBE_API_KEY ||
    process.env.NEXT_PUBLIC_VITE_YOUTUBE_API_KEY;
  if (clientKey && typeof fetch !== "undefined") {
    try {
      const verified = await fetchAndVerifyYouTubeVideos({
        apiKey: clientKey,
        topicId,
        topicTitle,
        moduleId,
        query: rotatedQuery,
        language,
        blockedIds: allBlocked,
      });

      if (verified.length > 0) {
        writeLocalDailyVideos(cacheKey, topicId, dateKey, verified);
        void writeSupabaseDailyVideos(
          cacheKey,
          topicId,
          levelNumber,
          semesterNumber,
          dateKey,
          rotatedQuery,
          verified
        );
        const filtered = applyEducatorVideoFilters(
          verified,
          options.pinnedVideoIds,
          options.hiddenVideoIds,
          allBlocked
        );
        return {
          videos: filtered,
          status: filtered.length > 0 ? "ready" : "empty",
          source: "client-youtube-verified",
        };
      }
    } catch {
      // Return empty gracefully
    }
  }

  return {
    videos: [],
    status: clientKey ? "empty" : "needs-api-key",
    source: "none",
  };
}

export function clearLocalVideoCacheForTests(): void {
  if (typeof window !== "undefined" && window.localStorage) {
    window.localStorage.removeItem(DAILY_CACHE_KEY);
    window.localStorage.removeItem(BLOCKED_VIDEOS_KEY);
  }
}
