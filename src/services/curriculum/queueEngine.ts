import { LEARNING_MODULES, getLessonById } from "@/data/modules";
import type {
  ModuleId,
  SemesterQueueItem,
  SemesterQueueState,
} from "@/types";

export function buildSemesterQueue(
  semesterLabel: string,
  enabledModules: ModuleId[],
  completedLessonIds: string[] = [],
  currentLevel = 1,
  currentSemester = 1
): SemesterQueueState {
  const activeModules = LEARNING_MODULES.filter((m) =>
    enabledModules.includes(m.id)
  );

  const items: SemesterQueueItem[] = [];

  for (const mod of activeModules) {
    const levelLessons = mod.lessons.filter(
      (lesson) => lesson.levelNumber === currentLevel
    );
    for (const lesson of levelLessons) {
      const scopedLessonId =
        currentSemester > 1 ? `sem${currentSemester}-${lesson.id}` : lesson.id;
      const done =
        completedLessonIds.includes(scopedLessonId) ||
        completedLessonIds.includes(lesson.id);
      items.push({
        id: `q-${scopedLessonId}`,
        lessonId: scopedLessonId,
        moduleId: mod.id,
        title:
          currentSemester > 1
            ? `${lesson.title} (Sem ${currentSemester})`
            : lesson.title,
        status: done ? "completed" : "pending",
      });
    }
  }

  let firstPendingIdx = items.findIndex((item) => item.status !== "completed");
  if (firstPendingIdx === -1) {
    firstPendingIdx = Math.max(0, items.length - 1);
  } else if (items[firstPendingIdx]) {
    items[firstPendingIdx] = {
      ...items[firstPendingIdx],
      status: "in_progress",
    };
  }

  return {
    semesterLabel,
    currentLevel,
    currentSemester,
    items,
    currentIndex: firstPendingIdx,
    inProgressStepIndex: 0,
    inProgressAnswers: {},
    completedVideoIds: [],
    updatedAt: new Date().toISOString(),
  };
}

export function syncQueueWithEnabledModules(
  existing: SemesterQueueState,
  enabledModules: ModuleId[]
): SemesterQueueState {
  const completedIds = existing.items
    .filter((i) => i.status === "completed")
    .map((i) => i.lessonId);
  return buildSemesterQueue(
    existing.semesterLabel,
    enabledModules,
    completedIds,
    existing.currentLevel ?? 1,
    existing.currentSemester ?? 1
  );
}

export function advanceSemesterQueue(
  queue: SemesterQueueState,
  completedLessonId: string
): SemesterQueueState {
  const updatedItems: SemesterQueueItem[] = queue.items.map((item) =>
    item.lessonId === completedLessonId
      ? { ...item, status: "completed" }
      : item
  );

  let nextIdx = updatedItems.findIndex((item) => item.status !== "completed");
  if (nextIdx === -1) {
    nextIdx = Math.max(0, updatedItems.length - 1);
  } else {
    updatedItems[nextIdx] = {
      ...updatedItems[nextIdx],
      status: "in_progress",
    };
  }

  return {
    ...queue,
    items: updatedItems,
    currentIndex: nextIdx,
    inProgressStepIndex: 0,
    inProgressAnswers: {},
    updatedAt: new Date().toISOString(),
  };
}

export function saveQueueProgress(
  queue: SemesterQueueState,
  stepIndex: number,
  answers: Record<string, string>
): SemesterQueueState {
  return {
    ...queue,
    inProgressStepIndex: stepIndex,
    inProgressAnswers: answers,
    updatedAt: new Date().toISOString(),
  };
}

export function getCurrentQueueItem(
  queue: SemesterQueueState
): SemesterQueueItem | null {
  if (!queue.items.length) return null;
  return queue.items[queue.currentIndex] ?? queue.items[0] ?? null;
}

export function getQueuePendingStepsCount(queue: SemesterQueueState): number {
  const current = getCurrentQueueItem(queue);
  if (!current || current.status === "completed") return 0;
  const baseLessonId = current.lessonId.replace(/^sem\d+-/, "");
  const lesson = getLessonById(baseLessonId);
  if (!lesson) return 0;
  return Math.max(0, lesson.steps.length - queue.inProgressStepIndex);
}
