import type { LearningModule } from "@/types";
import { MEDIA_PHOTOS } from "../media";

export const COMMUNICATION_MODULE: LearningModule = {
  id: "communication",
  title: "Everyday Communication & Emotions",
  shortDescription:
    "Identify feelings through real human expressions and practice polite everyday requests.",
  iconName: "MessageCircleHeart",
  lessons: [
    {
      id: "comm-feelings-1",
      moduleId: "communication",
      levelNumber: 1,
      title: "Understanding Feelings",
      subtitle: "Notice facial cues and name common feelings",
      estimatedMinutes: 4,
      heroPhotoUrl: MEDIA_PHOTOS.emotionCalm,
      steps: [
        {
          id: "comm-f-1",
          type: "choice",
          prompt:
            "Look at this person's relaxed shoulders and gentle smile. How do they feel?",
          spokenPrompt:
            "Look at this person's relaxed shoulders and gentle smile. How do they feel?",
          hint: "Their breathing is slow and their face looks peaceful.",
          illustration: "emotion-calm",
          photoUrl: MEDIA_PHOTOS.emotionCalm,
          photoAlt: "Portrait of a woman with a calm, peaceful expression",
          visualMeta: { emotion: "calm" },
          options: [
            {
              id: "opt-calm",
              label: "Calm",
              isTarget: true,
              feedbackText:
                "Yes, calm. A peaceful face and relaxed body show calm.",
            },
            {
              id: "opt-frustrated",
              label: "Frustrated",
              isTarget: false,
              supportiveHint:
                "When someone is frustrated, their brow often tightens. Notice the soft, relaxed expression here.",
              feedbackText: "",
            },
            {
              id: "opt-tired",
              label: "Tired",
              isTarget: false,
              supportiveHint:
                "Look at their eyes—they are open and peaceful, not sleepy.",
              feedbackText: "",
            },
          ],
        },
        {
          id: "comm-f-2",
          type: "choice",
          prompt:
            "Look closely at this quiet, low-energy expression. Which feeling fits best?",
          spokenPrompt:
            "Look closely at this quiet, low-energy expression. Which feeling fits best?",
          hint: "When our body needs rest, our eyes feel heavy and quiet.",
          illustration: "emotion-tired",
          photoUrl: MEDIA_PHOTOS.emotionTired,
          photoAlt: "Portrait of a man with a quiet, tired expression",
          visualMeta: { emotion: "tired" },
          options: [
            {
              id: "opt-happy",
              label: "Excited",
              isTarget: false,
              supportiveHint:
                "Look at the quiet, resting expression. That usually means they need rest.",
              feedbackText: "",
            },
            {
              id: "opt-tired-2",
              label: "Tired",
              isTarget: true,
              feedbackText:
                "That is right—tired. Taking a quiet rest helps when we feel tired.",
            },
            {
              id: "opt-proud",
              label: "Proud",
              isTarget: false,
              supportiveHint:
                "They look ready for rest rather than celebrating. Which word means needing sleep?",
              feedbackText: "",
            },
          ],
        },
        {
          id: "comm-f-3",
          type: "choice",
          prompt:
            "A shoelace is tangled and their eyebrows are pulled together. Which feeling fits best?",
          spokenPrompt:
            "A shoelace is tangled and their eyebrows are pulled together. Which feeling fits best?",
          hint: "When something feels tricky or stuck, we can feel frustrated.",
          illustration: "emotion-frustrated",
          photoUrl: MEDIA_PHOTOS.emotionFrustrated,
          photoAlt: "Portrait of a person showing slight tension and frustration",
          visualMeta: { emotion: "frustrated" },
          options: [
            {
              id: "opt-frustrated-3",
              label: "Frustrated",
              isTarget: true,
              feedbackText:
                "Yes, frustrated. When we feel frustrated, we can pause, breathe, or ask for help.",
            },
            {
              id: "opt-calm-3",
              label: "Calm",
              isTarget: false,
              supportiveHint:
                "Notice the tight eyebrows and serious look. That feels tricky, not calm.",
              feedbackText: "",
            },
            {
              id: "opt-happy-3",
              label: "Happy",
              isTarget: false,
              supportiveHint:
                "Look at the serious expression. Which feeling means annoyed when something is hard?",
              feedbackText: "",
            },
          ],
        },
        {
          id: "comm-f-4",
          type: "spoken-checkin",
          prompt:
            "Check-in: How are you feeling right now? You may speak or tap one.",
          spokenPrompt:
            "Check-in: How are you feeling right now? You may speak or tap a card.",
          instructionNote: "Every feeling is welcome here.",
          hint: "Tap whichever card feels closest, or use the microphone to say how you feel.",
          illustration: "checkin-feelings",
          photoUrl: MEDIA_PHOTOS.emotionHappy,
          photoAlt: "Warm portrait of a smiling person",
          acceptedKeywords: [
            "calm",
            "good",
            "happy",
            "tired",
            "okay",
            "ready",
            "break",
          ],
          options: [
            {
              id: "checkin-calm",
              label: "Calm and steady",
              isTarget: true,
              feedbackText:
                "Thank you for checking in. Calm and steady is a great place to be.",
            },
            {
              id: "checkin-ready",
              label: "Happy and ready",
              isTarget: true,
              feedbackText:
                "Thank you for sharing. Glad you are feeling ready today.",
            },
            {
              id: "checkin-tired",
              label: "A little tired",
              isTarget: true,
              feedbackText:
                "Thank you for letting us know. Take all the time you need.",
            },
            {
              id: "checkin-quiet",
              label: "Need a quiet pace",
              isTarget: true,
              feedbackText:
                "Thank you for speaking up. We will keep things gentle and unhurried.",
            },
          ],
        },
      ],
    },
    {
      id: "comm-requests-1",
      moduleId: "communication",
      levelNumber: 2,
      title: "Polite Requests & Asking for Help",
      subtitle: "Clear words for everyday needs and boundaries",
      estimatedMinutes: 4,
      heroPhotoUrl: MEDIA_PHOTOS.askingHelp,
      steps: [
        {
          id: "comm-r-1",
          type: "choice",
          prompt:
            "The room feels too loud and you need a quiet minute. What can you say?",
          spokenPrompt:
            "The room feels too loud and you need a quiet minute. What can you say?",
          hint: "Choose a calm, polite sentence that tells someone what you need.",
          illustration: "request-break",
          photoUrl: MEDIA_PHOTOS.askingHelp,
          photoAlt: "Two people collaborating calmly at a table",
          options: [
            {
              id: "req-break-1",
              label: "May I take a short break, please?",
              isTarget: true,
              feedbackText:
                "Wonderful choice. Asking politely for a break helps people understand your needs.",
            },
            {
              id: "req-break-2",
              label: "Walk out without telling anyone",
              isTarget: false,
              supportiveHint:
                "Telling a teacher or family member first keeps everyone safe and clear.",
              feedbackText: "",
            },
            {
              id: "req-break-3",
              label: "Cover your ears and stay uncomfortable",
              isTarget: false,
              supportiveHint:
                "You never have to stay uncomfortable when you can calmly ask for a break.",
              feedbackText: "",
            },
          ],
        },
        {
          id: "comm-r-2",
          type: "choice",
          prompt:
            "A heavy box is too hard to lift alone. What is a helpful way to ask?",
          spokenPrompt:
            "A heavy box is too hard to lift alone. What is a helpful way to ask?",
          hint: "Look for the sentence that uses 'please' and asks for help clearly.",
          illustration: "request-help",
          photoUrl: MEDIA_PHOTOS.askingHelp,
          photoAlt: "Two learners working together supportively",
          options: [
            {
              id: "req-help-1",
              label: "Leave it in the hallway",
              isTarget: false,
              supportiveHint:
                "It is much safer and clearer to ask someone nearby to lend a hand.",
              feedbackText: "",
            },
            {
              id: "req-help-2",
              label: "Could you please help me lift this?",
              isTarget: true,
              feedbackText:
                "Great job. Clear, polite words make it easy for someone to help right away.",
            },
            {
              id: "req-help-3",
              label: "Try to carry it while straining",
              isTarget: false,
              supportiveHint:
                "Asking for help protects your back and is always a smart choice.",
              feedbackText: "",
            },
          ],
        },
        {
          id: "comm-r-3",
          type: "choice",
          prompt:
            "Someone hands you a glass of water you asked for. How do you respond?",
          spokenPrompt:
            "Someone hands you a glass of water you asked for. How do you respond?",
          hint: "Think of the two kind words we say when someone helps us.",
          illustration: "polite-thanks",
          photoUrl: MEDIA_PHOTOS.politeThanks,
          photoAlt: "Friends sharing a warm, respectful conversation outdoors",
          options: [
            {
              id: "req-thanks-1",
              label: "Thank you very much.",
              isTarget: true,
              feedbackText:
                "Kind and respectful—'Thank you very much' works everywhere.",
            },
            {
              id: "req-thanks-2",
              label: "Say nothing and look away",
              isTarget: false,
              supportiveHint:
                "A simple thank you lets the other person know you appreciated their help.",
              feedbackText: "",
            },
            {
              id: "req-thanks-3",
              label: "I already knew that.",
              isTarget: false,
              supportiveHint:
                "That phrase doesn't match receiving a glass of water. Try the polite thank-you.",
              feedbackText: "",
            },
          ],
        },
      ],
    },
    {
      id: "comm-daily-2",
      moduleId: "communication",
      levelNumber: 3,
      title: "Greeting & Listening Cues",
      subtitle: "Friendly greetings and active listening in daily life",
      estimatedMinutes: 3,
      heroPhotoUrl: MEDIA_PHOTOS.politeThanks,
      steps: [
        {
          id: "comm-d-1",
          type: "choice",
          prompt:
            "You arrive at morning class and see your teacher. What is a warm greeting?",
          spokenPrompt:
            "You arrive at morning class and see your teacher. What is a warm greeting?",
          hint: "A simple hello or good morning starts the day clearly.",
          illustration: "emotion-happy",
          photoUrl: MEDIA_PHOTOS.emotionHappy,
          photoAlt: "Friendly smiling portrait",
          options: [
            {
              id: "greet-1",
              label: "Good morning. How are you?",
              isTarget: true,
              feedbackText: "Warm and clear—saying good morning welcomes everyone.",
            },
            {
              id: "greet-2",
              label: "Where is my lunch right now?",
              isTarget: false,
              supportiveHint:
                "Greeting someone first before asking a question feels much friendlier.",
              feedbackText: "",
            },
            {
              id: "greet-3",
              label: "Turn around without speaking",
              isTarget: false,
              supportiveHint:
                "A gentle nod or 'Good morning' lets people know you arrived safely.",
              feedbackText: "",
            },
          ],
        },
        {
          id: "comm-d-2",
          type: "choice",
          prompt:
            "Someone speaks too fast and you missed a word. What can you say?",
          spokenPrompt:
            "Someone speaks too fast and you missed a word. What can you say?",
          hint: "Asking someone to repeat slowly helps everyone understand.",
          illustration: "request-help",
          options: [
            {
              id: "listen-1",
              label: "Could you please say that one more time slowly?",
              isTarget: true,
              feedbackText:
                "Excellent self-advocacy! Asking clearly helps people slow down.",
            },
            {
              id: "listen-2",
              label: "Guess what they meant",
              isTarget: false,
              supportiveHint:
                "It is always okay to ask someone to repeat politely.",
              feedbackText: "",
            },
          ],
        },
      ],
    },
  ],
};
