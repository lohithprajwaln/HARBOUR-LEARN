export type SensoryTheme = "calm" | "pastel" | "high-contrast";

export type FontScale = "standard" | "large" | "extra-large";

export interface AccessibilitySettings {
  theme: SensoryTheme;
  fontScale: FontScale;
  reducedMotion: boolean;
  autoRead: boolean;
  speechRate: number;
  speechPitch: number;
  voiceCommandsEnabled: boolean;
  activeGuideId?: string;
}

export const DEFAULT_ACCESSIBILITY_SETTINGS: AccessibilitySettings = {
  theme: "calm",
  fontScale: "standard",
  reducedMotion: false,
  autoRead: false,
  speechRate: 0.9,
  speechPitch: 1.0,
  voiceCommandsEnabled: true,
  activeGuideId: "guide-elena",
};
