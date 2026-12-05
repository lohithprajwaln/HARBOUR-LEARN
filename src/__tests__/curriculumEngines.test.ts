import { describe, expect, it } from "vitest";
import { createInitialPersonalLearner } from "@/data/sampleLearners";
import { getRotatedQueryForDate } from "@/data/topicVideoQueries";
import {
  buildDailyUnseenLesson,
  getBankSteps,
} from "@/services/curriculum/dailyEngine";
import {
  computeLevelProgress,
  evaluateLevelProgression,
  getLessonsForLevelAndSemester,
  getScopedQuestionKey,
} from "@/services/curriculum/progressionEngine";
import {
  advanceSemesterQueue,
  buildSemesterQueue,
  getCurrentQueueItem,
  saveQueueProgress,
} from "@/services/curriculum/queueEngine";

describe("Daily Non-Repeating Question Engine (Scoped by Level & Semester)", () => {
  it("never repeats questions already completed in the active level", () => {
    const learner = createInitialPersonalLearner({ name: "Alex" });
    const scopedDone = getScopedQuestionKey(1, 1, "comm-f-1");
    learner.completedQuestionIds = [scopedDone];

    const plan = buildDailyUnseenLesson(learner, 4);
    const returnedIds = plan.lesson.steps.map((s) => s.id);

    expect(returnedIds.length).toBe(4);
    expect(returnedIds).not.toContain("comm-f-1");
    expect(plan.isReviewCycle).toBe(false);
  });

  it("switches to review cycle when all questions in the active level are done", () => {
    const learner = createInitialPersonalLearner({ name: "Alex" });
    const level1Steps = getBankSteps(learner.enabledModules, undefined, 1, 1);
    learner.completedQuestionIds = level1Steps.map((entry) =>
      getScopedQuestionKey(1, 1, entry.step.id)
    );

    const plan = buildDailyUnseenLesson(learner, 4);
    expect(plan.unseenRemaining).toBe(0);
    expect(plan.isReviewCycle).toBe(true);
    expect(plan.lesson.steps.length).toBeGreaterThan(0);
  });
});

describe("Sequential Level 1 -> Level 2 -> Semester 2 Progression Engine", () => {
  it("unlocks Level 2 only after 100% of Level 1 questions are completed and updates YouTube queries", () => {
    const learner = createInitialPersonalLearner({
      name: "Alex",
      enabledModules: ["communication"],
    });

    const level1Lessons = getLessonsForLevelAndSemester(1, 1, [
      "communication",
    ]);
    expect(level1Lessons.every((l) => l.levelNumber === 1)).toBe(true);

    // Partial progress -> stays at Level 1
    learner.completedQuestionIds = [
      getScopedQuestionKey(1, 1, level1Lessons[0].steps[0].id),
    ];
    const partialEval = evaluateLevelProgression(learner);
    expect(partialEval.levelUpEvent).toBeNull();
    expect(partialEval.updatedLearner.currentLevel).toBe(1);
    expect(computeLevelProgress(partialEval.updatedLearner).percent).toBeLessThan(
      100
    );

    // Complete 100% of Level 1 -> automatically unlocks Level 2
    learner.completedQuestionIds = level1Lessons[0].steps.map((s) =>
      getScopedQuestionKey(1, 1, s.id)
    );
    const fullEval = evaluateLevelProgression(learner);
    expect(fullEval.levelUpEvent).not.toBeNull();
    expect(fullEval.levelUpEvent?.previousLevel).toBe(1);
    expect(fullEval.levelUpEvent?.nextLevel).toBe(2);
    expect(fullEval.updatedLearner.currentLevel).toBe(2);
    expect(fullEval.updatedLearner.currentSemester).toBe(1);

    const level2Lessons = getLessonsForLevelAndSemester(
      fullEval.updatedLearner.currentLevel,
      fullEval.updatedLearner.currentSemester,
      ["communication"]
    );
    expect(level2Lessons[0].id).toBe("comm-requests-1");

    const qLevel1 = getRotatedQueryForDate("comm-feelings-1", "2026-12-06", "Feelings", 1, 1);
    const qLevel2 = getRotatedQueryForDate("comm-requests-1", "2026-12-06", "Requests", 2, 1);
    expect(qLevel1).toContain("level 1");
    expect(qLevel2).toContain("level 2");
  });

  it("advances Semester 1 -> Semester 2 after completing Level 3", () => {
    const learner = createInitialPersonalLearner({
      name: "Alex",
      enabledModules: ["communication"],
    });
    learner.currentLevel = 3;
    learner.currentSemester = 1;

    const level3Lessons = getLessonsForLevelAndSemester(3, 1, [
      "communication",
    ]);
    learner.completedQuestionIds = level3Lessons[0].steps.map((s) =>
      getScopedQuestionKey(1, 3, s.id)
    );

    const evaluated = evaluateLevelProgression(learner);
    expect(evaluated.levelUpEvent?.isSemesterAdvance).toBe(true);
    expect(evaluated.updatedLearner.currentSemester).toBe(2);
    expect(evaluated.updatedLearner.currentLevel).toBe(1);
    expect(evaluated.updatedLearner.academicSemester).toBe("2026 — Semester 2");
  });
});

describe("Sequential Semester Queue Engine", () => {
  it("persists mid-lesson step progress and advances to next pending topic", () => {
    const queue = buildSemesterQueue(
      "2026 — Semester 1",
      ["communication", "literacy"],
      [],
      1,
      1
    );

    const first = getCurrentQueueItem(queue);
    expect(first).not.toBeNull();
    expect(first?.status).toBe("in_progress");

    const withMidProgress = saveQueueProgress(queue, 2, {
      step1: "opt-calm",
    });
    expect(withMidProgress.inProgressStepIndex).toBe(2);

    const advanced = advanceSemesterQueue(withMidProgress, first!.lessonId);
    const completedItem = advanced.items.find(
      (i) => i.lessonId === first!.lessonId
    );
    expect(completedItem?.status).toBe("completed");
  });
});
