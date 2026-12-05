"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { ActivityOption } from "@/types";

export type VoiceCommand =
  | "repeat"
  | "help"
  | "next"
  | "home"
  | "read"
  | "stop"
  | "watch-video";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

const emptySubscribe = () => () => {};

function getSttSupportedSnapshot(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function parseVoiceCommand(rawText: string): VoiceCommand | null {
  const normalized = rawText.trim().toLowerCase();
  if (!normalized) return null;

  if (/\b(watch video|study video|study lesson|open video|video)\b/.test(normalized)) {
    return "watch-video";
  }
  if (/\b(repeat|again|say again)\b/.test(normalized)) return "repeat";
  if (/\b(help|hint|clue)\b/.test(normalized)) return "help";
  if (/\b(next|continue|go on|forward)\b/.test(normalized)) return "next";
  if (/\b(home|back|start|menu)\b/.test(normalized)) return "home";
  if (/\b(read|listen|speak)\b/.test(normalized)) return "read";
  if (/\b(stop|quiet|pause)\b/.test(normalized)) return "stop";

  return null;
}

const NUMBER_WORDS: Record<string, number> = {
  "1": 0,
  one: 0,
  first: 0,
  "2": 1,
  two: 1,
  second: 1,
  "3": 2,
  three: 2,
  third: 2,
  "4": 3,
  four: 3,
  fourth: 3,
};

export function matchSpokenOption(
  rawText: string,
  options: ActivityOption[]
): ActivityOption | null {
  const normalized = rawText
    .trim()
    .toLowerCase()
    .replace(/[^\w\s]/g, " ");
  if (!normalized || options.length === 0) return null;

  const words = normalized.split(/\s+/).filter(Boolean);

  for (const word of words) {
    if (word in NUMBER_WORDS) {
      const idx = NUMBER_WORDS[word];
      if (options[idx]) return options[idx];
    }
  }

  for (const option of options) {
    const label = option.label.toLowerCase().replace(/[^\w\s]/g, " ").trim();
    if (normalized.includes(label) || label === normalized) {
      return option;
    }
  }

  let bestMatch: { option: ActivityOption; hits: number } | null = null;
  for (const option of options) {
    const labelTokens = option.label
      .toLowerCase()
      .replace(/[^\w\s]/g, " ")
      .split(/\s+/)
      .filter((token) => token.length >= 3);
    const hits = labelTokens.filter((token) => words.includes(token)).length;
    if (hits > 0 && (!bestMatch || hits > bestMatch.hits)) {
      bestMatch = { option, hits };
    }
  }

  return bestMatch?.option ?? null;
}

export interface UseSpeechToTextOptions {
  enabled?: boolean;
  onFinalTranscript?: (transcript: string) => void;
}

export interface UseSpeechToTextResult {
  isSupported: boolean;
  isListening: boolean;
  transcript: string;
  interimTranscript: string;
  errorMessage: string | null;
  startListening: () => void;
  stopListening: () => void;
  toggleListening: () => void;
  clearTranscript: () => void;
}

export function useSpeechToText({
  enabled = true,
  onFinalTranscript,
}: UseSpeechToTextOptions = {}): UseSpeechToTextResult {
  const isSupported = useSyncExternalStore(
    emptySubscribe,
    getSttSupportedSnapshot,
    () => false
  );
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const callbackRef = useRef(onFinalTranscript);

  useEffect(() => {
    callbackRef.current = onFinalTranscript;
  }, [onFinalTranscript]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
    }
    setIsListening(false);
    setInterimTranscript("");
  }, []);

  const startListening = useCallback(() => {
    if (!enabled) return;
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setErrorMessage(
        "Voice input is not supported in this browser. You can tap or use the keyboard anytime."
      );
      return;
    }

    stopListening();
    setErrorMessage(null);

    try {
      const recognition = new Ctor();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onresult = (event) => {
        let finalChunk = "";
        let interimChunk = "";

        for (let i = 0; i < event.results.length; i += 1) {
          const res = event.results[i];
          const text = res[0]?.transcript ?? "";
          if (res.isFinal) {
            finalChunk += text + " ";
          } else {
            interimChunk += text + " ";
          }
        }

        if (interimChunk.trim()) {
          setInterimTranscript(interimChunk.trim());
        }

        if (finalChunk.trim()) {
          const clean = finalChunk.trim();
          setTranscript(clean);
          setInterimTranscript("");
          callbackRef.current?.(clean);
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        setInterimTranscript("");
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setErrorMessage(
            "Microphone permission is turned off. Buttons and keyboard shortcuts work without a microphone."
          );
        } else if (event.error === "no-speech") {
          setErrorMessage(
            "No speech was heard. Take your time and try again, or tap a choice."
          );
        } else {
          setErrorMessage(
            "Voice input paused. You can continue comfortably with clicks or keys."
          );
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimTranscript("");
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setErrorMessage(
        "Could not start microphone. You can tap or use keyboard controls."
      );
    }
  }, [enabled, stopListening]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  const clearTranscript = useCallback(() => {
    setTranscript("");
    setInterimTranscript("");
    setErrorMessage(null);
  }, []);

  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  return {
    isSupported,
    isListening,
    transcript,
    interimTranscript,
    errorMessage,
    startListening,
    stopListening,
    toggleListening,
    clearTranscript,
  };
}
