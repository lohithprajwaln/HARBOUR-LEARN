import type { LearningModule, Lesson, ModuleId } from "@/types";
import { COMMUNICATION_MODULE } from "./communication";
import { LITERACY_MODULE } from "./literacy";
import { NUMERACY_MODULE } from "./numeracy";
import { ROUTINES_MODULE } from "./routines";

export const LEARNING_MODULES: LearningModule[] = [
  COMMUNICATION_MODULE,
  LITERACY_MODULE,
  NUMERACY_MODULE,
  ROUTINES_MODULE,
];

export function getModuleById(id: ModuleId): LearningModule | undefined {
  return LEARNING_MODULES.find((m) => m.id === id);
}

export function getLessonById(lessonId: string): Lesson | undefined {
  for (const mod of LEARNING_MODULES) {
    const found = mod.lessons.find((lesson) => lesson.id === lessonId);
    if (found) return found;
  }
  return undefined;
}
