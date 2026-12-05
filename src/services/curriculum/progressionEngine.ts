import { LEARNING_MODULES } from "@/data/modules";
import type {
  LearnerProfile,
  Lesson,
  LevelUpEvent,
  ModuleId,
} from "@/types";
import { buildSemesterQueue } from "./queueEngine";

export const MAX_LEVEL_PER_SEMESTER = 3;

export function getLevelTitle(level: number): string {
  if (level <= 1) return "Foundations";
  if (level === 2) return "Growing Independence";
  return "Everyday Mastery";
}

export function getScopedQuestionKey(
  semester: number,
  level: number,
  questionId: string
): string {
  return `s${semester}-l${level}-${questionId}`;
}

export function isQuestionCompletedForLevel(
  completedIds: string[],
  semester: number,
  level: number,
  questionId: string
): boolean {
  const scoped = getScopedQuestionKey(semester, level, questionId);
  return (
    completedIds.includes(scoped) ||
    (semester === 1 && completedIds.includes(questionId))
  );
}

/**
 * Returns lessons unlocked for the learner's active Level & Semester.
 */
export function getLessonsForLevelAndSemester(
  level: number,
  semester: number,
  enabledModules: ModuleId[]
): Lesson[] {
  const clampedLevel = Math.min(MAX_LEVEL_PER_SEMESTER, Math.max(1, level));
  const activeModules = LEARNING_MODULES.filter((mod) =>
    enabledModules.includes(mod.id)
  );

  const lessons: Lesson[] = [];
  for (const mod of activeModules) {
    for (const lesson of mod.lessons) {
      if (lesson.levelNumber !== clampedLevel) continue;
      if (semester <= 1) {
        lessons.push(lesson);
      } else {
        lessons.push({
          ...lesson,
          id: `sem${semester}-${lesson.id}`,
          title: `${lesson.title} (Sem ${semester})`,
          steps: lesson.steps.map((step) => ({
            ...step,
            id: `sem${semester}-${step.id}`,
          })),
        });
      }
    }
  }
  return lessons;
}

export interface LevelProgressSnapshot {
  completedQuestions: number;
  totalQuestions: number;
  completedTopics: number;
  totalTopics: number;
  percent: number;
  isLevelComplete: boolean;
}

export function computeLevelProgress(
  learner: LearnerProfile
): LevelProgressSnapshot {
  const levelLessons = getLessonsForLevelAndSemester(
    learner.currentLevel,
    learner.currentSemester,
    learner.enabledModules
  );

  let totalQuestions = 0;
  let completedQuestions = 0;
  let completedTopics = 0;

  for (const lesson of levelLessons) {
    let lessonDoneCount = 0;
    for (const step of lesson.steps) {
      totalQuestions += 1;
      if (
        isQuestionCompletedForLevel(
          learner.completedQuestionIds,
          learner.currentSemester,
          learner.currentLevel,
          step.id
        )
      ) {
        completedQuestions += 1;
        lessonDoneCount += 1;
      }
    }
    if (lesson.steps.length > 0 && lessonDoneCount === lesson.steps.length) {
      completedTopics += 1;
    }
  }

  const percent =
    totalQuestions > 0
      ? Math.round((completedQuestions / totalQuestions) * 100)
      : 0;

  return {
    completedQuestions,
    totalQuestions,
    completedTopics,
    totalTopics: levelLessons.length,
    percent,
    isLevelComplete: totalQuestions > 0 && completedQuestions >= totalQuestions,
  };
}

export function evaluateLevelProgression(learner: LearnerProfile): {
  updatedLearner: LearnerProfile;
  levelUpEvent: LevelUpEvent | null;
} {
  const snapshot = computeLevelProgress(learner);
  if (!snapshot.isLevelComplete) {
    return {
      updatedLearner: {
        ...learner,
        levelProgress: snapshot.percent,
      },
      levelUpEvent: null,
    };
  }

  const prevLevel = learner.currentLevel;
  const prevSemester = learner.currentSemester;
  const isSemesterAdvance = prevLevel >= MAX_LEVEL_PER_SEMESTER;
  const nextLevel = isSemesterAdvance ? 1 : prevLevel + 1;
  const nextSemester = isSemesterAdvance ? prevSemester + 1 : prevSemester;
  const nextSemesterLabel = `2026 — Semester ${nextSemester}`;

  const nextQueue = buildSemesterQueue(
    nextSemesterLabel,
    learner.enabledModules,
    [],
    nextLevel,
    nextSemester
  );

  const nextMilestone = isSemesterAdvance
    ? `milestone-semester-${nextSemester}`
    : `milestone-level-${nextLevel}`;
  const updatedMilestones = learner.unlockedMilestones.includes(nextMilestone)
    ? learner.unlockedMilestones
    : [...learner.unlockedMilestones, nextMilestone];

  return {
    updatedLearner: {
      ...learner,
      currentLevel: nextLevel,
      currentSemester: nextSemester,
      academicSemester: nextSemesterLabel,
      ageLevel: `Level ${nextLevel} • ${getLevelTitle(nextLevel)}`,
      levelProgress: 0,
      semesterQueue: nextQueue,
      unlockedMilestones: updatedMilestones,
    },
    levelUpEvent: {
      previousLevel: prevLevel,
      previousSemester: prevSemester,
      nextLevel,
      nextSemester,
      isSemesterAdvance,
    },
  };
}
