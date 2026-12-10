import {
  EMPTY_STORE_STATE,
  createEmptyGameStats,
  createInitialPersonalLearner,
} from "@/data/sampleLearners";
import { getBankSteps } from "@/services/curriculum/dailyEngine";
import {
  computeLevelProgress,
  evaluateLevelProgression,
  getLevelTitle,
  getScopedQuestionKey,
} from "@/services/curriculum/progressionEngine";
import {
  advanceSemesterQueue,
  buildSemesterQueue,
  saveQueueProgress,
  syncQueueWithEnabledModules,
} from "@/services/curriculum/queueEngine";
import type {
  AccessibilitySettings,
  GameId,
  LearnerProfile,
  LearnerStats,
  LearnerStoreState,
  LevelUpEvent,
  ModuleId,
  SessionRecord,
} from "@/types";
import type { StorageAdapter } from "./StorageAdapter";

export const LEARNER_STORE_KEY = "harborlearn.personal.v3";

function hydrateLearnerShape(learner: LearnerProfile): LearnerProfile {
  const currentLevel = learner.currentLevel ?? 1;
  const currentSemester = learner.currentSemester ?? 1;
  const semester =
    learner.academicSemester || `2026 — Semester ${currentSemester}`;
  const enabledModules: ModuleId[] =
    learner.enabledModules?.length > 0
      ? learner.enabledModules
      : ["communication", "literacy", "numeracy", "routines"];

  const hydrated: LearnerProfile = {
    ...learner,
    currentLevel,
    currentSemester,
    ageLevel:
      learner.ageLevel || `Level ${currentLevel} • ${getLevelTitle(currentLevel)}`,
    academicSemester: semester,
    completedQuestionIds: Array.isArray(learner.completedQuestionIds)
      ? learner.completedQuestionIds
      : [],
    pinnedVideoIds: Array.isArray(learner.pinnedVideoIds)
      ? learner.pinnedVideoIds
      : [],
    hiddenVideoIds: Array.isArray(learner.hiddenVideoIds)
      ? learner.hiddenVideoIds
      : [],
    unlockedMilestones: Array.isArray(learner.unlockedMilestones)
      ? learner.unlockedMilestones
      : [],
    gameStats: learner.gameStats?.games
      ? learner.gameStats
      : createEmptyGameStats(),
    dailyStreak: learner.dailyStreak ?? 1,
    focusMinutesToday: learner.focusMinutesToday ?? 0,
    semesterQueue:
      learner.semesterQueue && Array.isArray(learner.semesterQueue.items)
        ? {
            ...learner.semesterQueue,
            currentLevel,
            currentSemester,
            completedVideoIds: Array.isArray(
              learner.semesterQueue.completedVideoIds
            )
              ? learner.semesterQueue.completedVideoIds
              : [],
          }
        : buildSemesterQueue(
            semester,
            enabledModules,
            [],
            currentLevel,
            currentSemester
          ),
  };

  return {
    ...hydrated,
    levelProgress: computeLevelProgress(hydrated).percent,
  };
}

export class LearnerRepository {
  constructor(private readonly adapter: StorageAdapter) {}

  async loadState(): Promise<LearnerStoreState> {
    const stored = await this.adapter.get<LearnerStoreState>(LEARNER_STORE_KEY);
    if (!stored || !Array.isArray(stored.learners) || stored.learners.length === 0) {
      return { ...EMPTY_STORE_STATE };
    }

    const personalLearner = hydrateLearnerShape(stored.learners[0]);
    return {
      activeLearnerId: personalLearner.id,
      learners: [personalLearner],
      educatorPin: stored.educatorPin || "1234",
    };
  }

  async saveState(state: LearnerStoreState): Promise<void> {
    await this.adapter.set(LEARNER_STORE_KEY, state);
  }

  async createOrInitPersonalProfile(input: {
    userId?: string;
    name: string;
    avatarUrl?: string;
    supportNote?: string;
    settings?: Partial<AccessibilitySettings>;
    enabledModules?: ModuleId[];
  }): Promise<LearnerStoreState> {
    const profile = createInitialPersonalLearner(input);
    const next: LearnerStoreState = {
      activeLearnerId: profile.id,
      learners: [profile],
      educatorPin: "1234",
    };
    await this.saveState(next);
    return next;
  }

  async updateLearnerSettings(
    learnerId: string,
    patch: Partial<AccessibilitySettings>
  ): Promise<LearnerStoreState> {
    const state = await this.loadState();
    const next: LearnerStoreState = {
      ...state,
      learners: state.learners.map((learner) =>
        learner.id === learnerId
          ? {
              ...learner,
              settings: { ...learner.settings, ...patch },
            }
          : learner
      ),
    };
    await this.saveState(next);
    return next;
  }

  async updateLearnerProfile(
    learnerId: string,
    patch: Partial<
      Pick<
        LearnerProfile,
        "name" | "avatarUrl" | "supportNote" | "academicSemester"
      >
    >
  ): Promise<LearnerStoreState> {
    const state = await this.loadState();
    const next: LearnerStoreState = {
      ...state,
      learners: state.learners.map((learner) => {
        if (learner.id !== learnerId) return learner;
        const trimmedName = patch.name?.trim() || learner.name;
        const parts = trimmedName.split(/\s+/);
        const initials =
          parts.length >= 2
            ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
            : trimmedName.slice(0, 2).toUpperCase();

        return {
          ...learner,
          ...patch,
          name: trimmedName,
          initials,
        };
      }),
    };
    await this.saveState(next);
    return next;
  }

  async updateEnabledModules(
    learnerId: string,
    enabledModules: ModuleId[]
  ): Promise<LearnerStoreState> {
    const state = await this.loadState();
    const safeModules: ModuleId[] =
      enabledModules.length > 0 ? enabledModules : ["communication"];
    const next: LearnerStoreState = {
      ...state,
      learners: state.learners.map((learner) =>
        learner.id === learnerId
          ? hydrateLearnerShape({
              ...learner,
              enabledModules: safeModules,
              semesterQueue: syncQueueWithEnabledModules(
                learner.semesterQueue,
                safeModules
              ),
            })
          : learner
      ),
    };
    await this.saveState(next);
    return next;
  }

  async recordCompletedQuestion(
    learnerId: string,
    questionId: string
  ): Promise<{ state: LearnerStoreState; levelUpEvent: LevelUpEvent | null }> {
    const state = await this.loadState();
    let levelUpEvent: LevelUpEvent | null = null;

    const nextLearners = state.learners.map((learner) => {
      if (learner.id !== learnerId) return learner;
      const scoped = getScopedQuestionKey(
        learner.currentSemester,
        learner.currentLevel,
        questionId
      );
      const updatedCompleted = learner.completedQuestionIds.includes(scoped)
        ? learner.completedQuestionIds
        : [...learner.completedQuestionIds, scoped];

      const withProgress: LearnerProfile = {
        ...learner,
        completedQuestionIds: updatedCompleted,
      };
      const evaluated = evaluateLevelProgression(withProgress);
      if (evaluated.levelUpEvent) {
        levelUpEvent = evaluated.levelUpEvent;
      }
      return evaluated.updatedLearner;
    });

    const next: LearnerStoreState = { ...state, learners: nextLearners };
    await this.saveState(next);
    return { state: next, levelUpEvent };
  }

  async recordCompletedVideo(
    learnerId: string,
    videoId: string
  ): Promise<LearnerStoreState> {
    const state = await this.loadState();
    const next: LearnerStoreState = {
      ...state,
      learners: state.learners.map((learner) => {
        if (learner.id !== learnerId) return learner;
        const prevIds = learner.semesterQueue.completedVideoIds ?? [];
        if (prevIds.includes(videoId)) return learner;
        return {
          ...learner,
          semesterQueue: {
            ...learner.semesterQueue,
            completedVideoIds: [...prevIds, videoId],
            updatedAt: new Date().toISOString(),
          },
        };
      }),
    };
    await this.saveState(next);
    return next;
  }

  async recordGameResult(
    learnerId: string,
    gameId: GameId,
    score: number,
    starsEarned = 1
  ): Promise<LearnerStoreState> {
    const state = await this.loadState();
    const next: LearnerStoreState = {
      ...state,
      learners: state.learners.map((learner) => {
        if (learner.id !== learnerId) return learner;
        const currentStats = learner.gameStats ?? createEmptyGameStats();
        const prevGame = currentStats.games[gameId] ?? {
          bestScore: 0,
          completions: 0,
          stars: 0,
        };
        const updatedGame = {
          bestScore: Math.max(prevGame.bestScore, score),
          completions: prevGame.completions + 1,
          stars: prevGame.stars + starsEarned,
        };
        const updatedGames = {
          ...currentStats.games,
          [gameId]: updatedGame,
        };
        const totalStars = Object.values(updatedGames).reduce(
          (sum, g) => sum + g.stars,
          0
        );
        return {
          ...learner,
          focusMinutesToday: learner.focusMinutesToday + 2,
          gameStats: {
            totalStars,
            games: updatedGames,
          },
        };
      }),
    };
    await this.saveState(next);
    return next;
  }

  async toggleVideoModeration(
    learnerId: string,
    videoId: string,
    action: "pin" | "hide"
  ): Promise<LearnerStoreState> {
    const state = await this.loadState();
    const next: LearnerStoreState = {
      ...state,
      learners: state.learners.map((learner) => {
        if (learner.id !== learnerId) return learner;
        const pinned = new Set(learner.pinnedVideoIds ?? []);
        const hidden = new Set(learner.hiddenVideoIds ?? []);

        if (action === "pin") {
          if (pinned.has(videoId)) pinned.delete(videoId);
          else {
            pinned.add(videoId);
            hidden.delete(videoId);
          }
        } else {
          if (hidden.has(videoId)) hidden.delete(videoId);
          else {
            hidden.add(videoId);
            pinned.delete(videoId);
          }
        }

        return {
          ...learner,
          pinnedVideoIds: Array.from(pinned),
          hiddenVideoIds: Array.from(hidden),
        };
      }),
    };
    await this.saveState(next);
    return next;
  }

  async saveInProgressQueueStep(
    learnerId: string,
    stepIndex: number,
    answers: Record<string, string>
  ): Promise<LearnerStoreState> {
    const state = await this.loadState();
    const next: LearnerStoreState = {
      ...state,
      learners: state.learners.map((learner) =>
        learner.id === learnerId
          ? {
              ...learner,
              semesterQueue: saveQueueProgress(
                learner.semesterQueue,
                stepIndex,
                answers
              ),
            }
          : learner
      ),
    };
    await this.saveState(next);
    return next;
  }

  async recordSession(
    learnerId: string,
    session: SessionRecord,
    completedQuestionIds: string[] = []
  ): Promise<{ state: LearnerStoreState; levelUpEvent: LevelUpEvent | null }> {
    const state = await this.loadState();
    let levelUpEvent: LevelUpEvent | null = null;

    const nextLearners = state.learners.map((learner) => {
      if (learner.id !== learnerId) return learner;

      const scopedIds = completedQuestionIds.map((qId) =>
        getScopedQuestionKey(learner.currentSemester, learner.currentLevel, qId)
      );
      const mergedCompleted = Array.from(
        new Set([...learner.completedQuestionIds, ...scopedIds])
      );
      const updatedQueue = advanceSemesterQueue(
        learner.semesterQueue,
        session.lessonId
      );

      const candidate: LearnerProfile = {
        ...learner,
        completedQuestionIds: mergedCompleted,
        semesterQueue: updatedQueue,
        dailyStreak: Math.max(1, learner.dailyStreak),
        focusMinutesToday: learner.focusMinutesToday + 4,
        sessions: [session, ...learner.sessions],
      };

      const evaluated = evaluateLevelProgression(candidate);
      if (evaluated.levelUpEvent) {
        levelUpEvent = evaluated.levelUpEvent;
      }
      return evaluated.updatedLearner;
    });

    const next: LearnerStoreState = { ...state, learners: nextLearners };
    await this.saveState(next);
    return { state: next, levelUpEvent };
  }

  async resetProfileProgress(learnerId: string): Promise<LearnerStoreState> {
    const state = await this.loadState();
    const next: LearnerStoreState = {
      ...state,
      learners: state.learners.map((learner) =>
        learner.id === learnerId
          ? createInitialPersonalLearner({
              id: learner.id,
              userId: learner.userId,
              name: learner.name,
              avatarUrl: learner.avatarUrl,
              settings: learner.settings,
              enabledModules: learner.enabledModules,
            })
          : learner
      ),
    };
    await this.saveState(next);
    return next;
  }
}

export function computeLearnerStats(learner: LearnerProfile): LearnerStats {
  const totalSessions = learner.sessions.length;
  const completedRoutinesCount = learner.sessions.filter(
    (s) => s.isRoutine
  ).length;
  const completedLessonsCount = learner.sessions.filter(
    (s) => !s.isRoutine
  ).length;

  const scoredTotals = learner.sessions.reduce(
    (acc, session) => {
      acc.firstTry += session.firstTryCount;
      acc.total += session.totalScoredSteps;
      return acc;
    },
    { firstTry: 0, total: 0 }
  );

  const firstTryAccuracyPercent =
    scoredTotals.total > 0
      ? Math.round((scoredTotals.firstTry / scoredTotals.total) * 100)
      : 100;

  const moduleCompletionMap: Record<ModuleId, number> = {
    communication: 0,
    literacy: 0,
    numeracy: 0,
    routines: 0,
  };

  for (const session of learner.sessions) {
    moduleCompletionMap[session.moduleId] =
      (moduleCompletionMap[session.moduleId] ?? 0) + 1;
  }

  const modules: ModuleId[] = [
    "communication",
    "literacy",
    "numeracy",
    "routines",
  ];
  const moduleMasteryPercent: Record<ModuleId, number> = {
    communication: 0,
    literacy: 0,
    numeracy: 0,
    routines: 0,
  };

  const level = learner.currentLevel ?? 1;
  const semester = learner.currentSemester ?? 1;

  for (const modId of modules) {
    const steps = getBankSteps([modId], modId, level, semester);
    const done = steps.filter((s) => {
      const scoped = getScopedQuestionKey(semester, level, s.step.id);
      return (
        learner.completedQuestionIds.includes(scoped) ||
        (semester === 1 && learner.completedQuestionIds.includes(s.step.id))
      );
    }).length;
    moduleMasteryPercent[modId] =
      steps.length > 0 ? Math.round((done / steps.length) * 100) : 0;
  }

  const levelSnapshot = computeLevelProgress(learner);

  return {
    totalSessions,
    completedLessonsCount,
    completedRoutinesCount,
    firstTryAccuracyPercent,
    semesterMasteryPercent: levelSnapshot.percent,
    moduleMasteryPercent,
    moduleCompletionMap,
  };
}
