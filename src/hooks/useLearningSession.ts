"use client";

import { useCallback, useMemo, useState } from "react";
import type { ActivityStep, Lesson, SessionRecord } from "@/types";

export interface UseLearningSessionOptions {
  initialStepIndex?: number;
  onQuestionCompleted?: (questionId: string) => void;
  onStepProgress?: (stepIndex: number, answers: Record<string, string>) => void;
}

export interface UseLearningSessionResult {
  stepIndex: number;
  totalSteps: number;
  currentStep: ActivityStep;
  selectedOptionId: string | null;
  triedIncorrectIds: string[];
  currentHint: string | null;
  currentFeedback: string | null;
  stepSolved: boolean;
  checkedItemIds: string[];
  spokenReflection: string;
  isCompleted: boolean;
  lastRecord: SessionRecord | null;
  completedStepIds: string[];
  selectOption: (optionId: string) => { isTarget: boolean; message: string };
  toggleChecklistItem: (itemId: string) => void;
  markBreathingDone: () => void;
  submitSpokenCheckin: (text: string) => void;
  revealHint: () => string;
  nextStep: () => void;
  restartLesson: () => void;
}

export function useLearningSession(
  lesson: Lesson,
  onComplete?: (record: SessionRecord, completedQuestionIds: string[]) => void,
  options: UseLearningSessionOptions = {}
): UseLearningSessionResult {
  const safeInitialIndex = Math.min(
    Math.max(0, options.initialStepIndex ?? 0),
    Math.max(0, lesson.steps.length - 1)
  );

  const [stepIndex, setStepIndex] = useState(safeInitialIndex);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [triedIncorrectIds, setTriedIncorrectIds] = useState<string[]>([]);
  const [currentHint, setCurrentHint] = useState<string | null>(null);
  const [currentFeedback, setCurrentFeedback] = useState<string | null>(null);
  const [stepSolved, setStepSolved] = useState(false);
  const [checkedItemIds, setCheckedItemIds] = useState<string[]>([]);
  const [spokenReflection, setSpokenReflection] = useState("");
  const [firstTryStepIds, setFirstTryStepIds] = useState<string[]>([]);
  const [completedStepIds, setCompletedStepIds] = useState<string[]>([]);
  const [answersMap, setAnswersMap] = useState<Record<string, string>>({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [lastRecord, setLastRecord] = useState<SessionRecord | null>(null);

  const totalSteps = lesson.steps.length;
  const currentStep = useMemo(
    () => lesson.steps[Math.min(stepIndex, totalSteps - 1)],
    [lesson.steps, stepIndex, totalSteps]
  );

  const resetStepState = useCallback(() => {
    setSelectedOptionId(null);
    setTriedIncorrectIds([]);
    setCurrentHint(null);
    setCurrentFeedback(null);
    setStepSolved(false);
    setCheckedItemIds([]);
    setSpokenReflection("");
  }, []);

  const markQuestionCompleted = useCallback(
    (stepId: string, answerValue: string) => {
      setCompletedStepIds((prev) =>
        prev.includes(stepId) ? prev : [...prev, stepId]
      );
      setAnswersMap((prev) => {
        const nextAnswers = { ...prev, [stepId]: answerValue };
        options.onStepProgress?.(stepIndex, nextAnswers);
        return nextAnswers;
      });
      options.onQuestionCompleted?.(stepId);
    },
    [options, stepIndex]
  );

  const selectOption = useCallback(
    (optionId: string) => {
      const option = currentStep.options?.find((o) => o.id === optionId);
      if (!option) {
        return { isTarget: false, message: currentStep.hint };
      }

      if (option.isTarget) {
        setSelectedOptionId(optionId);
        setStepSolved(true);
        setCurrentHint(null);
        setCurrentFeedback(option.feedbackText);
        if (triedIncorrectIds.length === 0) {
          setFirstTryStepIds((prev) =>
            prev.includes(currentStep.id) ? prev : [...prev, currentStep.id]
          );
        }
        markQuestionCompleted(currentStep.id, optionId);
        return { isTarget: true, message: option.feedbackText };
      }

      setSelectedOptionId(optionId);
      setTriedIncorrectIds((prev) =>
        prev.includes(optionId) ? prev : [...prev, optionId]
      );
      const hintMessage = option.supportiveHint || currentStep.hint;
      setCurrentHint(hintMessage);
      setCurrentFeedback(null);
      return { isTarget: false, message: hintMessage };
    },
    [currentStep, markQuestionCompleted, triedIncorrectIds.length]
  );

  const toggleChecklistItem = useCallback(
    (itemId: string) => {
      const items = currentStep.checklistItems ?? [];
      setCheckedItemIds((prev) => {
        const exists = prev.includes(itemId);
        const next = exists
          ? prev.filter((id) => id !== itemId)
          : [...prev, itemId];
        if (items.length > 0 && next.length === items.length) {
          setStepSolved(true);
          setCurrentFeedback(
            "Every step on this list is checked. Nice steady pacing!"
          );
          setFirstTryStepIds((ft) =>
            ft.includes(currentStep.id) ? ft : [...ft, currentStep.id]
          );
          markQuestionCompleted(currentStep.id, "checklist-done");
        } else {
          setStepSolved(false);
          setCurrentFeedback(null);
        }
        return next;
      });
    },
    [currentStep, markQuestionCompleted]
  );

  const markBreathingDone = useCallback(() => {
    setStepSolved(true);
    setCurrentFeedback("Well done taking a calm, steady breath.");
    setFirstTryStepIds((prev) =>
      prev.includes(currentStep.id) ? prev : [...prev, currentStep.id]
    );
    markQuestionCompleted(currentStep.id, "breath-done");
  }, [currentStep.id, markQuestionCompleted]);

  const submitSpokenCheckin = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      setSpokenReflection(trimmed);
      setStepSolved(true);
      setCurrentHint(null);
      setCurrentFeedback(`Thank you for sharing: "${trimmed}".`);
      setFirstTryStepIds((prev) =>
        prev.includes(currentStep.id) ? prev : [...prev, currentStep.id]
      );
      markQuestionCompleted(currentStep.id, trimmed);
    },
    [currentStep.id, markQuestionCompleted]
  );

  const revealHint = useCallback(() => {
    setCurrentHint(currentStep.hint);
    return currentStep.hint;
  }, [currentStep.hint]);

  const nextStep = useCallback(() => {
    if (!stepSolved) return;

    if (stepIndex + 1 < totalSteps) {
      const nextIdx = stepIndex + 1;
      setStepIndex(nextIdx);
      options.onStepProgress?.(nextIdx, answersMap);
      resetStepState();
      return;
    }

    const scoredSteps = lesson.steps.filter(
      (s) =>
        s.type === "choice" ||
        s.type === "phonics" ||
        s.type === "numeracy-compare"
    );
    const scoredFirstTry = scoredSteps.filter((s) =>
      firstTryStepIds.includes(s.id)
    ).length;

    const record: SessionRecord = {
      id: `session-${Date.now()}`,
      lessonId: lesson.id,
      moduleId: lesson.moduleId,
      lessonTitle: lesson.title,
      completedAt: new Date().toISOString(),
      stepsCompleted: totalSteps,
      firstTryCount: scoredSteps.length > 0 ? scoredFirstTry : totalSteps,
      totalScoredSteps: scoredSteps.length > 0 ? scoredSteps.length : totalSteps,
      isRoutine: Boolean(lesson.isRoutine),
    };

    const allCompletedIds = Array.from(
      new Set([...completedStepIds, ...lesson.steps.map((s) => s.id)])
    );

    setIsCompleted(true);
    setLastRecord(record);
    onComplete?.(record, allCompletedIds);
  }, [
    answersMap,
    completedStepIds,
    firstTryStepIds,
    lesson,
    onComplete,
    options,
    resetStepState,
    stepIndex,
    stepSolved,
    totalSteps,
  ]);

  const restartLesson = useCallback(() => {
    setStepIndex(0);
    setFirstTryStepIds([]);
    setCompletedStepIds([]);
    setAnswersMap({});
    setIsCompleted(false);
    setLastRecord(null);
    resetStepState();
  }, [resetStepState]);

  return {
    stepIndex,
    totalSteps,
    currentStep,
    selectedOptionId,
    triedIncorrectIds,
    currentHint,
    currentFeedback,
    stepSolved,
    checkedItemIds,
    spokenReflection,
    isCompleted,
    lastRecord,
    completedStepIds,
    selectOption,
    toggleChecklistItem,
    markBreathingDone,
    submitSpokenCheckin,
    revealHint,
    nextStep,
    restartLesson,
  };
}
