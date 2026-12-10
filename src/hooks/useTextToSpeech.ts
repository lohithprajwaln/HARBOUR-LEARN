"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { VoiceGender } from "@/types";

export interface SpeakOptions {
  id?: string;
  rate?: number;
  pitch?: number;
  gender?: VoiceGender;
}

export interface UseTextToSpeechResult {
  isSupported: boolean;
  isSpeaking: boolean;
  activeSpokenId: string | null;
  statusNote: string | null;
  availableVoicesCount: number;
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

const FEMALE_VOICE_PATTERN =
  /female|woman|samantha|zira|victoria|karen|moira|aria|jenny|ava|serena|tessa|hazel/i;

const MALE_VOICE_PATTERN =
  /\b(male|man|daniel|david|alex|rishi|james|thomas|mark|guy|george|arthur|oliver|ryan)\b/i;

export interface VoiceSelectionResult {
  voice: SpeechSynthesisVoice | null;
  pitch: number;
  rate: number;
}

/**
 * Selects a distinct male or female SpeechSynthesisVoice across Chrome, Safari, iOS, and Android.
 * When a browser only exposes a single voice, shifts pitch (0.72) and rate (0.88) for male guides
 * so the voice sounds noticeably deeper and clearly distinct.
 */
export function selectVoiceForGender(
  voices: SpeechSynthesisVoice[],
  gender: VoiceGender,
  requestedPitch?: number,
  requestedRate?: number
): VoiceSelectionResult {
  const englishVoices = voices.filter((v) =>
    v.lang.toLowerCase().startsWith("en")
  );
  const pool = englishVoices.length > 0 ? englishVoices : voices;

  if (gender === "male") {
    const maleMatch =
      pool.find(
        (v) =>
          MALE_VOICE_PATTERN.test(v.name) && !/female/i.test(v.name)
      ) ?? null;

    if (maleMatch) {
      return {
        voice: maleMatch,
        pitch: clamp(requestedPitch ?? 0.85, 0.7, 1.3),
        rate: clamp(requestedRate ?? 0.92, 0.65, 1.35),
      };
    }

    // Fallback when device has only one system voice or no named male voice
    const fallbackVoice = pool[0] ?? null;
    return {
      voice: fallbackVoice,
      pitch: 0.72,
      rate: 0.88,
    };
  }

  // Female guide selection
  const femaleMatch =
    pool.find((v) => FEMALE_VOICE_PATTERN.test(v.name)) ??
    pool.find((v) => !MALE_VOICE_PATTERN.test(v.name)) ??
    pool[0] ??
    null;

  return {
    voice: femaleMatch,
    pitch: clamp(requestedPitch ?? 1.05, 0.7, 1.3),
    rate: clamp(requestedRate ?? 0.92, 0.65, 1.35),
  };
}

export function useTextToSpeech(
  defaultRate = 0.92,
  defaultPitch = 1.05,
  defaultGender: VoiceGender = "female"
): UseTextToSpeechResult {
  const isSupported = useSyncExternalStore(
    emptySubscribe,
    getTtsSupportedSnapshot,
    () => false
  );
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeSpokenId, setActiveSpokenId] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const fallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!getTtsSupportedSnapshot()) return;

    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices?.() ?? [];
      if (list.length > 0) {
        voicesRef.current = list;
        setVoices(list);
      }
    };

    loadVoices();

    const synth = window.speechSynthesis;
    if (typeof synth.addEventListener === "function") {
      synth.addEventListener("voiceschanged", loadVoices);
      return () => {
        synth.removeEventListener("voiceschanged", loadVoices);
      };
    }
    synth.onvoiceschanged = loadVoices;
    return () => {
      if (synth.onvoiceschanged === loadVoices) {
        synth.onvoiceschanged = null;
      }
    };
  }, []);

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
        setStatusNote("Visual reading mode active.");
        fallbackTimerRef.current = setTimeout(() => {
          setIsSpeaking(false);
          setActiveSpokenId(null);
        }, 2200);
        return;
      }

      try {
        setStatusNote(null);
        const liveVoices =
          window.speechSynthesis.getVoices?.() ?? voicesRef.current;
        const gender = options?.gender ?? defaultGender;
        const selected = selectVoiceForGender(
          liveVoices.length > 0 ? liveVoices : voicesRef.current,
          gender,
          options?.pitch ?? defaultPitch,
          options?.rate ?? defaultRate
        );

        const utterance = new window.SpeechSynthesisUtterance(cleanText);
        utterance.rate = selected.rate;
        utterance.pitch = selected.pitch;
        if (selected.voice) {
          utterance.voice = selected.voice;
        }

        utterance.onend = () => {
          setIsSpeaking(false);
          setActiveSpokenId(null);
        };

        utterance.onerror = () => {
          setIsSpeaking(false);
          setActiveSpokenId(null);
        };

        window.speechSynthesis.speak(utterance);
      } catch {
        setStatusNote("Visual reading mode active.");
        fallbackTimerRef.current = setTimeout(() => {
          setIsSpeaking(false);
          setActiveSpokenId(null);
        }, 2000);
      }
    },
    [defaultGender, defaultPitch, defaultRate, stop]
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
    availableVoicesCount: voices.length,
    speak,
    stop,
  };
}
