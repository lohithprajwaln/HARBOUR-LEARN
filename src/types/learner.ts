import type { AccessibilitySettings } from "./accessibility";
import type { ModuleId } from "./curriculum";

export interface SessionRecord {
  id: string;
  lessonId: string;
  moduleId: ModuleId;
  lessonTitle: string;
  completedAt: string;
  stepsCompleted: number;
  firstTryCount: number;
  totalScoredSteps: number;
  isRoutine: boolean;
}

export interface SemesterQueueItem {
  id: string;
  lessonId: string;
  moduleId: ModuleId;
  title: string;
  status: "completed" | "in_progress" | "pending";
}

export interface SemesterQueueState {
  semesterLabel: string;
  currentLevel: number;
  currentSemester: number;
  items: SemesterQueueItem[];
  currentIndex: number;
  inProgressStepIndex: number;
  inProgressAnswers: Record<string, string>;
  completedVideoIds: string[];
  updatedAt: string;
}

export interface LevelUpEvent {
  previousLevel: number;
  previousSemester: number;
  nextLevel: number;
  nextSemester: number;
  isSemesterAdvance: boolean;
}

export type GameId =
  | "emotion-match"
  | "money-basket"
  | "breathing-bubbles"
  | "routine-sequencer";

export interface GameScoreEntry {
  bestScore: number;
  completions: number;
  stars: number;
}

export interface GameStatsState {
  totalStars: number;
  games: Record<GameId, GameScoreEntry>;
}

export type AvatarTone = "sage" | "sky" | "amber" | "lavender";

export interface LearnerProfile {
  id: string;
  userId?: string;
  name: string;
  initials: string;
  ageLevel: string;
  currentLevel: number;
  currentSemester: number;
  levelProgress: number;
  academicSemester: string;
  avatarUrl: string;
  avatarTone: AvatarTone;
  supportNote: string;
  settings: AccessibilitySettings;
  enabledModules: ModuleId[];
  completedQuestionIds: string[];
  pinnedVideoIds: string[];
  hiddenVideoIds: string[];
  semesterQueue: SemesterQueueState;
  gameStats: GameStatsState;
  unlockedMilestones: string[];
  dailyStreak: number;
  focusMinutesToday: number;
  sessions: SessionRecord[];
  createdAt: string;
}

export interface LearnerStoreState {
  activeLearnerId: string;
  learners: LearnerProfile[];
  educatorPin: string;
}

export interface LearnerStats {
  totalSessions: number;
  completedLessonsCount: number;
  completedRoutinesCount: number;
  firstTryAccuracyPercent: number;
  semesterMasteryPercent: number;
  moduleMasteryPercent: Record<ModuleId, number>;
  moduleCompletionMap: Record<ModuleId, number>;
}
