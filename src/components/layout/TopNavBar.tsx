"use client";

import React from "react";
import {
  ArrowRight,
  HelpCircle,
  Leaf,
  SlidersHorizontal,
} from "lucide-react";
import { SafePhoto } from "@/components/ui/SafePhoto";
import type { LearnerProfile } from "@/types";

export type AppView =
  | "home"
  | "learn"
  | "games"
  | "videos"
  | "profiles"
  | "educator";

interface TopNavBarProps {
  activeLearner: LearnerProfile;
  currentView: AppView;
  isComfortOpen: boolean;
  onNavigate: (view: AppView) => void;
  onStartTodaySession: () => void;
  onHelpRepeat: () => void;
  onToggleComfort: () => void;
}

const NAV_PILLS: { id: AppView; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "learn", label: "Learn" },
  { id: "games", label: "Games" },
  { id: "videos", label: "Videos" },
  { id: "profiles", label: "Profile" },
];

export function TopNavBar({
  activeLearner,
  currentView,
  isComfortOpen,
  onNavigate,
  onStartTodaySession,
  onHelpRepeat,
  onToggleComfort,
}: TopNavBarProps) {
  return (
    <header className="sticky top-0 z-30 w-full max-w-full box-border border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/92 backdrop-blur-md pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
        {/* Left: Brand + Help */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="inline-flex min-h-[50px] items-center gap-2 rounded-full px-2 py-1 text-left hover:bg-[var(--bg-subtle)] cursor-pointer"
            aria-label="HarborLearn Home"
          >
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--emerald-deep)] text-[var(--lime-cta)]">
              <Leaf className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-editorial text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)] truncate">
              Harbor<span className="italic text-[var(--accent)]">Learn</span>
            </span>
          </button>

          <button
            type="button"
            onClick={onHelpRepeat}
            className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-app)] px-3.5 py-2 text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-accent-soft)] cursor-pointer"
            aria-label="Help and Repeat"
          >
            <HelpCircle className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <span className="hidden sm:inline">Help</span>
          </button>
        </div>

        {/* Center: Clean 5-Item Pill Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1.5"
        >
          {NAV_PILLS.map((pill) => {
            const isActive = currentView === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => onNavigate(pill.id)}
                aria-current={isActive ? "page" : undefined}
                className={`min-h-[44px] rounded-full px-4 py-2 text-sm font-bold cursor-pointer ${
                  isActive
                    ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Comfort + Avatar + Start Practice */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleComfort}
            aria-expanded={isComfortOpen}
            aria-label="Open Comfort, Voice, and Educator Drawer"
            className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3.5 py-2 text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <SlidersHorizontal className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <span className="hidden sm:inline">Comfort</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("profiles")}
            aria-label={`${activeLearner.name} profile`}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-app)] pl-1 pr-3 py-1 text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <SafePhoto
              src={activeLearner.avatarUrl}
              alt={activeLearner.name}
              fallbackLabel={activeLearner.initials}
              className="h-9 w-9 object-cover"
              roundedClassName="rounded-full"
            />
            <span className="hidden lg:inline max-w-[88px] truncate">
              {activeLearner.name.split(" ")[0]}
            </span>
          </button>

          <button
            type="button"
            onClick={onStartTodaySession}
            className="hidden sm:inline-flex min-h-[50px] items-center gap-2 rounded-full bg-[var(--emerald-deep)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--emerald-mid)] cursor-pointer"
          >
            <span>Start Practice</span>
            <ArrowRight className="h-4 w-4 text-[var(--lime-cta)]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
