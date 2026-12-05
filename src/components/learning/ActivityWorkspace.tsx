"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  Video,
  Volume2,
} from "lucide-react";
import { ActivityVisual } from "@/components/illustrations/ActivityVisual";
import { VoiceControlsBar } from "@/components/voice/VoiceControlsBar";
import {
  matchSpokenOption,
  parseVoiceCommand,
  useLearningSession,
  useSpeechToText,
  type UseTextToSpeechResult,
} from "@/hooks";
import type { LearnerProfile, Lesson, SessionRecord } from "@/types";
import { BreathingGuide } from "./BreathingGuide";
import { CelebrationOverlay } from "./CelebrationOverlay";
import { StepProgressDots } from "./StepProgressDots";

interface ActivityWorkspaceProps {
  lesson: Lesson;
  learner: LearnerProfile;
  tts: UseTextToSpeechResult;
  helpSignal: number;
  initialStepIndex?: number;
  onQuestionCompleted?: (questionId: string) => void;
  onStepProgress?: (stepIndex: number, answers: Record<string, string>) => void;
  onOpenStudyVideo?: () => void;
  onCompleteSession: (
    record: SessionRecord,
    completedQuestionIds: string[]
  ) => void;
  onReturnHome: () => void;
}

export function ActivityWorkspace({
  lesson,
  learner,
  tts,
  helpSignal,
  initialStepIndex = 0,
  onQuestionCompleted,
  onStepProgress,
  onOpenStudyVideo,
  onCompleteSession,
  onReturnHome,
}: ActivityWorkspaceProps) {
  const { settings } = learner;
  const [typedReflection, setTypedReflection] = useState("");

  const session = useLearningSession(lesson, onCompleteSession, {
    initialStepIndex,
    onQuestionCompleted,
    onStepProgress,
  });

  const {
    stepIndex,
    totalSteps,
    currentStep,
    selectedOptionId,
    triedIncorrectIds,
    currentHint,
    currentFeedback,
    stepSolved,
    checkedItemIds,
    isCompleted,
    lastRecord,
    selectOption,
    toggleChecklistItem,
    markBreathingDone,
    submitSpokenCheckin,
    revealHint,
    nextStep,
    restartLesson,
  } = session;

  const speakWithPrefs = useCallback(
    (text: string, id?: string) => {
      tts.speak(text, {
        id,
        rate: settings.speechRate,
        pitch: settings.speechPitch,
      });
    },
    [settings.speechPitch, settings.speechRate, tts]
  );

  const handleChooseOption = useCallback(
    (optionId: string) => {
      const result = selectOption(optionId);
      speakWithPrefs(result.message, `feedback-${currentStep.id}`);
    },
    [currentStep.id, selectOption, speakWithPrefs]
  );

  const handleHelpAndRepeat = useCallback(() => {
    const hint = revealHint();
    speakWithPrefs(
      `${currentStep.spokenPrompt}. Hint: ${hint}`,
      "step-prompt"
    );
  }, [currentStep.spokenPrompt, revealHint, speakWithPrefs]);

  const handleVoiceTranscript = useCallback(
    (transcript: string) => {
      const command = parseVoiceCommand(transcript);
      if (command === "watch-video" && onOpenStudyVideo) {
        tts.stop();
        onOpenStudyVideo();
        return;
      }
      if (command === "repeat" || command === "read") {
        speakWithPrefs(currentStep.spokenPrompt, "step-prompt");
        return;
      }
      if (command === "help") {
        handleHelpAndRepeat();
        return;
      }
      if (command === "home") {
        tts.stop();
        onReturnHome();
        return;
      }
      if (command === "stop") {
        tts.stop();
        return;
      }
      if (command === "next") {
        if (stepSolved) {
          nextStep();
        } else {
          speakWithPrefs(
            "Please complete this step first, then say next.",
            "step-prompt"
          );
        }
        return;
      }

      if (currentStep.options && currentStep.options.length > 0) {
        const matched = matchSpokenOption(transcript, currentStep.options);
        if (matched) {
          handleChooseOption(matched.id);
          return;
        }
      }

      if (currentStep.type === "spoken-checkin") {
        submitSpokenCheckin(transcript);
        speakWithPrefs(`Thank you for sharing: ${transcript}`);
        return;
      }

      revealHint();
      speakWithPrefs(
        `I heard ${transcript}. You can tap a choice or say one, two, or three.`
      );
    },
    [
      currentStep.options,
      currentStep.spokenPrompt,
      currentStep.type,
      handleChooseOption,
      handleHelpAndRepeat,
      nextStep,
      onOpenStudyVideo,
      onReturnHome,
      revealHint,
      speakWithPrefs,
      stepSolved,
      submitSpokenCheckin,
      tts,
    ]
  );

  const stt = useSpeechToText({
    enabled: settings.voiceCommandsEnabled,
    onFinalTranscript: handleVoiceTranscript,
  });

  const handleNextStep = useCallback(() => {
    setTypedReflection("");
    nextStep();
  }, [nextStep]);

  const handleRestartLesson = useCallback(() => {
    setTypedReflection("");
    restartLesson();
  }, [restartLesson]);

  useEffect(() => {
    if (isCompleted) return;
    if (settings.autoRead) {
      speakWithPrefs(currentStep.spokenPrompt, "step-prompt");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep.id, isCompleted, settings.autoRead]);

  useEffect(() => {
    if (isCompleted && settings.autoRead) {
      speakWithPrefs(
        `Steady work, ${learner.name.split(" ")[0]}. You completed ${lesson.title}.`
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCompleted]);

  useEffect(() => {
    if (helpSignal === 0 || isCompleted) return;
    handleHelpAndRepeat();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [helpSignal]);

  useEffect(() => {
    if (isCompleted) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;
      if (isTyping) return;

      const key = event.key.toLowerCase();
      if (["1", "2", "3", "4"].includes(key) && currentStep.options) {
        const idx = Number(key) - 1;
        const opt = currentStep.options[idx];
        if (opt) {
          event.preventDefault();
          handleChooseOption(opt.id);
        }
      } else if (key === "r") {
        event.preventDefault();
        handleHelpAndRepeat();
      } else if (key === "enter" && stepSolved) {
        event.preventDefault();
        handleNextStep();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    currentStep.options,
    handleChooseOption,
    handleHelpAndRepeat,
    handleNextStep,
    isCompleted,
    stepSolved,
  ]);

  if (isCompleted) {
    return (
      <CelebrationOverlay
        learnerName={learner.name}
        lessonTitle={lesson.title}
        stepsCompleted={lastRecord?.stepsCompleted ?? totalSteps}
        reducedMotion={settings.reducedMotion}
        onSpeakPraise={() =>
          speakWithPrefs(
            `Steady work, ${learner.name.split(" ")[0]}. You completed ${lesson.title}.`
          )
        }
        onBackHome={() => {
          tts.stop();
          onReturnHome();
        }}
        onPracticeAgain={() => {
          tts.stop();
          handleRestartLesson();
        }}
      />
    );
  }

  const promptSpeaking =
    tts.isSpeaking && tts.activeSpokenId === "step-prompt";

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 px-4 py-6 pb-24 md:pb-10 sm:px-6">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
            {lesson.title}
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            {onOpenStudyVideo && (
              <button
                type="button"
                onClick={() => {
                  tts.stop();
                  onOpenStudyVideo();
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-accent-soft)] cursor-pointer"
              >
                <Video className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <span>Watch Study Video</span>
              </button>
            )}
            <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1 text-sm font-semibold text-[var(--text-secondary)]">
              Learner: {learner.name}
            </span>
          </div>
        </div>
        <StepProgressDots currentIndex={stepIndex} totalSteps={totalSteps} />
      </div>

      <VoiceControlsBar
        isSpeaking={tts.isSpeaking}
        ttsStatusNote={tts.statusNote}
        voiceCommandsEnabled={settings.voiceCommandsEnabled}
        sttSupported={stt.isSupported}
        isListening={stt.isListening}
        interimTranscript={stt.interimTranscript}
        lastTranscript={stt.transcript}
        sttError={stt.errorMessage}
        onReadPrompt={() =>
          speakWithPrefs(currentStep.spokenPrompt, "step-prompt")
        }
        onStopSpeaking={tts.stop}
        onToggleListening={stt.toggleListening}
      />

      <section
        aria-label="Current learning activity"
        className={`liquid-glass rounded-[28px] bg-[var(--bg-surface)] p-5 sm:p-7 shadow-sm ${
          promptSpeaking ? "speaking-highlight" : ""
        }`}
      >
        <div className="flex flex-col gap-5">
          <ActivityVisual
            illustration={currentStep.illustration}
            visualMeta={currentStep.visualMeta}
            photoUrl={currentStep.photoUrl}
            photoAlt={currentStep.photoAlt}
          />

          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold leading-snug text-[var(--text-primary)]">
                {currentStep.prompt}
              </h2>
              {currentStep.instructionNote && (
                <p className="mt-1.5 text-base text-[var(--text-secondary)]">
                  {currentStep.instructionNote}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() =>
                speakWithPrefs(currentStep.spokenPrompt, "step-prompt")
              }
              className="inline-flex min-h-[56px] min-w-[56px] shrink-0 items-center justify-center rounded-full border-2 border-[var(--border-strong)] bg-[var(--bg-app)] p-3 text-[var(--accent)] hover:bg-[var(--bg-accent-soft)] cursor-pointer"
              aria-label="Listen to this question again"
            >
              <Volume2 className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>

          {currentStep.options && currentStep.options.length > 0 && (
            <div
              className="grid grid-cols-1 gap-3.5"
              role="group"
              aria-label="Answer choices"
            >
              {currentStep.options.map((option, idx) => {
                const isSelected = selectedOptionId === option.id;
                const isTargetSelected = isSelected && option.isTarget;
                const wasTriedGentle = triedIncorrectIds.includes(option.id);
                const optionSpeaking =
                  tts.isSpeaking &&
                  tts.activeSpokenId === `option-${option.id}`;

                return (
                  <div
                    key={option.id}
                    className={`flex items-stretch gap-2 rounded-2xl border-2 p-1.5 ${
                      isTargetSelected
                        ? "border-[var(--success-border)] bg-[var(--success-bg)]"
                        : wasTriedGentle
                        ? "border-[var(--support-border)] bg-[var(--support-bg)]/60 opacity-85"
                        : "border-[var(--border-strong)] bg-[var(--bg-app)]"
                    } ${optionSpeaking ? "speaking-highlight" : ""}`}
                  >
                    <button
                      type="button"
                      onClick={() => handleChooseOption(option.id)}
                      className="flex min-h-[56px] flex-1 items-center gap-4 rounded-xl px-4 py-3 text-left hover:bg-[var(--bg-surface)]/70 cursor-pointer"
                    >
                      <span
                        aria-hidden="true"
                        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-base font-bold ${
                          isTargetSelected
                            ? "border-[var(--success-border)] bg-[var(--emerald-deep)] text-white"
                            : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                        }`}
                      >
                        {isTargetSelected ? (
                          <Check className="h-5 w-5 text-[#8CE052]" />
                        ) : (
                          idx + 1
                        )}
                      </span>

                      {option.illustration && (
                        <ActivityVisual
                          illustration={option.illustration}
                          compact
                        />
                      )}

                      <div className="flex flex-1 flex-col">
                        <span className="text-lg font-bold text-[var(--text-primary)]">
                          {option.label}
                        </span>
                        {wasTriedGentle && !isTargetSelected && (
                          <span className="text-sm text-[var(--support-text)]">
                            Tried — see the helpful clue below
                          </span>
                        )}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        speakWithPrefs(
                          option.spokenLabel ?? option.label,
                          `option-${option.id}`
                        )
                      }
                      aria-label={`Read choice ${idx + 1}: ${option.label}`}
                      className="inline-flex min-h-[56px] min-w-[56px] shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--accent)] hover:bg-[var(--bg-accent-soft)] cursor-pointer"
                    >
                      <Volume2 className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {currentStep.type === "spoken-checkin" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!typedReflection.trim()) return;
                submitSpokenCheckin(typedReflection);
                speakWithPrefs(`Thank you for sharing: ${typedReflection}`);
              }}
              className="flex flex-col gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4 sm:flex-row sm:items-center"
            >
              <label htmlFor="checkin-text" className="sr-only">
                Or type your own check-in response
              </label>
              <input
                id="checkin-text"
                type="text"
                value={typedReflection}
                onChange={(e) => setTypedReflection(e.target.value)}
                placeholder="Or type a short word or feeling..."
                className="min-h-[52px] flex-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-base text-[var(--text-primary)]"
              />
              <button
                type="submit"
                disabled={!typedReflection.trim()}
                className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-[var(--emerald-deep)] px-6 py-2.5 text-base font-bold text-white disabled:opacity-45 cursor-pointer"
              >
                Share
              </button>
            </form>
          )}

          {currentStep.type === "routine-checklist" &&
            currentStep.checklistItems && (
              <div className="grid grid-cols-1 gap-3">
                {currentStep.checklistItems.map((item) => {
                  const checked = checkedItemIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`flex items-stretch gap-2 rounded-2xl border-2 p-1.5 ${
                        checked
                          ? "border-[var(--success-border)] bg-[var(--success-bg)]"
                          : "border-[var(--border-strong)] bg-[var(--bg-app)]"
                      }`}
                    >
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        onClick={() => {
                          toggleChecklistItem(item.id);
                          if (!checked) {
                            speakWithPrefs(
                              item.spokenText,
                              `check-${item.id}`
                            );
                          }
                        }}
                        className="flex min-h-[56px] flex-1 items-center gap-4 rounded-xl px-4 py-3 text-left cursor-pointer"
                      >
                        <span
                          aria-hidden="true"
                          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 ${
                            checked
                              ? "border-[var(--success-border)] bg-[var(--emerald-deep)] text-white"
                              : "border-[var(--border-strong)] bg-[var(--bg-surface)]"
                          }`}
                        >
                          {checked && (
                            <Check className="h-5 w-5 text-[#8CE052]" />
                          )}
                        </span>
                        <ActivityVisual
                          illustration={item.illustration}
                          compact
                        />
                        <span className="text-lg font-bold text-[var(--text-primary)]">
                          {item.label}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          speakWithPrefs(item.spokenText, `check-${item.id}`)
                        }
                        aria-label={`Read step: ${item.label}`}
                        className="inline-flex min-h-[56px] min-w-[56px] shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--accent)] hover:bg-[var(--bg-accent-soft)] cursor-pointer"
                      >
                        <Volume2 className="h-5 w-5" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

          {currentStep.type === "breathing-checkin" && (
            <BreathingGuide
              breathSeconds={currentStep.visualMeta?.breathSeconds ?? 4}
              isDone={stepSolved}
              onComplete={() => {
                markBreathingDone();
                speakWithPrefs("Well done taking a calm, steady breath.");
              }}
            />
          )}

          {currentHint && !currentFeedback && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-start gap-3 rounded-2xl border-2 border-[var(--support-border)] bg-[var(--support-bg)] p-4 text-[var(--support-text)]"
            >
              <Lightbulb className="mt-0.5 h-6 w-6 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-bold">Helpful Clue</p>
                <p className="text-base">{currentHint}</p>
              </div>
            </div>
          )}

          {currentFeedback && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-start gap-3 rounded-2xl border-2 border-[var(--success-border)] bg-[var(--success-bg)] p-4 text-[var(--success-text)]"
            >
              <CheckCircle2
                className="mt-0.5 h-6 w-6 shrink-0"
                aria-hidden="true"
              />
              <div>
                <p className="font-bold">Nice work</p>
                <p className="text-base">{currentFeedback}</p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={handleHelpAndRepeat}
              className="inline-flex min-h-[56px] items-center gap-2 rounded-full border-2 border-[var(--border-strong)] bg-[var(--bg-app)] px-5 py-3 text-base font-bold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              <HelpCircle className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              <span>Show Hint &amp; Repeat</span>
            </button>

            <button
              type="button"
              onClick={handleNextStep}
              disabled={!stepSolved}
              className="inline-flex min-h-[56px] items-center gap-2.5 rounded-full bg-[var(--lime-cta)] px-7 py-3 text-lg font-bold text-[var(--lime-cta-text)] hover:bg-[var(--lime-cta-hover)] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
            >
              <span>
                {stepIndex + 1 < totalSteps ? "Next Step" : "Finish Activity"}
              </span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
