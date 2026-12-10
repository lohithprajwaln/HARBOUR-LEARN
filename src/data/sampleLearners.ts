import {
  DEFAULT_ACCESSIBILITY_SETTINGS,
  type AccessibilitySettings,
  type GameStatsState,
  type LearnerProfile,
  type LearnerStoreState,
  type ModuleId,
} from "@/types";
import { buildSemesterQueue } from "@/services/curriculum/queueEngine";
import { getLevelTitle } from "@/services/curriculum/progressionEngine";
import { MEDIA_PHOTOS } from "./media";

export function createEmptyGameStats(): GameStatsState {
  return {
    totalStars: 0,
    games: {
      "emotion-match": { bestScore: 0, completions: 0, stars: 0 },
      "money-basket": { bestScore: 0, completions: 0, stars: 0 },
      "breathing-bubbles": { bestScore: 0, completions: 0, stars: 0 },
      "routine-sequencer": { bestScore: 0, completions: 0, stars: 0 },
    },
  };
}

export function createInitialPersonalLearner(input: {
  id?: string;
  userId?: string;
  name: string;
  avatarUrl?: string;
  supportNote?: string;
  settings?: Partial<AccessibilitySettings>;
  enabledModules?: ModuleId[];
}): LearnerProfile {
  const trimmed = input.name.trim() || "Learner";
  const parts = trimmed.split(/\s+/);
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : trimmed.slice(0, 2).toUpperCase();

  const currentLevel = 1;
  const currentSemester = 1;
  const academicSemester = "2026 — Semester 1";
  const enabledModules: ModuleId[] = input.enabledModules ?? [
    "communication",
    "literacy",
    "numeracy",
    "routines",
  ];

  return {
    id: input.id || input.userId || `learner-${Date.now()}`,
    userId: input.userId,
    name: trimmed,
    initials,
    ageLevel: `Level ${currentLevel} • ${getLevelTitle(currentLevel)}`,
    currentLevel,
    currentSemester,
    levelProgress: 0,
    academicSemester,
    avatarUrl: input.avatarUrl || MEDIA_PHOTOS.learnerMaya,
    avatarTone: "sage",
    supportNote:
      input.supportNote?.trim() ||
      "Personal calm learning profile starting at Level 1.",
    settings: {
      ...DEFAULT_ACCESSIBILITY_SETTINGS,
      ...(input.settings ?? {}),
    },
    enabledModules,
    completedQuestionIds: [],
    pinnedVideoIds: [],
    hiddenVideoIds: [],
    semesterQueue: buildSemesterQueue(
      academicSemester,
      enabledModules,
      [],
      currentLevel,
      currentSemester
    ),
    gameStats: createEmptyGameStats(),
    unlockedMilestones: [],
    dailyStreak: 1,
    focusMinutesToday: 0,
    sessions: [],
    createdAt: new Date().toISOString(),
  };
}

export const EMPTY_STORE_STATE: LearnerStoreState = {
  activeLearnerId: "",
  learners: [],
  educatorPin: "1234",
};
