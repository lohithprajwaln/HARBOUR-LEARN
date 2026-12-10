"use client";

import React from "react";
import { BookOpenCheck, Gamepad2, Home, User, Video } from "lucide-react";
import type { AppView } from "./TopNavBar";

interface MobileGlassDockProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
}

export function MobileGlassDock({
  currentView,
  onNavigate,
}: MobileGlassDockProps) {
  const items: {
    id: AppView;
    label: string;
    icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  }[] = [
    { id: "home", label: "Home", icon: Home },
    { id: "learn", label: "Learn", icon: BookOpenCheck },
    { id: "games", label: "Games", icon: Gamepad2 },
    { id: "videos", label: "Videos", icon: Video },
    { id: "profiles", label: "Profile", icon: User },
  ];

  return (
    <nav
      aria-label="Mobile navigation dock"
      className="liquid-glass fixed left-3 right-3 bottom-3 z-40 mx-auto max-w-md box-border rounded-3xl px-1.5 py-1.5 md:hidden mb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid w-full grid-cols-5 gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isCurrent = currentView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isCurrent ? "page" : undefined}
              className={`flex min-h-[54px] w-full flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 text-[11px] font-bold cursor-pointer ${
                isCurrent
                  ? "bg-[var(--emerald-deep)] text-white"
                  : "text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]/70"
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden={true} />
              <span className="truncate max-w-full">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
