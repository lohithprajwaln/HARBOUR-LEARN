import type { ActivityStep, LearnerProfile, Lesson, ModuleId } from "@/types";
import {
  getLessonsForLevelAndSemester,
  isQuestionCompletedForLevel,
} from "./progressionEngine";

export interface DailySessionPlan {
  lesson: Lesson;
  unseenRemaining: number;
  totalBankQuestions: number;
  isReviewCycle: boolean;
}

export function getBankSteps(
  enabledModules: ModuleId[],
  focusModuleId?: ModuleId,
  level = 1,
  semester = 1
): { step: ActivityStep; moduleId: ModuleId; lessonTitle: string }[] {
  const lessons = getLessonsForLevelAndSemester(level, semester, enabledModules);
  const filteredLessons = focusModuleId
    ? lessons.filter((l) => l.moduleId === focusModuleId)
    : lessons;

  const collected: {
    step: ActivityStep;
    moduleId: ModuleId;
    lessonTitle: string;
  }[] = [];

  for (const lesson of filteredLessons) {
    for (const step of lesson.steps) {
      collected.push({
        step,
        moduleId: lesson.moduleId,
        lessonTitle: lesson.title,
      });
    }
  }

  return collected;
}

/**
 * Selects up to `maxQuestions` unseen questions scoped by
 * `(userId, currentSemester, currentLevel, enabledModules)` so leveling up
 * unlocks brand-new level-appropriate questions while keeping prior completions.
 */
export function buildDailyUnseenLesson(
  learner: LearnerProfile,
  maxQuestions = 4,
  focusModuleId?: ModuleId
): DailySessionPlan {
  const level = learner.currentLevel ?? 1;
  const semester = learner.currentSemester ?? 1;

  const allBank = getBankSteps(
    learner.enabledModules,
    focusModuleId,
    level,
    semester
  );

  const unseen = allBank.filter(
    (entry) =>
      !isQuestionCompletedForLevel(
        learner.completedQuestionIds,
        semester,
        level,
        entry.step.id
      )
  );

  const isReviewCycle = unseen.length === 0;
  const sourcePool = isReviewCycle ? allBank : unseen;

  const selected: ActivityStep[] = [];
  if (!focusModuleId && learner.enabledModules.length > 1) {
    const byModule = new Map<ModuleId, ActivityStep[]>();
    for (const entry of sourcePool) {
      const list = byModule.get(entry.moduleId) ?? [];
      list.push(entry.step);
      byModule.set(entry.moduleId, list);
    }

    let round = 0;
    while (selected.length < maxQuestions && round < 10) {
      let addedThisRound = false;
      for (const modId of learner.enabledModules) {
        const list = byModule.get(modId);
        if (list && list[round]) {
          selected.push(list[round]);
          addedThisRound = true;
          if (selected.length >= maxQuestions) break;
        }
      }
      if (!addedThisRound) break;
      round += 1;
    }
  } else {
    for (const entry of sourcePool.slice(0, maxQuestions)) {
      selected.push(entry.step);
    }
  }

  const primaryModule: ModuleId =
    focusModuleId ?? learner.enabledModules[0] ?? "communication";

  const lesson: Lesson = {
    id: `daily-s${semester}-l${level}-${primaryModule}-${learner.completedQuestionIds.length}`,
    moduleId: primaryModule,
    levelNumber: level,
    title: isReviewCycle
      ? `Level ${level} Mastery Review`
      : `Level ${level} Daily Practice`,
    subtitle: isReviewCycle
      ? `Revisit Level ${level} concepts from Semester ${semester}`
      : `${selected.length} unseen Level ${level} activities for ${learner.name}`,
    estimatedMinutes: Math.max(2, selected.length),
    steps: selected,
  };

  return {
    lesson,
    unseenRemaining: unseen.length,
    totalBankQuestions: allBank.length,
    isReviewCycle,
  };
}
