import type { LearningModule } from "@/types";

export const NUMERACY_MODULE: LearningModule = {
  id: "numeracy",
  title: "Practical Numeracy & Daily Life Math",
  shortDescription:
    "Count clearly grouped objects, compare quantities, tell time, and count everyday money.",
  iconName: "Calculator",
  lessons: [
    {
      id: "num-counting-1",
      moduleId: "numeracy",
      levelNumber: 1,
      title: "Counting & Comparing",
      subtitle: "Count everyday items and notice which group has more",
      estimatedMinutes: 4,
      steps: [
        {
          id: "num-c-1",
          type: "numeracy-compare",
          prompt: "Count the apples carefully. How many apples are shown?",
          spokenPrompt:
            "Count the apples carefully. How many apples are shown?",
          hint: "Tap or point to each apple one at a time from left to right.",
          illustration: "counting-items",
          visualMeta: { count: 4, itemKind: "apple" },
          options: [
            {
              id: "cnt-2",
              label: "2 apples",
              isTarget: false,
              supportiveHint:
                "There are more than 2. Count each apple one by one: 1, 2, 3...",
              feedbackText: "",
            },
            {
              id: "cnt-4",
              label: "4 apples",
              isTarget: true,
              feedbackText: "Yes, 4 apples. Steady counting!",
            },
            {
              id: "cnt-6",
              label: "6 apples",
              isTarget: false,
              supportiveHint:
                "Count again slowly—there are fewer than 6 apples here.",
              feedbackText: "",
            },
          ],
        },
        {
          id: "num-c-2",
          type: "numeracy-compare",
          prompt: "Compare Tray A and Tray B. Which tray has MORE stars?",
          spokenPrompt:
            "Compare Tray A and Tray B. Which tray has more stars?",
          hint: "Tray A has 5 stars and Tray B has 3 stars. Which number is larger?",
          illustration: "compare-trays",
          visualMeta: { count: 5, secondaryCount: 3, itemKind: "star" },
          options: [
            {
              id: "cmp-a",
              label: "Tray A (5 stars)",
              isTarget: true,
              feedbackText: "Correct! 5 stars is more than 3 stars.",
            },
            {
              id: "cmp-b",
              label: "Tray B (3 stars)",
              isTarget: false,
              supportiveHint:
                "Tray B has 3 stars, and Tray A has 5. Which group is bigger?",
              feedbackText: "",
            },
            {
              id: "cmp-eq",
              label: "They have the same",
              isTarget: false,
              supportiveHint:
                "Count both trays—5 and 3 are different amounts.",
              feedbackText: "",
            },
          ],
        },
        {
          id: "num-c-3",
          type: "numeracy-compare",
          prompt: "Look at both trays of cups. How do they compare?",
          spokenPrompt: "Look at both trays of cups. How do they compare?",
          hint: "Count Tray A (3 cups) and Tray B (3 cups).",
          illustration: "compare-trays",
          visualMeta: { count: 3, secondaryCount: 3, itemKind: "cup" },
          options: [
            {
              id: "cmp-more-a",
              label: "Tray A has more",
              isTarget: false,
              supportiveHint:
                "Count both sides carefully—does either tray have extra?",
              feedbackText: "",
            },
            {
              id: "cmp-equal",
              label: "Both trays are equal (3 each)",
              isTarget: true,
              feedbackText:
                "Right! Both Tray A and Tray B have 3 cups, so they are equal.",
            },
            {
              id: "cmp-more-b",
              label: "Tray B has more",
              isTarget: false,
              supportiveHint: "Tray A has 3 and Tray B also has 3.",
              feedbackText: "",
            },
          ],
        },
      ],
    },
    {
      id: "num-timemoney-1",
      moduleId: "numeracy",
      levelNumber: 2,
      title: "Daily Time & Money Basics",
      subtitle: "Read clocks for daily routines and count coins",
      estimatedMinutes: 5,
      steps: [
        {
          id: "num-tm-1",
          type: "choice",
          prompt:
            "Look at the morning clock. The short hand points to 8 and the long hand points to 12. What time is it?",
          spokenPrompt:
            "Look at the morning clock. The short hand points to 8 and the long hand points to 12. What time is it?",
          hint: "When the long hand points straight up to 12, it is an 'o'clock' time.",
          illustration: "clock-face",
          visualMeta: { clockHour: 8, clockMinute: 0 },
          options: [
            {
              id: "time-800",
              label: "8:00",
              isTarget: true,
              feedbackText: "Yes, 8:00! A clear time to start the morning.",
            },
            {
              id: "time-1200",
              label: "12:00",
              isTarget: false,
              supportiveHint:
                "Look at the shorter hour hand—it points to 8, not 12.",
              feedbackText: "",
            },
            {
              id: "time-300",
              label: "3:00",
              isTarget: false,
              supportiveHint: "Follow the shorter hand to the number 8.",
              feedbackText: "",
            },
          ],
        },
        {
          id: "num-tm-2",
          type: "choice",
          prompt:
            "The short hand is past 3 and the long hand points down to 6. What time is it?",
          spokenPrompt:
            "The short hand is past 3 and the long hand points down to 6. What time is it?",
          hint: "When the long hand points to 6, it means 30 minutes past the hour.",
          illustration: "clock-face",
          visualMeta: { clockHour: 3, clockMinute: 30 },
          options: [
            {
              id: "time-600",
              label: "6:00",
              isTarget: false,
              supportiveHint:
                "The long minute hand is on 6, which means thirty minutes.",
              feedbackText: "",
            },
            {
              id: "time-330",
              label: "3:30",
              isTarget: true,
              feedbackText: "Well done—3:30! Half past three.",
            },
            {
              id: "time-115",
              label: "1:15",
              isTarget: false,
              supportiveHint: "Notice the hour hand is just past 3.",
              feedbackText: "",
            },
          ],
        },
        {
          id: "num-tm-3",
          type: "choice",
          prompt:
            "You have two quarters (25 cents + 25 cents) for a piece of fruit. How much money is that?",
          spokenPrompt:
            "You have two quarters, 25 cents plus 25 cents, for a piece of fruit. How much money is that?",
          hint: "25 plus 25 equals 50.",
          illustration: "coins-set",
          visualMeta: { coins: [25, 25] },
          options: [
            {
              id: "money-25",
              label: "25 cents",
              isTarget: false,
              supportiveHint:
                "One quarter is 25 cents. Here there are two quarters together.",
              feedbackText: "",
            },
            {
              id: "money-50",
              label: "50 cents",
              isTarget: true,
              feedbackText: "Exactly right—two quarters make 50 cents.",
            },
            {
              id: "money-75",
              label: "75 cents",
              isTarget: false,
              supportiveHint:
                "75 cents would need three quarters. Count two quarters: 25 + 25.",
              feedbackText: "",
            },
          ],
        },
      ],
    },
    {
      id: "num-shopping-2",
      moduleId: "numeracy",
      levelNumber: 3,
      title: "Everyday Change & Quantities",
      subtitle: "Practical number choices at home and at the store",
      estimatedMinutes: 4,
      steps: [
        {
          id: "num-sh-1",
          type: "choice",
          prompt:
            "Three quarters (25¢ + 25¢ + 25¢) are on the counter. How many cents do you have?",
          spokenPrompt:
            "Three quarters are on the counter. How many cents do you have?",
          hint: "Count by 25s: 25, 50, 75.",
          illustration: "coins-set",
          visualMeta: { coins: [25, 25, 25] },
          options: [
            {
              id: "q3-50",
              label: "50 cents",
              isTarget: false,
              supportiveHint:
                "Two quarters make 50 cents. Add one more 25¢ quarter.",
              feedbackText: "",
            },
            {
              id: "q3-75",
              label: "75 cents",
              isTarget: true,
              feedbackText: "Great counting! Three quarters equal 75 cents.",
            },
            {
              id: "q3-100",
              label: "100 cents",
              isTarget: false,
              supportiveHint:
                "Four quarters equal 100 cents. Here there are three quarters.",
              feedbackText: "",
            },
          ],
        },
        {
          id: "num-sh-2",
          type: "numeracy-compare",
          prompt: "Count the pencils in the studio holder. How many are there?",
          spokenPrompt:
            "Count the pencils in the studio holder. How many are there?",
          hint: "Point to each pencil calmly from left to right.",
          illustration: "counting-items",
          visualMeta: { count: 6, itemKind: "pencil" },
          options: [
            {
              id: "pen-4",
              label: "4 pencils",
              isTarget: false,
              supportiveHint: "There are more than 4—keep counting past 4.",
              feedbackText: "",
            },
            {
              id: "pen-6",
              label: "6 pencils",
              isTarget: true,
              feedbackText: "Yes, 6 pencils! Careful counting.",
            },
          ],
        },
      ],
    },
  ],
};
