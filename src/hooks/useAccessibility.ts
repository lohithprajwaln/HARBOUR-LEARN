"use client";

import { useEffect } from "react";
import type { AccessibilitySettings } from "@/types";

export function useAccessibility(settings: AccessibilitySettings): void {
  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.setAttribute("data-theme", settings.theme);
    root.setAttribute("data-font-scale", settings.fontScale);
    root.setAttribute("data-reduced-motion", settings.reducedMotion ? "true" : "false");
  }, [settings.fontScale, settings.reducedMotion, settings.theme]);
}
