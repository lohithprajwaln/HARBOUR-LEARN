import type { ModuleId, StudyVideo } from "@/types";

export interface YouTubeVideoDetailsItem {
  id?: string;
  status?: {
    uploadStatus?: string;
    privacyStatus?: string;
    embeddable?: boolean;
  };
  contentDetails?: {
    duration?: string;
    contentRating?: {
      ytRating?: string;
    };
    regionRestriction?: {
      blocked?: string[];
    };
  };
  snippet?: {
    title?: string;
    channelTitle?: string;
    thumbnails?: {
      high?: { url?: string };
      medium?: { url?: string };
    };
  };
}

export function formatIsoDuration(iso?: string): string {
  if (!iso) return "Study Lesson";
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return "Study Lesson";
  const hours = Number(match[1] ?? 0);
  const mins = Number(match[2] ?? 0);
  const secs = Number(match[3] ?? 0);
  if (hours > 0) {
    return `${hours}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

const EXCLUDED_DIGNITY_TERMS = [
  "baby shark",
  "pinkfong",
  "cocomelon",
  "nursery rhyme",
];

function sanitizeVideoTitle(raw: string): string {
  return raw
    .replace(/\p{Emoji_Presentation}|\p{Extended_Pictographic}/gu, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function isVerifiedEmbeddableVideo(
  item: YouTubeVideoDetailsItem,
  blockedSet: Set<string> = new Set()
): item is YouTubeVideoDetailsItem & { id: string } {
  if (!item.id || blockedSet.has(item.id)) return false;
  if (item.status?.uploadStatus !== "processed") return false;
  if (item.status?.privacyStatus !== "public") return false;
  if (item.status?.embeddable !== true) return false;
  if (item.contentDetails?.contentRating?.ytRating === "ytAgeRestricted") {
    return false;
  }
  if (
    Array.isArray(cdRegionBlocked(item)) &&
    cdRegionBlocked(item)!.length > 0
  ) {
    return false;
  }
  const combined = `${item.snippet?.title ?? ""} ${
    item.snippet?.channelTitle ?? ""
  }`.toLowerCase();
  if (EXCLUDED_DIGNITY_TERMS.some((term) => combined.includes(term))) {
    return false;
  }
  return true;
}

function cdRegionBlocked(item: YouTubeVideoDetailsItem): string[] | undefined {
  return item.contentDetails?.regionRestriction?.blocked;
}

export async function fetchAndVerifyYouTubeVideos(params: {
  apiKey: string;
  topicId: string;
  topicTitle: string;
  moduleId: ModuleId;
  query: string;
  language?: string;
  blockedIds?: string[];
  previouslyUsedIds?: string[];
}): Promise<StudyVideo[]> {
  const blockedSet = new Set(params.blockedIds ?? []);
  const previousSet = new Set(params.previouslyUsedIds ?? []);
  const language = params.language || "en";

  const searchUrl = new URL("https://www.googleapis.com/youtube/v3/search");
  searchUrl.searchParams.set("part", "snippet");
  searchUrl.searchParams.set("type", "video");
  searchUrl.searchParams.set("videoEmbeddable", "true");
  searchUrl.searchParams.set("safeSearch", "strict");
  searchUrl.searchParams.set("videoCategoryId", "27");
  searchUrl.searchParams.set("relevanceLanguage", language);
  searchUrl.searchParams.set("maxResults", "10");
  searchUrl.searchParams.set("q", params.query);
  searchUrl.searchParams.set("key", params.apiKey);

  const searchRes = await fetch(searchUrl.toString());
  if (!searchRes.ok) {
    return [];
  }

  const searchPayload = (await searchRes.json()) as {
    items?: { id?: { videoId?: string } }[];
  };

  const candidateIds = (searchPayload.items ?? [])
    .map((item) => item.id?.videoId)
    .filter((id): id is string => typeof id === "string" && id.length > 0)
    .filter((id) => !blockedSet.has(id));

  if (candidateIds.length === 0) {
    return [];
  }

  const detailsUrl = new URL("https://www.googleapis.com/youtube/v3/videos");
  detailsUrl.searchParams.set("part", "status,contentDetails,snippet");
  detailsUrl.searchParams.set("id", candidateIds.join(","));
  detailsUrl.searchParams.set("key", params.apiKey);

  const detailsRes = await fetch(detailsUrl.toString());
  if (!detailsRes.ok) {
    return [];
  }

  const detailsPayload = (await detailsRes.json()) as {
    items?: YouTubeVideoDetailsItem[];
  };

  const verifiedPool: StudyVideo[] = (detailsPayload.items ?? [])
    .filter((item) => isVerifiedEmbeddableVideo(item, blockedSet))
    .map((item) => ({
      id: `${params.topicId}-${item.id}`,
      youtubeId: item.id,
      title:
        sanitizeVideoTitle(item.snippet?.title || params.topicTitle) ||
        params.topicTitle,
      channelTitle: item.snippet?.channelTitle || "Educational Channel",
      durationLabel: formatIsoDuration(item.contentDetails?.duration),
      thumbnailUrl:
        item.snippet?.thumbnails?.high?.url ||
        item.snippet?.thumbnails?.medium?.url ||
        `https://i.ytimg.com/vi/${item.id}/hqdefault.jpg`,
      topicId: params.topicId,
      moduleId: params.moduleId,
      source: "youtube-api" as const,
    }));

  // Prefer unseen videos not used on prior days
  const freshFirst = [
    ...verifiedPool.filter((v) => !previousSet.has(v.youtubeId)),
    ...verifiedPool.filter((v) => previousSet.has(v.youtubeId)),
  ];

  return freshFirst.slice(0, 4);
}
