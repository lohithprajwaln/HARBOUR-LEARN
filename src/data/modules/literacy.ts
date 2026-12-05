import type { LearningModule } from "@/types";
import { MEDIA_PHOTOS } from "../media";

export const LITERACY_MODULE: LearningModule = {
  id: "literacy",
  title: "Foundational Literacy & Phonics",
  shortDescription:
    "Connect starting letter sounds, everyday words, and clear short sentences.",
  iconName: "BookOpenText",
  lessons: [
    {
      id: "lit-phonics-1",
      moduleId: "literacy",
      levelNumber: 1,
      title: "Starting Sounds & Letters",
      subtitle: "Match beginning sounds to everyday objects",
      estimatedMinutes: 4,
      heroPhotoUrl: MEDIA_PHOTOS.readingBook,
      steps: [
        {
          id: "lit-p-1",
          type: "phonics",
          prompt: "Which everyday word starts with the letter B sound (/b/)?",
          spokenPrompt:
            "Which everyday word starts with the letter B sound, buh?",
          hint: "Say each word slowly: Book, Sun, Cup. Listen for the 'buh' sound first.",
          illustration: "phonics-letter",
          photoUrl: MEDIA_PHOTOS.readingBook,
          photoAlt: "Open hardcover books on a quiet wooden table",
          visualMeta: { letter: "B", letterWord: "buh" },
          options: [
            {
              id: "phon-b-book",
              label: "Book",
              illustration: "word-book",
              isTarget: true,
              feedbackText: "Yes! Book starts with B — buh, Book.",
            },
            {
              id: "phon-b-sun",
              label: "Sun",
              illustration: "word-sun",
              isTarget: false,
              supportiveHint:
                "Sun starts with the /s/ sound. Listen for /b/ like 'buh'.",
              feedbackText: "",
            },
            {
              id: "phon-b-cup",
              label: "Cup",
              illustration: "word-cup",
              isTarget: false,
              supportiveHint:
                "Cup starts with /k/. Look for the word starting with B.",
              feedbackText: "",
            },
          ],
        },
        {
          id: "lit-p-2",
          type: "phonics",
          prompt: "Which word starts with the letter S sound (/s/)?",
          spokenPrompt: "Which word starts with the letter S sound, sss?",
          hint: "Listen for the gentle 'sss' sound at the beginning of the word.",
          illustration: "phonics-letter",
          visualMeta: { letter: "S", letterWord: "sss" },
          options: [
            {
              id: "phon-s-bag",
              label: "Bag",
              illustration: "word-bag",
              isTarget: false,
              supportiveHint:
                "Bag starts with B. Try the word that begins with 'sss'.",
              feedbackText: "",
            },
            {
              id: "phon-s-sun",
              label: "Sun",
              illustration: "word-sun",
              isTarget: true,
              feedbackText: "Well done! Sun begins with S — sss, Sun.",
            },
            {
              id: "phon-s-coat",
              label: "Coat",
              illustration: "word-coat",
              isTarget: false,
              supportiveHint:
                "Coat starts with C. Look at the first letter of each choice.",
              feedbackText: "",
            },
          ],
        },
        {
          id: "lit-p-3",
          type: "choice",
          prompt:
            "Look at the warm winter coat. Which word matches the picture?",
          spokenPrompt:
            "Look at the warm winter coat. Which word matches the picture?",
          hint: "Coat begins with the letter C and ends with T.",
          illustration: "word-coat",
          options: [
            {
              id: "word-coat-opt",
              label: "Coat",
              isTarget: true,
              feedbackText: "Correct—that word reads Coat.",
            },
            {
              id: "word-bus-opt",
              label: "Bus",
              isTarget: false,
              supportiveHint:
                "Bus is a vehicle with wheels. Look for the word starting with C.",
              feedbackText: "",
            },
            {
              id: "word-book-opt",
              label: "Book",
              isTarget: false,
              supportiveHint: "Book is something we read. Look for C-o-a-t.",
              feedbackText: "",
            },
          ],
        },
      ],
    },
    {
      id: "lit-sentences-1",
      moduleId: "literacy",
      levelNumber: 2,
      title: "Everyday Words & Sentences",
      subtitle: "Complete simple, real-life sentences",
      estimatedMinutes: 4,
      heroPhotoUrl: MEDIA_PHOTOS.packingBag,
      steps: [
        {
          id: "lit-s-1",
          type: "choice",
          prompt:
            "Complete the sentence: I carry my lunch inside my _____.",
          spokenPrompt:
            "Complete the sentence: I carry my lunch inside my blank.",
          hint: "What do you zip up and carry on your shoulder or back?",
          illustration: "word-bag",
          photoUrl: MEDIA_PHOTOS.packingBag,
          photoAlt: "Backpack ready for school or daily travel",
          visualMeta: { sentenceParts: ["I carry my lunch inside my ", "."] },
          options: [
            {
              id: "sent-bag",
              label: "bag",
              isTarget: true,
              feedbackText: "Yes: 'I carry my lunch inside my bag.'",
            },
            {
              id: "sent-sun",
              label: "sun",
              isTarget: false,
              supportiveHint:
                "The sun shines in the sky. Which item holds your lunch?",
              feedbackText: "",
            },
            {
              id: "sent-bus",
              label: "bus",
              isTarget: false,
              supportiveHint:
                "A bus takes you places, whereas a bag holds your lunch.",
              feedbackText: "",
            },
          ],
        },
        {
          id: "lit-s-2",
          type: "choice",
          prompt: "Complete the sentence: I pour warm tea into a _____.",
          spokenPrompt:
            "Complete the sentence: I pour warm tea into a blank.",
          hint: "Look at the picture—it has a handle for holding warm drinks.",
          illustration: "word-cup",
          visualMeta: { sentenceParts: ["I pour warm tea into a ", "."] },
          options: [
            {
              id: "sent-coat",
              label: "coat",
              isTarget: false,
              supportiveHint:
                "We wear a coat outside. Which item holds a drink?",
              feedbackText: "",
            },
            {
              id: "sent-cup",
              label: "cup",
              isTarget: true,
              feedbackText: "Great reading: 'I pour warm tea into a cup.'",
            },
            {
              id: "sent-book",
              label: "book",
              isTarget: false,
              supportiveHint: "We read a book; we drink from a cup.",
              feedbackText: "",
            },
          ],
        },
        {
          id: "lit-s-3",
          type: "choice",
          prompt: "Complete the sentence: I ride the morning _____ to class.",
          spokenPrompt:
            "Complete the sentence: I ride the morning blank to class.",
          hint: "Which word names the vehicle in the picture?",
          illustration: "word-bus",
          visualMeta: { sentenceParts: ["I ride the morning ", " to class."] },
          options: [
            {
              id: "sent-bus-3",
              label: "bus",
              isTarget: true,
              feedbackText: "Exactly right: 'I ride the morning bus to class.'",
            },
            {
              id: "sent-cup-3",
              label: "cup",
              isTarget: false,
              supportiveHint: "Look at the vehicle with wheels in the picture.",
              feedbackText: "",
            },
            {
              id: "sent-bag-3",
              label: "bag",
              isTarget: false,
              supportiveHint: "We carry a bag, and we ride a bus.",
              feedbackText: "",
            },
          ],
        },
      ],
    },
    {
      id: "lit-signs-2",
      moduleId: "literacy",
      levelNumber: 3,
      title: "Reading Community Signs",
      subtitle: "Recognize helpful words in public spaces",
      estimatedMinutes: 3,
      steps: [
        {
          id: "lit-sg-1",
          type: "choice",
          prompt:
            "You see a green sign above a doorway that says EXIT. What does EXIT mean?",
          spokenPrompt:
            "You see a green sign above a doorway that says EXIT. What does EXIT mean?",
          hint: "Exit is the doorway we use to leave a building safely.",
          illustration: "word-book",
          options: [
            {
              id: "sign-exit-1",
              label: "The way out of the building",
              isTarget: true,
              feedbackText: "Correct—EXIT marks the way out.",
            },
            {
              id: "sign-exit-2",
              label: "Please sit down here",
              isTarget: false,
              supportiveHint:
                "Exit is near doors and hallways leading outside.",
              feedbackText: "",
            },
          ],
        },
        {
          id: "lit-sg-2",
          type: "choice",
          prompt:
            "A shop door has a sign reading OPEN. What does that tell you?",
          spokenPrompt:
            "A shop door has a sign reading OPEN. What does that tell you?",
          hint: "When a store is OPEN, visitors may walk inside.",
          illustration: "word-sun",
          options: [
            {
              id: "sign-open-1",
              label: "The shop is welcoming visitors inside",
              isTarget: true,
              feedbackText: "Yes! OPEN means the shop is ready for visitors.",
            },
            {
              id: "sign-open-2",
              label: "The shop is locked for the night",
              isTarget: false,
              supportiveHint:
                "CLOSED means locked for the night. OPEN means you can enter.",
              feedbackText: "",
            },
          ],
        },
      ],
    },
  ],
};
