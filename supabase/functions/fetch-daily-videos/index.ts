// Supabase Edge Function: fetch-daily-videos
// Holds YOUTUBE_API_KEY securely server-side with full CORS for all devices.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const TOPIC_QUERIES: Record<string, string[]> = {
  "comm-feelings-1": [
    "recognizing emotions facial expressions social skills lesson",
    "identifying feelings calm frustrated tired educational video",
    "emotional regulation understanding feelings lesson",
  ],
  "comm-requests-1": [
    "polite requests asking for help communication skills lesson",
    "how to ask for a break politely social communication",
    "everyday manners please thank you social skills lesson",
  ],
  "comm-daily-2": [
    "greetings active listening social communication skills",
    "how to greet people politely everyday conversation lesson",
    "listening skills everyday communication educational video",
  ],
  "lit-phonics-1": [
    "beginning letter sounds phonics B S M educational video",
    "phonemic awareness starting sounds reading lesson",
    "consonant letter sounds reading basics lesson",
  ],
  "lit-sentences-1": [
    "everyday sight words simple sentences reading lesson",
    "reading short sentences daily objects vocabulary",
    "functional reading everyday words lesson",
  ],
  "lit-signs-2": [
    "community safety signs exit open reading life skills",
    "functional reading public signs life skills lesson",
    "recognizing everyday signs safety educational video",
  ],
  "num-counting-1": [
    "visual counting comparing quantities more fewer equal math",
    "counting everyday objects practical math lesson",
    "comparing groups numbers more less equal educational video",
  ],
  "num-timemoney-1": [
    "telling time analog clock hour half hour lesson",
    "counting quarters coins basic money skills lesson",
    "practical math telling time and counting coins",
  ],
  "num-shopping-2": [
    "counting quarters 25 50 75 cents money skills",
    "everyday money math coins counting lesson",
    "counting items and change practical numeracy",
  ],
  "routine-morning-1": [
    "step by step morning routine self care life skills",
    "getting ready for the day brushing teeth life skills",
    "daily living morning checklist educational video",
  ],
  "routine-packbag-1": [
    "packing a backpack organization life skills routine",
    "how to pack school bag daily living skills",
    "getting organized packing lunch and notebook lesson",
  ],
  "routine-breathing-1": [
    "guided 4 count calm breathing mindfulness exercise",
    "slow breathing relaxation check in educational video",
    "calming down breathing technique gentle guide",
  ],
};

function hashDateAndTopic(dateKey: string, topicId: string): number {
  const combined = `${dateKey}:${topicId}`;
  let hash = 0;
  for (let i = 0; i < combined.length; i += 1) {
    hash = (hash * 31 + combined.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function formatIsoDuration(iso?: string): string {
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

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const body =
      req.method === "POST" ? await req.json().catch(() => ({})) : {};

    const topicId = String(
      body.topicId ?? url.searchParams.get("topicId") ?? "comm-feelings-1"
    ).replace(/^sem\d+-/, "");
    const topicTitle = String(
      body.topicTitle ?? url.searchParams.get("topicTitle") ?? topicId
    );
    const moduleId = String(
      body.moduleId ?? url.searchParams.get("moduleId") ?? "communication"
    );
    const levelNumber = Number(
      body.levelNumber ?? url.searchParams.get("level") ?? 1
    );
    const semesterNumber = Number(
      body.semesterNumber ?? url.searchParams.get("semester") ?? 1
    );
    const dateKey = String(
      body.date ??
        url.searchParams.get("date") ??
        new Date().toISOString().slice(0, 10)
    );
    const cacheKey = `${topicId}:s${semesterNumber}:l${levelNumber}:${dateKey}`;
    const language = String(
      body.language ?? url.searchParams.get("lang") ?? "en"
    );

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const youtubeApiKey = Deno.env.get("YOUTUBE_API_KEY");

    if (!supabaseUrl || !serviceRoleKey) {
      return new Response(
        JSON.stringify({
          videos: [],
          source: "unconfigured",
          message: "Supabase environment variables not available.",
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        }
      );
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // 1. Load blocked video registry across all devices
    const { data: blockedRows } = await supabase
      .from("blocked_video_ids")
      .select("video_id");
    const blockedSet = new Set(
      (blockedRows ?? []).map((row) => String(row.video_id))
    );

    // 2. Check shared daily_topic_videos cache for today (level + semester aware)
    const { data: todayRow } = await supabase
      .from("daily_topic_videos")
      .select("videos, query_used")
      .eq("cache_key", cacheKey)
      .maybeSingle();

    if (todayRow && Array.isArray(todayRow.videos)) {
      const validCached = todayRow.videos.filter(
        (v: { youtubeId?: string }) =>
          v?.youtubeId && !blockedSet.has(v.youtubeId)
      );
      if (validCached.length > 0) {
        return new Response(
          JSON.stringify({
            videos: validCached,
            cached: true,
            source: "supabase-daily-cache",
            dateKey,
          }),
          {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 200,
          }
        );
      }
    }

    if (!youtubeApiKey) {
      return new Response(
        JSON.stringify({
          videos: [],
          cached: false,
          source: "missing-youtube-key",
          message: "YOUTUBE_API_KEY secret is not configured in Edge Function.",
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        }
      );
    }

    // 3. Collect previously served video IDs for this topic so days stay fresh
    const { data: previousRows } = await supabase
      .from("daily_topic_videos")
      .select("videos")
      .eq("topic_id", topicId)
      .neq("date_key", dateKey)
      .order("created_at", { ascending: false })
      .limit(10);

    const previouslyUsedSet = new Set<string>();
    for (const row of previousRows ?? []) {
      if (Array.isArray(row.videos)) {
        for (const vid of row.videos) {
          if (vid?.youtubeId) previouslyUsedSet.add(String(vid.youtubeId));
        }
      }
    }

    // 4. Date & Level-seeded query rotation
    const variants = TOPIC_QUERIES[topicId] ?? [
      `${topicTitle} educational lesson`,
      `${topicTitle} life skills learning`,
    ];
    const baseQuery =
      variants[
        hashDateAndTopic(
          `${dateKey}:s${semesterNumber}:l${levelNumber}`,
          topicId
        ) % variants.length
      ];
    const levelHint =
      levelNumber <= 1
        ? "beginner level 1"
        : levelNumber === 2
        ? "intermediate level 2"
        : "independent mastery level 3";
    const queryUsed = `${baseQuery} ${levelHint}`;

    // Step 1: search.list
    const searchUrl = new URL("https://www.googleapis.com/youtube/v3/search");
    searchUrl.searchParams.set("part", "snippet");
    searchUrl.searchParams.set("type", "video");
    searchUrl.searchParams.set("videoEmbeddable", "true");
    searchUrl.searchParams.set("safeSearch", "strict");
    searchUrl.searchParams.set("videoCategoryId", "27");
    searchUrl.searchParams.set("relevanceLanguage", language);
    searchUrl.searchParams.set("maxResults", "10");
    searchUrl.searchParams.set("q", queryUsed);
    searchUrl.searchParams.set("key", youtubeApiKey);

    const searchRes = await fetch(searchUrl.toString());
    if (!searchRes.ok) {
      return new Response(
        JSON.stringify({
          videos: [],
          source: "youtube-search-error",
          status: searchRes.status,
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        }
      );
    }

    const searchData = await searchRes.json();
    const candidateIds: string[] = (searchData.items ?? [])
      .map((item: { id?: { videoId?: string } }) => item?.id?.videoId)
      .filter((id: unknown): id is string => typeof id === "string" && id.length > 0)
      .filter((id: string) => !blockedSet.has(id));

    if (candidateIds.length === 0) {
      return new Response(
        JSON.stringify({ videos: [], source: "no-candidates" }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        }
      );
    }

    // Step 2: videos.list strict verification
    const detailsUrl = new URL("https://www.googleapis.com/youtube/v3/videos");
    detailsUrl.searchParams.set("part", "status,contentDetails,snippet");
    detailsUrl.searchParams.set("id", candidateIds.join(","));
    detailsUrl.searchParams.set("key", youtubeApiKey);

    const detailsRes = await fetch(detailsUrl.toString());
    if (!detailsRes.ok) {
      return new Response(
        JSON.stringify({
          videos: [],
          source: "youtube-verify-error",
          status: detailsRes.status,
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        }
      );
    }

    const detailsData = await detailsRes.json();
    const verifiedPool = (detailsData.items ?? [])
      .filter((item: {
        id?: string;
        status?: {
          uploadStatus?: string;
          privacyStatus?: string;
          embeddable?: boolean;
        };
        contentDetails?: {
          contentRating?: { ytRating?: string };
          regionRestriction?: { blocked?: string[] };
        };
      }) => {
        const st = item.status;
        const cd = item.contentDetails;
        if (!item.id || blockedSet.has(item.id)) return false;
        if (st?.uploadStatus !== "processed") return false;
        if (st?.privacyStatus !== "public") return false;
        if (st?.embeddable !== true) return false;
        if (cd?.contentRating?.ytRating === "ytAgeRestricted") return false;
        if (
          Array.isArray(cd?.regionRestriction?.blocked) &&
          cd.regionRestriction.blocked.length > 0
        ) {
          return false;
        }
        return true;
      })
      .map((item: {
        id: string;
        snippet?: {
          title?: string;
          channelTitle?: string;
          thumbnails?: { high?: { url?: string }; medium?: { url?: string } };
        };
        contentDetails?: { duration?: string };
      }) => ({
        id: `${topicId}-${item.id}`,
        youtubeId: item.id,
        title: item.snippet?.title || topicTitle,
        channelTitle: item.snippet?.channelTitle || "Educational Channel",
        durationLabel: formatIsoDuration(item.contentDetails?.duration),
        thumbnailUrl:
          item.snippet?.thumbnails?.high?.url ||
          item.snippet?.thumbnails?.medium?.url ||
          `https://i.ytimg.com/vi/${item.id}/hqdefault.jpg`,
        topicId,
        moduleId,
        source: "youtube-api",
      }));

    // Prefer unseen video IDs not recently served on previous days
    const freshFirst = [
      ...verifiedPool.filter((v: { youtubeId: string }) => !previouslyUsedSet.has(v.youtubeId)),
      ...verifiedPool.filter((v: { youtubeId: string }) => previouslyUsedSet.has(v.youtubeId)),
    ].slice(0, 4);

    if (freshFirst.length > 0) {
      await supabase.from("daily_topic_videos").upsert(
        {
          cache_key: cacheKey,
          topic_id: topicId,
          level_number: levelNumber,
          semester_number: semesterNumber,
          date_key: dateKey,
          query_used: queryUsed,
          videos: freshFirst,
        },
        { onConflict: "cache_key" }
      );
    }

    return new Response(
      JSON.stringify({
        videos: freshFirst,
        cached: false,
        source: "edge-function-verified",
        dateKey,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({
        videos: [],
        error: err instanceof Error ? err.message : "Unknown Edge Function error",
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  }
});
