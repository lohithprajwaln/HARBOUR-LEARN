import { createEmptyGameStats } from "@/data/sampleLearners";
import { getSupabaseClient } from "@/lib/supabase/client";
import { buildSemesterQueue } from "@/services/curriculum/queueEngine";
import type { GameId, LearnerProfile, LearnerStoreState, ModuleId } from "@/types";
import { LocalStorageAdapter } from "./LocalStorageAdapter";
import type { StorageAdapter } from "./StorageAdapter";

/**
 * Strictly isolated per-user Supabase storage adapter.
 * Queries and writes ONLY rows belonging to `auth.uid()` (via `user_id`),
 * with local storage fallback scoped per user when offline or unconfigured.
 */
export class SupabaseStorageAdapter implements StorageAdapter {
  private readonly localFallback = new LocalStorageAdapter();

  async get<T>(key: string): Promise<T | null> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return this.localFallback.get<T>(key);
    }

    try {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user;
      if (!user) {
        return null;
      }

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error || !profile) {
        // Check local cache scoped specifically to this user.id
        const localScoped = await this.localFallback.get<LearnerStoreState>(
          `${key}.${user.id}`
        );
        return (localScoped as unknown as T) ?? null;
      }

      const [
        { data: queueRow },
        { data: completedRows },
        { data: watchedRows },
        { data: gameRows },
        { data: sessions },
      ] = await Promise.all([
        supabase
          .from("semester_queue")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle(),
        supabase
          .from("completed_questions")
          .select("question_id, level_number, semester_number")
          .eq("user_id", user.id),
        supabase
          .from("watched_videos")
          .select("video_id")
          .eq("user_id", user.id),
        supabase
          .from("game_progress")
          .select("*")
          .eq("user_id", user.id),
        supabase
          .from("session_logs")
          .select("*")
          .eq("user_id", user.id)
          .order("completed_at", { ascending: false }),
      ]);

      const gameStats = createEmptyGameStats();
      for (const row of gameRows ?? []) {
        const gId = String(row.game_id) as GameId;
        if (gameStats.games[gId]) {
          gameStats.games[gId] = {
            bestScore: Number(row.best_score ?? 0),
            completions: Number(row.completions ?? 0),
            stars: Number(row.stars ?? 0),
          };
        }
      }
      gameStats.totalStars = Object.values(gameStats.games).reduce(
        (sum, g) => sum + g.stars,
        0
      );

      const completedIds = (completedRows ?? []).map(
        (row) =>
          `s${row.semester_number ?? 1}-l${row.level_number ?? 1}-${String(
            row.question_id
          )}`
      );
      const watchedVideoIds = (watchedRows ?? []).map((row) =>
        String(row.video_id)
      );

      const currentLevel = Number(profile.current_level ?? 1);
      const currentSemester = Number(profile.current_semester ?? 1);
      const semesterLabel =
        (profile.academic_semester as string) ||
        `2026 — Semester ${currentSemester}`;
      const enabledModules = (
        Array.isArray(profile.enabled_modules) &&
        profile.enabled_modules.length > 0
          ? profile.enabled_modules
          : ["communication", "literacy", "numeracy", "routines"]
      ) as ModuleId[];

      const learner: LearnerProfile = {
        id: String(profile.id),
        userId: user.id,
        name: String(profile.name),
        initials: String(profile.name).slice(0, 2).toUpperCase(),
        ageLevel:
          (profile.age_level as string) || `Level ${currentLevel} Learner`,
        currentLevel,
        currentSemester,
        levelProgress: Number(profile.level_progress ?? 0),
        academicSemester: semesterLabel,
        avatarUrl: (profile.avatar_url as string) || "",
        avatarTone: "sage",
        supportNote: (profile.support_note as string) || "",
        settings: profile.settings,
        enabledModules,
        completedQuestionIds: completedIds,
        pinnedVideoIds: Array.isArray(profile.pinned_video_ids)
          ? profile.pinned_video_ids
          : [],
        hiddenVideoIds: Array.isArray(profile.hidden_video_ids)
          ? profile.hidden_video_ids
          : [],
        semesterQueue: queueRow
          ? {
              semesterLabel:
                (queueRow.semester_label as string) || semesterLabel,
              currentLevel: Number(queueRow.current_level ?? currentLevel),
              currentSemester: Number(
                queueRow.current_semester ?? currentSemester
              ),
              items: queueRow.items ?? [],
              currentIndex: Number(queueRow.current_index ?? 0),
              inProgressStepIndex: Number(
                queueRow.in_progress_step_index ?? 0
              ),
              inProgressAnswers: queueRow.in_progress_answers ?? {},
              completedVideoIds: watchedVideoIds,
              updatedAt:
                (queueRow.updated_at as string) || new Date().toISOString(),
            }
          : buildSemesterQueue(
              semesterLabel,
              enabledModules,
              [],
              currentLevel,
              currentSemester
            ),
        unlockedMilestones: [],
        gameStats,
        dailyStreak: Number(profile.daily_streak ?? 1),
        focusMinutesToday: 0,
        sessions: (sessions ?? []).map((row) => ({
          id: String(row.id),
          lessonId: String(row.lesson_id),
          moduleId: row.module_id as ModuleId,
          lessonTitle: String(row.lesson_title),
          completedAt: String(row.completed_at),
          stepsCompleted: Number(row.steps_completed ?? 0),
          firstTryCount: Number(row.first_try_count ?? 0),
          totalScoredSteps: Number(row.total_scored_steps ?? 0),
          isRoutine: Boolean(row.is_routine),
        })),
        createdAt: String(profile.created_at),
      };

      const store: LearnerStoreState = {
        activeLearnerId: learner.id,
        learners: [learner],
        educatorPin: "1234",
      };

      await this.localFallback.set(`${key}.${user.id}`, store);
      return store as unknown as T;
    } catch {
      return null;
    }
  }

  async set<T>(key: string, value: T): Promise<void> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      await this.localFallback.set<T>(key, value);
      return;
    }

    try {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user;
      if (!user) return;

      await this.localFallback.set<T>(`${key}.${user.id}`, value);

      const state = value as unknown as LearnerStoreState;
      const learner = state?.learners?.[0];
      if (!learner) return;

      await supabase.from("profiles").upsert(
        {
          user_id: user.id,
          name: learner.name,
          age_level: learner.ageLevel,
          current_level: learner.currentLevel,
          current_semester: learner.currentSemester,
          level_progress: learner.levelProgress,
          academic_semester: learner.academicSemester,
          avatar_url: learner.avatarUrl,
          support_note: learner.supportNote,
          settings: learner.settings,
          enabled_modules: learner.enabledModules,
          pinned_video_ids: learner.pinnedVideoIds,
          hidden_video_ids: learner.hiddenVideoIds,
          daily_streak: learner.dailyStreak,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );

      await supabase.from("semester_queue").upsert(
        {
          user_id: user.id,
          semester_label: learner.semesterQueue.semesterLabel,
          current_level: learner.currentLevel,
          current_semester: learner.currentSemester,
          items: learner.semesterQueue.items,
          current_index: learner.semesterQueue.currentIndex,
          in_progress_step_index: learner.semesterQueue.inProgressStepIndex,
          in_progress_answers: learner.semesterQueue.inProgressAnswers,
          updated_at: learner.semesterQueue.updatedAt,
        },
        { onConflict: "user_id" }
      );

      if (learner.completedQuestionIds.length > 0) {
        const questionRows = learner.completedQuestionIds.map((rawKey) => {
          const match = rawKey.match(/^s(\d+)-l(\d+)-(.+)$/);
          const sem = match ? Number(match[1]) : learner.currentSemester;
          const lvl = match ? Number(match[2]) : learner.currentLevel;
          const qId = match ? match[3] : rawKey;
          return {
            user_id: user.id,
            question_id: qId,
            topic_id: qId.split("-").slice(0, 2).join("-") || "general",
            module_id: qId.split("-")[0] || "general",
            level_number: lvl,
            semester_number: sem,
          };
        });

        await supabase
          .from("completed_questions")
          .upsert(questionRows, {
            onConflict: "user_id,semester_number,level_number,question_id",
          });
      }

      const watchedIds = learner.semesterQueue.completedVideoIds ?? [];
      if (watchedIds.length > 0) {
        await supabase.from("watched_videos").upsert(
          watchedIds.map((vid) => ({
            user_id: user.id,
            video_id: vid,
            level_number: learner.currentLevel,
            semester_number: learner.currentSemester,
          })),
          { onConflict: "user_id,video_id" }
        );
      }

      if (learner.sessions.length > 0) {
        await supabase.from("session_logs").upsert(
          learner.sessions.slice(0, 25).map((s) => ({
            id: s.id,
            user_id: user.id,
            lesson_id: s.lessonId,
            module_id: s.moduleId,
            lesson_title: s.lessonTitle,
            level_number: learner.currentLevel,
            semester_number: learner.currentSemester,
            completed_at: s.completedAt,
            steps_completed: s.stepsCompleted,
            first_try_count: s.firstTryCount,
            total_scored_steps: s.totalScoredSteps,
            is_routine: s.isRoutine,
          }))
        );
      }

      if (learner.gameStats?.games) {
        const gameEntries = (
          Object.entries(learner.gameStats.games) as [
            GameId,
            { bestScore: number; completions: number; stars: number }
          ][]
        ).map(([gameId, entry]) => ({
          user_id: user.id,
          game_id: gameId,
          best_score: entry.bestScore,
          completions: entry.completions,
          stars: entry.stars,
          updated_at: new Date().toISOString(),
        }));
        await supabase
          .from("game_progress")
          .upsert(gameEntries, { onConflict: "user_id,game_id" });
      }
    } catch {
      // Local user-scoped mirror remains intact if offline
    }
  }

  async remove(key: string): Promise<void> {
    await this.localFallback.remove(key);
  }

  async uploadAvatar(
    profileId: string,
    blob: Blob,
    fallbackDataUrl: string
  ): Promise<string> {
    const supabase = getSupabaseClient();
    if (!supabase) return fallbackDataUrl;

    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return fallbackDataUrl;

      const filePath = `${userData.user.id}/${profileId}-${Date.now()}.jpg`;
      const { error } = await supabase.storage
        .from("avatars")
        .upload(filePath, blob, {
          contentType: "image/jpeg",
          upsert: true,
        });

      if (error) return fallbackDataUrl;

      const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);
      return data.publicUrl || fallbackDataUrl;
    } catch {
      return fallbackDataUrl;
    }
  }
}
