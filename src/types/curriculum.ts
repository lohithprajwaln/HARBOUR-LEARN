export type ModuleId = "communication" | "literacy" | "numeracy" | "routines";

export type ActivityType =
  | "choice"
  | "phonics"
  | "numeracy-compare"
  | "routine-checklist"
  | "breathing-checkin"
  | "spoken-checkin";

export type IllustrationKey =
  | "emotion-calm"
  | "emotion-happy"
  | "emotion-tired"
  | "emotion-frustrated"
  | "emotion-proud"
  | "request-break"
  | "request-help"
  | "request-water"
  | "polite-thanks"
  | "phonics-letter"
  | "word-book"
  | "word-sun"
  | "word-cup"
  | "word-bag"
  | "word-coat"
  | "word-bus"
  | "sentence-scene"
  | "counting-items"
  | "compare-trays"
  | "clock-face"
  | "coins-set"
  | "routine-morning"
  | "routine-teeth"
  | "routine-clothes"
  | "routine-breakfast"
  | "routine-pack"
  | "routine-water"
  | "routine-notebook"
  | "routine-lunch"
  | "routine-breathing"
  | "checkin-feelings";

export interface VisualMeta {
  count?: number;
  secondaryCount?: number;
  itemKind?: "apple" | "star" | "pencil" | "cup";
  clockHour?: number;
  clockMinute?: number;
  coins?: number[];
  letter?: string;
  letterWord?: string;
  sentenceParts?: [string, string];
  emotion?: "calm" | "happy" | "tired" | "frustrated" | "proud";
  breathSeconds?: number;
}

export interface ActivityOption {
  id: string;
  label: string;
  spokenLabel?: string;
  illustration?: IllustrationKey;
  visualBadge?: string;
  isTarget: boolean;
  supportiveHint?: string;
  feedbackText: string;
}

export interface RoutineChecklistItem {
  id: string;
  label: string;
  spokenText: string;
  illustration: IllustrationKey;
}

export interface ActivityStep {
  id: string;
  type: ActivityType;
  prompt: string;
  spokenPrompt: string;
  instructionNote?: string;
  hint: string;
  illustration: IllustrationKey;
  photoUrl?: string;
  photoAlt?: string;
  visualMeta?: VisualMeta;
  options?: ActivityOption[];
  checklistItems?: RoutineChecklistItem[];
  acceptedKeywords?: string[];
}

export interface Lesson {
  id: string;
  moduleId: ModuleId;
  levelNumber: number;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  isRoutine?: boolean;
  heroPhotoUrl?: string;
  steps: ActivityStep[];
}

export interface LearningModule {
  id: ModuleId;
  title: string;
  shortDescription: string;
  iconName: "MessageCircleHeart" | "BookOpenText" | "Calculator" | "ListChecks";
  lessons: Lesson[];
}

export interface StudyVideo {
  id: string;
  youtubeId: string;
  title: string;
  channelTitle: string;
  durationLabel: string;
  thumbnailUrl: string;
  topicId: string;
  moduleId: ModuleId;
  source: "youtube-api" | "curated-fallback";
}

export interface SupportGuide {
  id: string;
  name: string;
  role: string;
  experience: string;
  specialtyModule: ModuleId;
  photoUrl: string;
  voiceGender: "female" | "male";
  voiceRate: number;
  voicePitch: number;
  sampleGreeting: string;
}
