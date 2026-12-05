"use client";

import React, { useState } from "react";
import { ArrowLeft, ArrowRight, Camera, Check } from "lucide-react";
import { StepProgressDots } from "@/components/learning/StepProgressDots";
import { SafePhoto } from "@/components/ui/SafePhoto";
import { MEDIA_PHOTOS } from "@/data/media";
import type { AccessibilitySettings } from "@/types";
import { compressAvatarImage } from "@/utils/imageCompression";

interface PersonalOnboardingViewProps {
  email?: string;
  onCompleteSetup: (payload: {
    name: string;
    avatarUrl: string;
    avatarFile?: File;
    settings: Partial<AccessibilitySettings>;
  }) => Promise<void>;
}

export function PersonalOnboardingView({
  email,
  onCompleteSetup,
}: PersonalOnboardingViewProps) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string>(MEDIA_PHOTOS.learnerMaya);
  const [avatarFile, setAvatarFile] = useState<File | undefined>(undefined);
  const [autoRead, setAutoRead] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [speechRate, setSpeechRate] = useState(0.88);
  const [saving, setSaving] = useState(false);
  const [photoNote, setPhotoNote] = useState<string | null>(null);

  const handlePhotoPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoNote("Optimizing photo...");
    try {
      const compressed = await compressAvatarImage(file, 480, 0.82);
      if (compressed.dataUrl) setPreviewUrl(compressed.dataUrl);
      setAvatarFile(file);
      setPhotoNote("Photo ready and compressed for your profile.");
    } catch {
      setPhotoNote("Using default portrait — you can upload a photo later.");
    }
  };

  const handleFinish = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onCompleteSetup({
        name: name.trim(),
        avatarUrl: previewUrl,
        avatarFile,
        settings: {
          autoRead,
          reducedMotion,
          theme: highContrast ? "high-contrast" : "calm",
          speechRate,
        },
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-10 sm:px-6">
      <div className="liquid-glass rounded-[32px] bg-[var(--bg-surface)] p-6 sm:p-8 shadow-xl">
        <span className="inline-block rounded-full bg-[var(--bg-accent-soft)] px-3.5 py-1 text-xs font-bold text-[var(--accent)]">
          Level 1 &bull; 2026 — Semester 1
        </span>
        <h1 className="font-editorial mt-3 text-3xl font-semibold text-[var(--text-primary)]">
          Set Up Your{" "}
          <span className="italic text-[var(--accent)]">Personal</span>{" "}
          Profile
        </h1>
        {email && (
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Signed in as {email}
          </p>
        )}

        <div className="mt-4">
          <StepProgressDots currentIndex={step} totalSteps={3} />
        </div>

        <div className="mt-6">
          {step === 0 && (
            <div className="flex flex-col gap-3">
              <label
                htmlFor="onboard-name"
                className="text-sm font-bold text-[var(--text-primary)]"
              >
                What is your name?
              </label>
              <input
                id="onboard-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your first name"
                className="min-h-[56px] w-full rounded-2xl border-2 border-[var(--border-strong)] bg-[var(--bg-app)] px-4 text-lg font-semibold text-[var(--text-primary)]"
              />
              <p className="text-sm text-[var(--text-secondary)]">
                You will start calmly at Level 1 • Semester 1 and unlock Level 2
                as you complete topics.
              </p>
            </div>
          )}

          {step === 1 && (
            <div className="flex flex-col items-center gap-3 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-5">
              <div className="h-28 w-28 overflow-hidden rounded-full border-4 border-[var(--accent)]">
                <SafePhoto
                  src={previewUrl}
                  alt="Personal profile portrait preview"
                  fallbackLabel={name || "ME"}
                  className="h-full w-full object-cover"
                  roundedClassName="rounded-full"
                />
              </div>

              <label className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-[var(--emerald-deep)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--emerald-mid)] cursor-pointer">
                <Camera className="h-4 w-4 text-[#8CE052]" aria-hidden="true" />
                <span>Upload or Take Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="user"
                  onChange={handlePhotoPick}
                  className="sr-only"
                />
              </label>
              {photoNote && (
                <p className="text-xs font-semibold text-[var(--text-secondary)]">
                  {photoNote}
                </p>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="flex flex-col gap-3">
              <button
                type="button"
                aria-pressed={autoRead}
                onClick={() => setAutoRead((v) => !v)}
                className={`min-h-[54px] rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold cursor-pointer ${
                  autoRead
                    ? "border-[var(--accent)] bg-[var(--bg-accent-soft)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-app)]"
                }`}
              >
                Read Prompts Aloud Automatically: {autoRead ? "On" : "Off"}
              </button>

              <button
                type="button"
                aria-pressed={reducedMotion}
                onClick={() => setReducedMotion((v) => !v)}
                className={`min-h-[54px] rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold cursor-pointer ${
                  reducedMotion
                    ? "border-[var(--accent)] bg-[var(--bg-accent-soft)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-app)]"
                }`}
              >
                Reduced Motion: {reducedMotion ? "On" : "Off"}
              </button>

              <button
                type="button"
                aria-pressed={highContrast}
                onClick={() => setHighContrast((v) => !v)}
                className={`min-h-[54px] rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold cursor-pointer ${
                  highContrast
                    ? "border-[var(--accent)] bg-[var(--bg-accent-soft)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-app)]"
                }`}
              >
                High-Contrast / Low-Stimulation: {highContrast ? "On" : "Off"}
              </button>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4">
                <label
                  htmlFor="onboard-speed"
                  className="mb-1 block text-sm font-bold text-[var(--text-primary)]"
                >
                  Reading Speed: {speechRate.toFixed(2)}x
                </label>
                <input
                  id="onboard-speed"
                  type="range"
                  min={0.7}
                  max={1.2}
                  step={0.05}
                  value={speechRate}
                  onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
                  className="h-3 w-full cursor-pointer accent-[var(--accent)]"
                />
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="inline-flex min-h-[52px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-app)] px-5 py-2 text-sm font-bold text-[var(--text-primary)] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back</span>
            </button>
          ) : (
            <span />
          )}

          {step < 2 ? (
            <button
              type="button"
              disabled={step === 0 && !name.trim()}
              onClick={() => setStep((s) => s + 1)}
              className="inline-flex min-h-[56px] items-center gap-2 rounded-full bg-[var(--emerald-deep)] px-6 py-3 text-base font-bold text-white disabled:opacity-45 cursor-pointer"
            >
              <span>Next Step</span>
              <ArrowRight className="h-4 w-4 text-[#8CE052]" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              disabled={saving || !name.trim()}
              onClick={handleFinish}
              className="inline-flex min-h-[56px] items-center gap-2 rounded-full bg-[var(--lime-cta)] px-6 py-3 text-base font-bold text-[var(--lime-cta-text)] disabled:opacity-45 cursor-pointer"
            >
              <Check className="h-5 w-5" aria-hidden="true" />
              <span>{saving ? "Creating..." : "Start Level 1"}</span>
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
