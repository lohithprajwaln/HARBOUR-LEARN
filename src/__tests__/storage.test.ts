import { describe, expect, it } from "vitest";
import {
  InMemoryStorageAdapter,
  LearnerRepository,
  computeLearnerStats,
} from "@/services/storage";

describe("LearnerRepository per-user isolation & Level 1 defaults", () => {
  it("starts empty with zero public demo profiles until a user signs in or creates their profile", async () => {
    const repo = new LearnerRepository(new InMemoryStorageAdapter());
    const initial = await repo.loadState();

    expect(initial.learners).toHaveLength(0);
    expect(initial.activeLearnerId).toBe("");
  });

  it("initializes a new personal profile strictly at Level 1 • 2026 — Semester 1", async () => {
    const repo = new LearnerRepository(new InMemoryStorageAdapter());
    const created = await repo.createOrInitPersonalProfile({
      userId: "user-abc",
      name: "Alex Rivera",
    });

    expect(created.learners).toHaveLength(1);
    const learner = created.learners[0];
    expect(learner.userId).toBe("user-abc");
    expect(learner.currentLevel).toBe(1);
    expect(learner.currentSemester).toBe(1);
    expect(learner.academicSemester).toBe("2026 — Semester 1");
    expect(learner.levelProgress).toBe(0);
  });

  it("updates accessibility settings and records sessions cleanly", async () => {
    const repo = new LearnerRepository(new InMemoryStorageAdapter());
    const created = await repo.createOrInitPersonalProfile({
      userId: "user-abc",
      name: "Alex Rivera",
    });
    const learnerId = created.learners[0].id;

    const updated = await repo.updateLearnerSettings(learnerId, {
      theme: "high-contrast",
      fontScale: "extra-large",
      speechRate: 0.75,
    });

    expect(updated.learners[0].settings.theme).toBe("high-contrast");
    expect(updated.learners[0].settings.fontScale).toBe("extra-large");

    const { state: afterSession } = await repo.recordSession(learnerId, {
      id: "sess-1",
      lessonId: "comm-feelings-1",
      moduleId: "communication",
      lessonTitle: "Understanding Feelings",
      completedAt: "2026-12-05T10:00:00.000Z",
      stepsCompleted: 4,
      firstTryCount: 4,
      totalScoredSteps: 4,
      isRoutine: false,
    });

    const stats = computeLearnerStats(afterSession.learners[0]);
    expect(stats.totalSessions).toBe(1);
    expect(stats.firstTryAccuracyPercent).toBe(100);
  });

  it("guards against disabling all modules", async () => {
    const repo = new LearnerRepository(new InMemoryStorageAdapter());
    const created = await repo.createOrInitPersonalProfile({
      name: "Alex Rivera",
    });
    const updated = await repo.updateEnabledModules(created.learners[0].id, []);
    expect(updated.learners[0].enabledModules).toEqual(["communication"]);
  });
});
