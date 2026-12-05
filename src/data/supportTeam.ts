import type { SupportGuide } from "@/types";
import { MEDIA_PHOTOS } from "./media";

export const SUPPORT_TEAM: SupportGuide[] = [
  {
    id: "guide-elena",
    name: "Elena Vance, M.S.",
    role: "Speech & Communication Therapist",
    experience: "11 Years Experience",
    specialtyModule: "communication",
    photoUrl: MEDIA_PHOTOS.guideElena,
    voiceRate: 0.85,
    voicePitch: 1.05,
    sampleGreeting:
      "Hello, I am Elena. Take a calm breath, and let us practice everyday words together at your own pace.",
  },
  {
    id: "guide-marcus",
    name: "Marcus Bennett, M.Ed.",
    role: "Special Education Specialist",
    experience: "9 Years Experience",
    specialtyModule: "literacy",
    photoUrl: MEDIA_PHOTOS.guideMarcus,
    voiceRate: 0.9,
    voicePitch: 0.92,
    sampleGreeting:
      "Hi there, I am Marcus. Every letter sound and daily number you practice builds real confidence.",
  },
  {
    id: "guide-priya",
    name: "Priya Nair, OTR/L",
    role: "Daily Living & Routines Mentor",
    experience: "8 Years Experience",
    specialtyModule: "routines",
    photoUrl: MEDIA_PHOTOS.guidePriya,
    voiceRate: 0.88,
    voicePitch: 1.02,
    sampleGreeting:
      "Welcome back. I am Priya. Let us walk through one calm routine step at a time.",
  },
];
