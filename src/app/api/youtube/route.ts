import { NextResponse } from "next/server";
import { getRotatedQueryForDate } from "@/data/topicVideoQueries";
import { fetchAndVerifyYouTubeVideos } from "@/services/youtube/verifyYouTubeVideos";
import type { ModuleId } from "@/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const topicId = searchParams.get("topicId")?.trim() || "comm-feelings-1";
  const topicTitle = searchParams.get("topicTitle")?.trim() || topicId;
  const moduleId = (searchParams.get("moduleId")?.trim() ||
    "communication") as ModuleId;
  const levelNumber = Number(searchParams.get("level") ?? "1") || 1;
  const semesterNumber = Number(searchParams.get("semester") ?? "1") || 1;
  const language = searchParams.get("lang")?.trim() || "en";
  const dateKey =
    searchParams.get("date")?.trim() || new Date().toISOString().slice(0, 10);
  const customQuery = searchParams.get("q")?.trim();
  const blockedParam = searchParams.get("blocked")?.trim() || "";
  const blockedIds = blockedParam
    ? blockedParam.split(",").filter(Boolean)
    : [];

  const apiKey =
    process.env.YOUTUBE_API_KEY ||
    process.env.VITE_YOUTUBE_API_KEY ||
    process.env.NEXT_PUBLIC_VITE_YOUTUBE_API_KEY ||
    process.env.NEXT_PUBLIC_YOUTUBE_API_KEY;

  if (!apiKey) {
    return NextResponse.json({
      videos: [],
      source: "missing-api-key",
    });
  }

  try {
    const query =
      customQuery ||
      getRotatedQueryForDate(
        topicId,
        dateKey,
        topicTitle,
        levelNumber,
        semesterNumber
      );

    const videos = await fetchAndVerifyYouTubeVideos({
      apiKey,
      topicId,
      topicTitle,
      moduleId,
      query,
      language,
      blockedIds,
    });

    return NextResponse.json({
      videos,
      source: "youtube-api-verified",
      dateKey,
      queryUsed: query,
    });
  } catch {
    return NextResponse.json({
      videos: [],
      source: "youtube-error",
    });
  }
}
