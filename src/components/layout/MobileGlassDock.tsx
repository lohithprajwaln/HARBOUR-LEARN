"use client";

import React from "react";
import { BookOpenCheck, Home, Users, Video } from "lucide-react";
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
    { id: "videos", label: "Videos", icon: Video },
    { id: "profiles", label: "Profile", icon: Users },
  ];

  return (
    <nav
      aria-label="Mobile navigation dock"
      className="liquid-glass fixed inset-x-4 bottom-3 z-40 rounded-3xl px-2 py-2 md:hidden mb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-4 gap-1.5">
        {items.map((item) => {
          const Icon = item.icon;
          const isCurrent = currentView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isCurrent ? "page" : undefined}
              className={`flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-2xl px-2 py-1.5 text-xs font-bold cursor-pointer ${
                isCurrent
                  ? "bg-[var(--emerald-deep)] text-white"
                  : "text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]/70"
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden={true} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
