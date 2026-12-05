"use client";

import React, { useState } from "react";
import { Camera, Cloud, LogOut, ShieldCheck } from "lucide-react";
import { SafePhoto } from "@/components/ui/SafePhoto";
import {
  computeLevelProgress,
  getLevelTitle,
} from "@/services/curriculum/progressionEngine";
import type { LearnerProfile } from "@/types";

interface MyProfileViewProps {
  learner: LearnerProfile;
  email?: string;
  cloudConfigured: boolean;
  onUpdateProfile: (
    learnerId: string,
    patch: Partial<Pick<LearnerProfile, "name" | "supportNote">>
  ) => void;
  onUploadAvatar: (learnerId: string, file: File) => Promise<string>;
  onSignOut: () => void;
}

export function MyProfileView({
  learner,
  email,
  cloudConfigured,
  onUpdateProfile,
  onUploadAvatar,
  onSignOut,
}: MyProfileViewProps) {
  const [uploadNote, setUploadNote] = useState<string | null>(null);
  const progress = computeLevelProgress(learner);

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadNote("Compressing and saving your photo...");
    try {
      await onUploadAvatar(learner.id, file);
      setUploadNote("Profile photo saved.");
    } catch {
      setUploadNote("Could not process photo. Please try another image.");
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8 pb-28 md:pb-12 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1 text-xs font-bold text-[var(--accent)]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Private Personal Profile</span>
          </span>
          <h1 className="font-editorial mt-2 text-3xl font-semibold text-[var(--text-primary)]">
            {learner.name}&apos;s{" "}
            <span className="italic text-[var(--accent)]">Learning</span>{" "}
            Profile
          </h1>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold ${
            cloudConfigured
              ? "bg-[var(--success-bg)] text-[var(--success-text)]"
              : "bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)]"
          }`}
        >
          <Cloud className="h-4 w-4" aria-hidden="true" />
          <span>
            {cloudConfigured ? "Cloud Sync Active" : "Local Mode Active"}
          </span>
        </span>
      </div>

      <section className="liquid-glass rounded-[28px] bg-[var(--bg-surface)] p-6 shadow-sm">
        <div className="flex flex-col items-center gap-6 sm:flex-row">
          <div className="flex flex-col items-center gap-3">
            <div className="h-28 w-28 overflow-hidden rounded-full border-4 border-[var(--accent)]">
              <SafePhoto
                src={learner.avatarUrl}
                alt={learner.name}
                fallbackLabel={learner.initials}
                className="h-full w-full object-cover"
                roundedClassName="rounded-full"
              />
            </div>

            <label className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[var(--emerald-deep)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--emerald-mid)] cursor-pointer">
              <Camera className="h-4 w-4 text-[#8CE052]" aria-hidden="true" />
              <span>Change Photo</span>
              <input
                type="file"
                accept="image/*"
                capture="user"
                onChange={handlePhotoChange}
                className="sr-only"
              />
            </label>
          </div>

          <div className="flex flex-1 flex-col gap-3 w-full">
            <div>
              <label
                htmlFor="my-profile-name"
                className="mb-1 block text-xs font-bold uppercase text-[var(--text-secondary)]"
              >
                Your Name
              </label>
              <input
                id="my-profile-name"
                type="text"
                value={learner.name}
                onChange={(e) =>
                  onUpdateProfile(learner.id, { name: e.target.value })
                }
                className="min-h-[52px] w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-app)] px-4 text-base font-bold text-[var(--text-primary)]"
              />
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-3.5">
                <p className="text-xs font-bold uppercase text-[var(--text-secondary)]">
                  Current Level
                </p>
                <p className="mt-0.5 text-base font-bold text-[var(--accent)]">
                  Level {learner.currentLevel} &bull;{" "}
                  {getLevelTitle(learner.currentLevel)}
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-3.5">
                <p className="text-xs font-bold uppercase text-[var(--text-secondary)]">
                  Active Semester
                </p>
                <p className="mt-0.5 text-base font-bold text-[var(--text-primary)]">
                  {learner.academicSemester} ({progress.percent}% level done)
                </p>
              </div>
            </div>

            {email && (
              <p className="text-xs font-semibold text-[var(--text-secondary)]">
                Account Email: {email}
              </p>
            )}
          </div>
        </div>

        {uploadNote && (
          <p
            role="status"
            className="mt-4 rounded-2xl border border-[var(--success-border)] bg-[var(--success-bg)] px-4 py-2.5 text-sm text-[var(--success-text)]"
          >
            {uploadNote}
          </p>
        )}

        <div className="mt-6 flex justify-end border-t border-[var(--border-subtle)] pt-4">
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex min-h-[52px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-app)] px-5 py-2.5 text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </section>
    </main>
  );
}
