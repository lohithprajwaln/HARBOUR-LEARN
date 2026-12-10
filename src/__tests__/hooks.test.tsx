import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { COMMUNICATION_MODULE } from "@/data/modules/communication";
import { ROUTINES_MODULE } from "@/data/modules/routines";
import {
  matchSpokenOption,
  parseVoiceCommand,
  selectVoiceForGender,
  useLearningSession,
  useSpeechToText,
  useTextToSpeech,
} from "@/hooks";

describe("useLearningSession", () => {
  it("provides gentle hints on non-target answers and succeeds on target", () => {
    const lesson = COMMUNICATION_MODULE.lessons[0];
    const onComplete = vi.fn();
    const { result } = renderHook(() => useLearningSession(lesson, onComplete));

    expect(result.current.stepIndex).toBe(0);
    expect(result.current.stepSolved).toBe(false);

    act(() => {
      result.current.selectOption("opt-frustrated");
    });

    expect(result.current.stepSolved).toBe(false);
    expect(result.current.currentHint).toBeTruthy();
    expect(result.current.triedIncorrectIds).toContain("opt-frustrated");

    act(() => {
      result.current.selectOption("opt-calm");
    });

    expect(result.current.stepSolved).toBe(true);
    expect(result.current.currentHint).toBeNull();
    expect(result.current.currentFeedback).toContain("calm");
  });

  it("tracks routine checklist completion before unlocking Next Step", () => {
    const routine = ROUTINES_MODULE.lessons[0];
    const { result } = renderHook(() => useLearningSession(routine));

    const items = result.current.currentStep.checklistItems ?? [];
    expect(items.length).toBe(3);

    act(() => {
      result.current.toggleChecklistItem(items[0].id);
      result.current.toggleChecklistItem(items[1].id);
    });
    expect(result.current.stepSolved).toBe(false);

    act(() => {
      result.current.toggleChecklistItem(items[2].id);
    });
    expect(result.current.stepSolved).toBe(true);
  });
});

describe("useTextToSpeech", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("falls back gracefully when speechSynthesis is unavailable", () => {
    vi.useFakeTimers();
    const origSynth = window.speechSynthesis;
    // @ts-expect-error testing missing API
    delete window.speechSynthesis;

    const { result } = renderHook(() => useTextToSpeech(0.85, 1.0));
    expect(result.current.isSupported).toBe(false);

    act(() => {
      result.current.speak("Hello friend", { id: "prompt-1" });
    });

    expect(result.current.isSpeaking).toBe(true);
    expect(result.current.activeSpokenId).toBe("prompt-1");
    expect(result.current.statusNote).toContain("Visual reading mode");

    act(() => {
      vi.advanceTimersByTime(2500);
    });

    expect(result.current.isSpeaking).toBe(false);
    expect(result.current.activeSpokenId).toBeNull();

    Object.defineProperty(window, "speechSynthesis", {
      value: origSynth,
      configurable: true,
    });
    vi.useRealTimers();
  });

  it("selects distinct male and female voices and shifts pitch/rate on single-voice devices", () => {
    const mockFemale = {
      name: "Google UK English Female",
      lang: "en-GB",
    } as SpeechSynthesisVoice;
    const mockMale = {
      name: "Google UK English Male",
      lang: "en-GB",
    } as SpeechSynthesisVoice;

    const femaleRes = selectVoiceForGender([mockFemale, mockMale], "female");
    const maleRes = selectVoiceForGender([mockFemale, mockMale], "male");

    expect(femaleRes.voice?.name).toBe("Google UK English Female");
    expect(maleRes.voice?.name).toBe("Google UK English Male");
    expect(femaleRes.pitch).toBeGreaterThan(maleRes.pitch);

    // Single female voice device -> male falls back to pitch 0.72, rate 0.88
    const singleMaleFallback = selectVoiceForGender([mockFemale], "male");
    expect(singleMaleFallback.voice?.name).toBe("Google UK English Female");
    expect(singleMaleFallback.pitch).toBe(0.72);
    expect(singleMaleFallback.rate).toBe(0.88);
  });
});

describe("useSpeechToText and voice command parsing", () => {
  it("parses core navigation commands reliably", () => {
    expect(parseVoiceCommand("please repeat that")).toBe("repeat");
    expect(parseVoiceCommand("I need help")).toBe("help");
    expect(parseVoiceCommand("go to next step")).toBe("next");
    expect(parseVoiceCommand("back home")).toBe("home");
    expect(parseVoiceCommand("read it")).toBe("read");
    expect(parseVoiceCommand("stop speaking")).toBe("stop");
    expect(parseVoiceCommand("apples and pears")).toBeNull();
  });

  it("matches spoken numbers or labels to activity options", () => {
    const options = COMMUNICATION_MODULE.lessons[0].steps[0].options!;
    expect(matchSpokenOption("option one", options)?.id).toBe("opt-calm");
    expect(matchSpokenOption("frustrated", options)?.id).toBe("opt-frustrated");
    expect(matchSpokenOption("two", options)?.id).toBe("opt-frustrated");
  });

  it("sets a calm fallback message when SpeechRecognition is unsupported", () => {
    const { result } = renderHook(() => useSpeechToText({ enabled: true }));
    expect(result.current.isSupported).toBe(false);

    act(() => {
      result.current.startListening();
    });

    expect(result.current.isListening).toBe(false);
    expect(result.current.errorMessage).toContain("not supported");
  });
});
