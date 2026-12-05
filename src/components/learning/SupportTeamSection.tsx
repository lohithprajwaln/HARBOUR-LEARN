"use client";

import React from "react";
import { ArrowRight, Check, Volume2 } from "lucide-react";
import { SafePhoto } from "@/components/ui/SafePhoto";
import { SUPPORT_TEAM } from "@/data/supportTeam";
import type { ModuleId, SupportGuide } from "@/types";

interface SupportTeamSectionProps {
  activeGuideId?: string;
  onReadInGuideVoice: (guide: SupportGuide) => void;
  onAssignFocus: (guide: SupportGuide, moduleId: ModuleId) => void;
}

export function SupportTeamSection({
  activeGuideId,
  onReadInGuideVoice,
  onAssignFocus,
}: SupportTeamSectionProps) {
  return (
    <section
      aria-label="Your Support and Learning Guides"
      className="rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/55 p-6 sm:p-10"
    >
      <div className="mb-6 text-center">
        <span className="inline-block rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-1.5 text-xs font-bold text-[var(--accent)]">
          Support Team
        </span>
        <h2 className="font-editorial mt-3 text-3xl font-semibold text-[var(--text-primary)] sm:text-4xl">
          Your Support &amp;{" "}
          <span className="italic text-[var(--accent)]">Learning</span> Guides
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-base text-[var(--text-secondary)]">
          Listen to calm instructions in your chosen guide&apos;s pacing or jump
          directly into their focus area.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {SUPPORT_TEAM.map((guide) => {
          const isSelected = activeGuideId === guide.id;
          return (
            <article
              key={guide.id}
              className={`flex flex-col justify-between overflow-hidden rounded-3xl border bg-[var(--bg-surface)] shadow-sm ${
                isSelected
                  ? "border-2 border-[var(--accent)]"
                  : "border-[var(--border-subtle)]"
              }`}
            >
              <div className="relative h-60 w-full overflow-hidden bg-[var(--bg-subtle)]">
                <SafePhoto
                  src={guide.photoUrl}
                  alt={`${guide.name}, ${guide.role}`}
                  fallbackLabel={guide.name}
                  className="h-full w-full object-cover object-top"
                  roundedClassName="rounded-none"
                />
                {isSelected && (
                  <span className="liquid-glass absolute top-3 right-3 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold text-[var(--text-primary)]">
                    <Check className="h-3.5 w-3.5 text-[#2C7A4B]" aria-hidden="true" />
                    Active Voice
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                <div>
                  <h3 className="text-lg font-bold text-[var(--text-primary)]">
                    {guide.name}
                  </h3>
                  <p className="text-sm font-semibold text-[var(--accent)]">
                    {guide.role}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {guide.experience}
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => onReadInGuideVoice(guide)}
                    className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-app)] px-4 py-2.5 text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-accent-soft)] cursor-pointer"
                  >
                    <Volume2 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                    <span>Read Instructions in Their Voice</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onAssignFocus(guide, guide.specialtyModule)}
                    className="inline-flex min-h-[52px] items-center justify-between rounded-full bg-[var(--emerald-deep)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--emerald-mid)] cursor-pointer"
                  >
                    <span>Assign Focus</span>
                    <ArrowRight className="h-4 w-4 text-[#8CE052]" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
