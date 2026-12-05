"use client";

import React from "react";
import { Cloud, Lock, Volume2, X } from "lucide-react";
import type { AccessibilitySettings, FontScale, SensoryTheme } from "@/types";

interface ComfortDrawerProps {
  settings: AccessibilitySettings;
  cloudConnected: boolean;
  inEducatorMode: boolean;
  onUpdate: (patch: Partial<AccessibilitySettings>) => void;
  onTestVoice: () => void;
  onOpenCloudSync: () => void;
  onOpenEducator: () => void;
  onExitEducator: () => void;
  onClose: () => void;
}

const THEMES: { id: SensoryTheme; label: string; note: string }[] = [
  { id: "calm", label: "Calm Emerald", note: "Soft sage & Liquid Glass" },
  {
    id: "high-contrast",
    label: "High Contrast",
    note: "Low-stimulation solid surfaces",
  },
];

const FONT_SCALES: { id: FontScale; label: string }[] = [
  { id: "standard", label: "Standard" },
  { id: "large", label: "Large" },
  { id: "extra-large", label: "Extra Large" },
];

export function ComfortDrawer({
  settings,
  cloudConnected,
  inEducatorMode,
  onUpdate,
  onTestVoice,
  onOpenCloudSync,
  onOpenEducator,
  onExitEducator,
  onClose,
}: ComfortDrawerProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="comfort-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
    >
      <div className="liquid-glass flex h-full w-full max-w-md flex-col justify-between overflow-y-auto bg-[var(--bg-surface)] p-6 shadow-2xl">
        <div className="flex flex-col gap-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[var(--accent)]">
                Progressive Controls
              </p>
              <h2
                id="comfort-drawer-title"
                className="font-editorial text-2xl font-bold text-[var(--text-primary)]"
              >
                Comfort, Voice &amp; Tools
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close comfort settings"
              className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-app)] text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Visual Mode */}
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
              Visual Mode
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {THEMES.map((theme) => {
                const active =
                  settings.theme === theme.id ||
                  (theme.id === "calm" && settings.theme === "pastel");
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => onUpdate({ theme: theme.id })}
                    aria-pressed={active}
                    className={`min-h-[56px] rounded-2xl border-2 px-4 py-2.5 text-left cursor-pointer ${
                      active
                        ? "border-[var(--accent)] bg-[var(--bg-accent-soft)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-app)]"
                    }`}
                  >
                    <div className="text-sm font-bold text-[var(--text-primary)]">
                      {theme.label}
                    </div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      {theme.note}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Text Size */}
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
              Text Size
            </p>
            <div className="grid grid-cols-3 gap-2">
              {FONT_SCALES.map((scale) => {
                const active = settings.fontScale === scale.id;
                return (
                  <button
                    key={scale.id}
                    type="button"
                    onClick={() => onUpdate({ fontScale: scale.id })}
                    aria-pressed={active}
                    className={`min-h-[52px] rounded-2xl border-2 px-3 py-2 text-sm font-bold cursor-pointer ${
                      active
                        ? "border-[var(--accent)] bg-[var(--emerald-deep)] text-white"
                        : "border-[var(--border-subtle)] bg-[var(--bg-app)] text-[var(--text-primary)]"
                    }`}
                  >
                    {scale.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sensory Toggles */}
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => onUpdate({ autoRead: !settings.autoRead })}
              aria-pressed={settings.autoRead}
              className={`min-h-[54px] rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold cursor-pointer ${
                settings.autoRead
                  ? "border-[var(--accent)] bg-[var(--bg-accent-soft)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-app)]"
              }`}
            >
              Read to Me (Auto-Read): {settings.autoRead ? "On" : "Off"}
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdate({ reducedMotion: !settings.reducedMotion })
              }
              aria-pressed={settings.reducedMotion}
              className={`min-h-[54px] rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold cursor-pointer ${
                settings.reducedMotion
                  ? "border-[var(--accent)] bg-[var(--bg-accent-soft)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-app)]"
              }`}
            >
              Reduced Motion: {settings.reducedMotion ? "On" : "Off"}
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdate({
                  voiceCommandsEnabled: !settings.voiceCommandsEnabled,
                })
              }
              aria-pressed={settings.voiceCommandsEnabled}
              className={`min-h-[54px] rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold cursor-pointer ${
                settings.voiceCommandsEnabled
                  ? "border-[var(--accent)] bg-[var(--bg-accent-soft)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-app)]"
              }`}
            >
              Voice Input &amp; Commands:{" "}
              {settings.voiceCommandsEnabled ? "On" : "Off"}
            </button>
          </div>

          {/* Speech Speed & Pitch */}
          <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="drawer-speech-rate"
                className="text-sm font-bold text-[var(--text-primary)]"
              >
                Speech Speed: {settings.speechRate.toFixed(2)}x
              </label>
              <button
                type="button"
                onClick={onTestVoice}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--accent)] bg-[var(--bg-surface)] px-3.5 py-1 text-xs font-bold text-[var(--accent)] cursor-pointer"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>Test Voice</span>
              </button>
            </div>
            <input
              id="drawer-speech-rate"
              type="range"
              min={0.7}
              max={1.2}
              step={0.05}
              value={settings.speechRate}
              onChange={(e) =>
                onUpdate({ speechRate: parseFloat(e.target.value) })
              }
              className="h-3 w-full cursor-pointer accent-[var(--accent)]"
            />

            <label
              htmlFor="drawer-speech-pitch"
              className="text-sm font-bold text-[var(--text-primary)]"
            >
              Voice Pitch: {settings.speechPitch.toFixed(2)}
            </label>
            <input
              id="drawer-speech-pitch"
              type="range"
              min={0.8}
              max={1.2}
              step={0.05}
              value={settings.speechPitch}
              onChange={(e) =>
                onUpdate({ speechPitch: parseFloat(e.target.value) })
              }
              className="h-3 w-full cursor-pointer accent-[var(--accent)]"
            />
          </div>
        </div>

        {/* Bottom Progressive Tools: Cloud Sync & Educator Mode */}
        <div className="mt-6 flex flex-col gap-2.5 border-t border-[var(--border-subtle)] pt-4">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenCloudSync();
            }}
            className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-app)] px-5 py-2.5 text-sm font-bold text-[var(--text-primary)] cursor-pointer"
          >
            <Cloud className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <span>
              {cloudConnected
                ? "Cloud Sync Active"
                : "Cloud Sync Status"}
            </span>
          </button>

          {inEducatorMode ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onExitEducator();
              }}
              className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-[var(--emerald-deep)] px-5 py-2.5 text-sm font-bold text-white cursor-pointer"
            >
              <span>Return to Student View</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenEducator();
              }}
              className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-[var(--emerald-deep)] px-5 py-2.5 text-sm font-bold text-white cursor-pointer"
            >
              <Lock className="h-4 w-4 text-[#8CE052]" aria-hidden="true" />
              <span>Educator &amp; Parent Mode</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
