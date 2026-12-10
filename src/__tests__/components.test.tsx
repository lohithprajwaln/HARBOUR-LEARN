import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EducatorGateModal } from "@/components/educator/EducatorGateModal";
import { ActivityWorkspace } from "@/components/learning/ActivityWorkspace";
import { LITERACY_MODULE } from "@/data/modules/literacy";
import { createInitialPersonalLearner } from "@/data/sampleLearners";
import type { UseTextToSpeechResult } from "@/hooks";

function createMockTts(): UseTextToSpeechResult {
  return {
    isSupported: true,
    isSpeaking: false,
    activeSpokenId: null,
    statusNote: null,
    availableVoicesCount: 2,
    speak: vi.fn(),
    stop: vi.fn(),
  };
}

describe("ActivityWorkspace", () => {
  it("supports gentle clue on non-target choice and completes step on target choice", () => {
    const lesson = LITERACY_MODULE.lessons[0];
    const tts = createMockTts();
    const learner = createInitialPersonalLearner({ name: "Alex" });

    render(
      <ActivityWorkspace
        lesson={lesson}
        learner={learner}
        tts={tts}
        helpSignal={0}
        onCompleteSession={vi.fn()}
        onReturnHome={vi.fn()}
      />
    );

    expect(screen.getByText(/Step 1 of 3/i)).toBeInTheDocument();

    const nextButton = screen.getByRole("button", { name: /Next Step/i });
    expect(nextButton).toBeDisabled();

    fireEvent.click(screen.getByText("Sun").closest("button")!);
    expect(screen.getByText("Helpful Clue")).toBeInTheDocument();
    expect(nextButton).toBeDisabled();

    fireEvent.click(screen.getByText("Book").closest("button")!);
    expect(screen.getByText(/Nice work/i)).toBeInTheDocument();
    expect(nextButton).toBeEnabled();
  });

  it("supports keyboard number shortcut to select an option", () => {
    const lesson = LITERACY_MODULE.lessons[0];
    const tts = createMockTts();
    const learner = createInitialPersonalLearner({ name: "Alex" });

    render(
      <ActivityWorkspace
        lesson={lesson}
        learner={learner}
        tts={tts}
        helpSignal={0}
        onCompleteSession={vi.fn()}
        onReturnHome={vi.fn()}
      />
    );

    fireEvent.keyDown(window, { key: "1" });
    expect(screen.getByText(/Nice work/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Next Step/i })).toBeEnabled();
  });
});

describe("EducatorGateModal", () => {
  it("validates educator PIN and unlocks on 1234", () => {
    const onUnlock = vi.fn();
    const onCancel = vi.fn();

    render(
      <EducatorGateModal
        expectedPin="1234"
        onUnlock={onUnlock}
        onCancel={onCancel}
      />
    );

    const input = screen.getByLabelText(/Enter Educator PIN/i);
    fireEvent.change(input, { target: { value: "9999" } });
    fireEvent.click(screen.getByRole("button", { name: /Unlock/i }));

    expect(onUnlock).not.toHaveBeenCalled();
    expect(screen.getByText(/PIN did not match/i)).toBeInTheDocument();

    fireEvent.change(input, { target: { value: "1234" } });
    fireEvent.click(screen.getByRole("button", { name: /Unlock/i }));

    expect(onUnlock).toHaveBeenCalledTimes(1);
  });
});
