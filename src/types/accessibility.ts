export type SensoryTheme = "calm" | "pastel" | "high-contrast";

export type FontScale = "standard" | "large" | "extra-large";

export type VoiceGender = "female" | "male";

export interface AccessibilitySettings {
  theme: SensoryTheme;
  fontScale: FontScale;
  reducedMotion: boolean;
  autoRead: boolean;
  speechRate: number;
  speechPitch: number;
  voiceCommandsEnabled: boolean;
  activeGuideId?: string;
  activeVoiceGender?: VoiceGender;
}

export const DEFAULT_ACCESSIBILITY_SETTINGS: AccessibilitySettings = {
  theme: "calm",
  fontScale: "standard",
  reducedMotion: false,
  autoRead: false,
  speechRate: 0.92,
  speechPitch: 1.05,
  voiceCommandsEnabled: true,
  activeGuideId: "guide-elena",
  activeVoiceGender: "female",
};
