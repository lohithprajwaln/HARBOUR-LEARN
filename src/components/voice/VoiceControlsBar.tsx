"use client";

import React from "react";
import { Mic, MicOff, Square, Volume2 } from "lucide-react";

interface VoiceControlsBarProps {
  isSpeaking: boolean;
  ttsStatusNote: string | null;
  voiceCommandsEnabled: boolean;
  sttSupported: boolean;
  isListening: boolean;
  interimTranscript: string;
  lastTranscript: string;
  sttError: string | null;
  onReadPrompt: () => void;
  onStopSpeaking: () => void;
  onToggleListening: () => void;
}

export function VoiceControlsBar({
  isSpeaking,
  ttsStatusNote,
  voiceCommandsEnabled,
  sttSupported,
  isListening,
  interimTranscript,
  lastTranscript,
  sttError,
  onReadPrompt,
  onStopSpeaking,
  onToggleListening,
}: VoiceControlsBarProps) {
  return (
    <div className="flex flex-col gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {isSpeaking ? (
            <button
              type="button"
              onClick={onStopSpeaking}
              className="inline-flex min-h-[56px] items-center gap-2 rounded-2xl border-2 border-[var(--speaking-ring)] bg-[var(--speaking-bg)] px-4 py-2 text-base font-bold text-[var(--text-primary)] cursor-pointer"
            >
              <Square className="h-5 w-5" aria-hidden="true" />
              <span>Stop Reading</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onReadPrompt}
              className="inline-flex min-h-[56px] items-center gap-2 rounded-2xl border-2 border-[var(--accent)] bg-[var(--bg-surface)] px-4 py-2 text-base font-bold text-[var(--text-primary)] hover:bg-[var(--bg-accent-soft)] cursor-pointer"
            >
              <Volume2 className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              <span>Read Prompt Aloud</span>
            </button>
          )}

          {voiceCommandsEnabled && (
            <button
              type="button"
              onClick={onToggleListening}
              aria-pressed={isListening}
              className={`inline-flex min-h-[56px] items-center gap-2 rounded-2xl border-2 px-4 py-2 text-base font-bold cursor-pointer ${
                isListening
                  ? "border-[var(--speaking-ring)] bg-[var(--speaking-bg)] text-[var(--text-primary)]"
                  : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              }`}
            >
              {isListening ? (
                <>
                  <Mic className="h-5 w-5 text-[var(--speaking-ring)]" aria-hidden="true" />
                  <span>Listening... Tap to Stop</span>
                </>
              ) : (
                <>
                  {sttSupported ? (
                    <Mic className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
                  ) : (
                    <MicOff className="h-5 w-5 text-[var(--text-secondary)]" aria-hidden="true" />
                  )}
                  <span>Speak Answer or Command</span>
                </>
              )}
            </button>
          )}
        </div>

        <p className="text-sm text-[var(--text-secondary)]">
          Keys: <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-xs">1–4</kbd> pick,{" "}
          <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-xs">R</kbd> repeat,{" "}
          <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-xs">Enter</kbd> next
        </p>
      </div>

      {isListening && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-[var(--speaking-ring)] bg-[var(--speaking-bg)] px-3.5 py-2 text-sm font-semibold text-[var(--text-primary)]"
        >
          Listening calmly... Say an answer, or say{" "}
          <span className="font-bold">&ldquo;repeat&rdquo;</span>,{" "}
          <span className="font-bold">&ldquo;help&rdquo;</span>,{" "}
          <span className="font-bold">&ldquo;next&rdquo;</span>, or{" "}
          <span className="font-bold">&ldquo;home&rdquo;</span>.
          {interimTranscript && (
            <span className="ml-2 italic text-[var(--text-secondary)]">
              Hearing: &ldquo;{interimTranscript}&rdquo;
            </span>
          )}
        </div>
      )}

      {!isListening && lastTranscript && (
        <div className="text-sm text-[var(--text-secondary)]" role="status">
          Heard: <span className="font-bold text-[var(--text-primary)]">&ldquo;{lastTranscript}&rdquo;</span>
        </div>
      )}

      {(ttsStatusNote || sttError) && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-[var(--support-border)] bg-[var(--support-bg)] px-3.5 py-2 text-sm text-[var(--support-text)]"
        >
          {sttError ?? ttsStatusNote}
        </div>
      )}
    </div>
  );
}
