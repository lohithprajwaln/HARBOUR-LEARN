import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import manifest from "@/app/manifest";
import { GamesHub } from "@/components/games/GamesHub";
import { createInitialPersonalLearner } from "@/data/sampleLearners";
import { InMemoryStorageAdapter, LearnerRepository } from "@/services/storage";

describe("GamesHub & 60fps Calm Games", () => {
  it("renders all 4 calm life-skills games and plays Money Basket", () => {
    const learner = createInitialPersonalLearner({ name: "Alex" });
    const onSpeak = vi.fn();
    const onRecordGameResult = vi.fn();

    render(
      <GamesHub
        learner={learner}
        onSpeak={onSpeak}
        onRecordGameResult={onRecordGameResult}
      />
    );

    expect(screen.getByText("Emotion Match")).toBeInTheDocument();
    expect(screen.getByText("Money Basket")).toBeInTheDocument();
    expect(screen.getByText("Calm Bubbles")).toBeInTheDocument();
    expect(screen.getByText("Routine Order")).toBeInTheDocument();

    // Open Money Basket game and solve round 1 ($4 = $2 + $2)
    const playButtons = screen.getAllByRole("button", { name: /Play Game/i });
    fireEvent.click(playButtons[1]);

    expect(screen.getByText(/Goal: \$4/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /\+\$2/i }));
    fireEvent.click(screen.getByRole("button", { name: /\+\$2/i }));

    expect(
      screen.getByRole("button", { name: /Next Basket/i })
    ).toBeInTheDocument();
  });

  it("persists game stars and best scores in LearnerRepository", async () => {
    const repo = new LearnerRepository(new InMemoryStorageAdapter());
    const created = await repo.createOrInitPersonalProfile({ name: "Alex" });
    const learnerId = created.learners[0].id;

    const updated = await repo.recordGameResult(
      learnerId,
      "emotion-match",
      100,
      2
    );

    expect(updated.learners[0].gameStats.totalStars).toBe(2);
    expect(updated.learners[0].gameStats.games["emotion-match"].bestScore).toBe(
      100
    );
  });
});

describe("PWA Manifest configuration", () => {
  it("exposes standalone portrait manifest with 192x192 and 512x512 maskable icons", () => {
    const data = manifest();
    expect(data.name).toBe("HarborLearn");
    expect(data.display).toBe("standalone");
    expect(data.theme_color).toBe("#0E3B2E");
    expect(data.background_color).toBe("#F4F7F5");
    expect(data.icons?.some((i) => i.sizes === "192x192")).toBe(true);
    expect(data.icons?.some((i) => i.sizes === "512x512")).toBe(true);
  });
});
