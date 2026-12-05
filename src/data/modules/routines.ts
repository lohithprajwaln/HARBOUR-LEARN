import type { LearningModule } from "@/types";
import { MEDIA_PHOTOS } from "../media";

export const ROUTINES_MODULE: LearningModule = {
  id: "routines",
  title: "Step-by-Step Life Skills Routines",
  shortDescription:
    "Follow clear daily checklists for mornings, packing a bag, and calm breathing.",
  iconName: "ListChecks",
  lessons: [
    {
      id: "routine-morning-1",
      moduleId: "routines",
      levelNumber: 1,
      title: "Getting Ready for the Day",
      subtitle: "Move steadily through morning care steps",
      estimatedMinutes: 4,
      isRoutine: true,
      heroPhotoUrl: MEDIA_PHOTOS.morningRoutine,
      steps: [
        {
          id: "rout-m-1",
          type: "routine-checklist",
          prompt:
            "Tap each morning care step as you practice or complete it.",
          spokenPrompt:
            "Tap each morning care step as you practice or complete it.",
          instructionNote: "Take one step at a time.",
          hint: "Tap each card until all three steps have a checkmark.",
          illustration: "routine-morning",
          photoUrl: MEDIA_PHOTOS.morningRoutine,
          photoAlt: "Calm, bright morning self-care setup",
          checklistItems: [
            {
              id: "m-wash",
              label: "1. Wash face with cool water",
              spokenText: "Step 1: Wash face with cool water.",
              illustration: "routine-morning",
            },
            {
              id: "m-teeth",
              label: "2. Brush teeth gently",
              spokenText: "Step 2: Brush teeth gently.",
              illustration: "routine-teeth",
            },
            {
              id: "m-clothes",
              label: "3. Put on clean clothes",
              spokenText: "Step 3: Put on clean clothes.",
              illustration: "routine-clothes",
            },
          ],
        },
        {
          id: "rout-m-2",
          type: "choice",
          prompt:
            "Before stepping outside, it feels chilly. What helps you stay warm?",
          spokenPrompt:
            "Before stepping outside, it feels chilly. What helps you stay warm?",
          hint: "Pick the item we wear over our shirt when the air is cool.",
          illustration: "word-coat",
          options: [
            {
              id: "coat-yes",
              label: "Put on a warm coat",
              isTarget: true,
              feedbackText:
                "Smart choice—putting on a warm coat keeps you comfortable.",
            },
            {
              id: "coat-no-1",
              label: "Leave your shoes by the door",
              isTarget: false,
              supportiveHint:
                "We need shoes and a warm layer outside. Look for the warm item.",
              feedbackText: "",
            },
            {
              id: "coat-no-2",
              label: "Carry a pillow outside",
              isTarget: false,
              supportiveHint:
                "A pillow stays on the bed. What do we wear outdoors in cool weather?",
              feedbackText: "",
            },
          ],
        },
        {
          id: "rout-m-3",
          type: "routine-checklist",
          prompt: "Finish the morning routine with these final two steps.",
          spokenPrompt:
            "Finish the morning routine with these final two steps.",
          hint: "Tap both cards when ready.",
          illustration: "routine-breakfast",
          checklistItems: [
            {
              id: "m-breakfast",
              label: "1. Eat breakfast and drink water",
              spokenText: "Step 1: Eat breakfast and drink water.",
              illustration: "routine-breakfast",
            },
            {
              id: "m-shoes",
              label: "2. Put on shoes and head out calmly",
              spokenText: "Step 2: Put on shoes and head out calmly.",
              illustration: "word-bus",
            },
          ],
        },
      ],
    },
    {
      id: "routine-packbag-1",
      moduleId: "routines",
      levelNumber: 2,
      title: "Packing My Bag",
      subtitle: "Check important items before leaving home",
      estimatedMinutes: 3,
      isRoutine: true,
      heroPhotoUrl: MEDIA_PHOTOS.packingBag,
      steps: [
        {
          id: "rout-p-1",
          type: "routine-checklist",
          prompt: "Check each item to pack into your bag.",
          spokenPrompt: "Check each item to pack into your bag.",
          instructionNote: "Tap each item as you verify it.",
          hint: "Check off all three items to continue.",
          illustration: "routine-pack",
          photoUrl: MEDIA_PHOTOS.packingBag,
          photoAlt: "Organized backpack ready to be packed",
          checklistItems: [
            {
              id: "pack-water",
              label: "1. Closed water bottle",
              spokenText: "Step 1: Closed water bottle.",
              illustration: "routine-water",
            },
            {
              id: "pack-notebook",
              label: "2. Notebook and pen",
              spokenText: "Step 2: Notebook and pen.",
              illustration: "routine-notebook",
            },
            {
              id: "pack-lunch",
              label: "3. Lunch box",
              spokenText: "Step 3: Lunch box.",
              illustration: "routine-lunch",
            },
          ],
        },
        {
          id: "rout-p-2",
          type: "choice",
          prompt:
            "How should you pack your water bottle so your notebook stays dry?",
          spokenPrompt:
            "How should you pack your water bottle so your notebook stays dry?",
          hint: "Think about keeping the lid tight and separating liquids from paper.",
          illustration: "routine-water",
          options: [
            {
              id: "water-safe",
              label:
                "Close the lid tightly and place it in the side pocket",
              isTarget: true,
              feedbackText:
                "Great thinking! Closing the lid and using the side pocket keeps your notebook dry.",
            },
            {
              id: "water-loose",
              label: "Leave the lid loose on top of the notebook",
              isTarget: false,
              supportiveHint:
                "Water could spill on your pages. Which option keeps papers dry?",
              feedbackText: "",
            },
          ],
        },
      ],
    },
    {
      id: "routine-breathing-1",
      moduleId: "routines",
      levelNumber: 3,
      title: "Calm Breathing Check-In",
      subtitle: "A slow, steady 4-count pause to settle your body",
      estimatedMinutes: 3,
      isRoutine: true,
      heroPhotoUrl: MEDIA_PHOTOS.heroScenic,
      steps: [
        {
          id: "rout-b-1",
          type: "breathing-checkin",
          prompt:
            "Take one slow 4-count breath in, pause, and breathe out gently.",
          spokenPrompt:
            "Take one slow 4-count breath in, pause, and breathe out gently.",
          instructionNote: "Use the guided timer or go at your own pace.",
          hint: "Press 'Start Guided Breath' or press 'I Completed This Breath' whenever you feel ready.",
          illustration: "routine-breathing",
          photoUrl: MEDIA_PHOTOS.heroScenic,
          photoAlt: "Serene mountain lake mindfulness view",
          visualMeta: { breathSeconds: 4 },
        },
        {
          id: "rout-b-2",
          type: "spoken-checkin",
          prompt:
            "Notice your shoulders and hands. How does your body feel now?",
          spokenPrompt:
            "Notice your shoulders and hands. How does your body feel now?",
          hint: "You can speak aloud or tap the response that fits best.",
          illustration: "emotion-calm",
          photoUrl: MEDIA_PHOTOS.emotionCalm,
          photoAlt: "Calm smiling portrait",
          acceptedKeywords: [
            "calm",
            "better",
            "relaxed",
            "steady",
            "good",
            "okay",
          ],
          options: [
            {
              id: "b-calm",
              label: "Calmer and steadier",
              isTarget: true,
              feedbackText:
                "Glad to hear that. You can return to this check-in anytime.",
            },
            {
              id: "b-same",
              label: "About the same, ready to go on",
              isTarget: true,
              feedbackText:
                "That is completely okay. Thank you for taking a quiet pause.",
            },
            {
              id: "b-another",
              label: "I would like another quiet minute",
              isTarget: true,
              feedbackText: "Take all the time you need—there is no rush.",
            },
          ],
        },
      ],
    },
  ],
};
