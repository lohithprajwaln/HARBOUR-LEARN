import type { SupportGuide } from "@/types";
import { MEDIA_PHOTOS } from "./media";

export const SUPPORT_TEAM: SupportGuide[] = [
  {
    id: "guide-elena",
    name: "Elena Vance",
    role: "Speech Guide",
    experience: "11 yrs",
    specialtyModule: "communication",
    photoUrl: MEDIA_PHOTOS.guideElena,
    voiceGender: "female",
    voiceRate: 0.92,
    voicePitch: 1.05,
    sampleGreeting: "Hello, I am Elena. Let us practice calm words.",
  },
  {
    id: "guide-marcus",
    name: "Marcus Bennett",
    role: "Learning Guide",
    experience: "9 yrs",
    specialtyModule: "literacy",
    photoUrl: MEDIA_PHOTOS.guideMarcus,
    voiceGender: "male",
    voiceRate: 0.92,
    voicePitch: 0.85,
    sampleGreeting: "Hi, I am Marcus. Every step builds confidence.",
  },
  {
    id: "guide-priya",
    name: "Priya Nair",
    role: "Life Skills Guide",
    experience: "8 yrs",
    specialtyModule: "routines",
    photoUrl: MEDIA_PHOTOS.guidePriya,
    voiceGender: "female",
    voiceRate: 0.92,
    voicePitch: 1.05,
    sampleGreeting: "Welcome back. I am Priya. Take one calm step.",
  },
];
