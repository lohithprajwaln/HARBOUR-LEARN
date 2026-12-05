"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

export interface SpeakOptions {
  id?: string;
  rate?: number;
  pitch?: number;
}

export interface UseTextToSpeechResult {
  isSupported: boolean;
  isSpeaking: boolean;
  activeSpokenId: string | null;
  statusNote: string | null;
  speak: (text: string, options?: SpeakOptions) => void;
  stop: () => void;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

const emptySubscribe = () => () => {};

function getTtsSupportedSnapshot(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof window.SpeechSynthesisUtterance !== "undefined"
  );
}

export function useTextToSpeech(
  defaultRate = 0.9,
  defaultPitch = 1.0
): UseTextToSpeechResult {
  const isSupported = useSyncExternalStore(
    emptySubscribe,
    getTtsSupportedSnapshot,
    () => false
  );
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeSpokenId, setActiveSpokenId] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const fallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearFallbackTimer = useCallback(() => {
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    clearFallbackTimer();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser-specific cancel errors
      }
    }
    setIsSpeaking(false);
    setActiveSpokenId(null);
  }, [clearFallbackTimer]);

  const speak = useCallback(
    (text: string, options?: SpeakOptions) => {
      const cleanText = text.trim();
      if (!cleanText) return;

      stop();

      const itemId = options?.id ?? null;
      setIsSpeaking(true);
      setActiveSpokenId(itemId);

      if (!getTtsSupportedSnapshot()) {
        setStatusNote(
          "Audio playback is unavailable in this browser. Visual highlighting is active."
        );
        fallbackTimerRef.current = setTimeout(() => {
          setIsSpeaking(false);
          setActiveSpokenId(null);
        }, 2200);
        return;
      }

      try {
        setStatusNote(null);
        const utterance = new window.SpeechSynthesisUtterance(cleanText);
        utterance.rate = clamp(options?.rate ?? defaultRate, 0.65, 1.35);
        utterance.pitch = clamp(options?.pitch ?? defaultPitch, 0.75, 1.3);

        const voices = window.speechSynthesis.getVoices?.() ?? [];
        const preferredVoice =
          voices.find((v) => v.lang.toLowerCase().startsWith("en") && v.localService) ??
          voices.find((v) => v.lang.toLowerCase().startsWith("en"));
        if (preferredVoice) {
          utterance.voice = preferredVoice;
        }

        utterance.onend = () => {
          setIsSpeaking(false);
          setActiveSpokenId(null);
        };

        utterance.onerror = () => {
          setIsSpeaking(false);
          setActiveSpokenId(null);
          setStatusNote("Voice playback paused. Visual text remains ready.");
        };

        window.speechSynthesis.speak(utterance);
      } catch {
        setStatusNote(
          "Voice playback could not start. Visual highlighting is active."
        );
        fallbackTimerRef.current = setTimeout(() => {
          setIsSpeaking(false);
          setActiveSpokenId(null);
        }, 2000);
      }
    },
    [defaultPitch, defaultRate, stop]
  );

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  return {
    isSupported,
    isSpeaking,
    activeSpokenId,
    statusNote,
    speak,
    stop,
  };
}
