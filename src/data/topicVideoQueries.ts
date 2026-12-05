import type { ModuleId } from "@/types";

export interface TopicQueryRotation {
  moduleId: ModuleId;
  queries: string[];
}

export const TOPIC_QUERY_ROTATIONS: Record<string, TopicQueryRotation> = {
  "comm-feelings-1": {
    moduleId: "communication",
    queries: [
      "recognizing emotions facial expressions social skills lesson",
      "identifying feelings calm frustrated tired educational video",
      "emotional regulation understanding feelings lesson",
    ],
  },
  "comm-requests-1": {
    moduleId: "communication",
    queries: [
      "polite requests asking for help communication skills lesson",
      "how to ask for a break politely social communication",
      "everyday manners please thank you social skills lesson",
    ],
  },
  "comm-daily-2": {
    moduleId: "communication",
    queries: [
      "greetings active listening social communication skills",
      "how to greet people politely everyday conversation lesson",
      "listening skills everyday communication educational video",
    ],
  },
  "lit-phonics-1": {
    moduleId: "literacy",
    queries: [
      "beginning letter sounds phonics B S M educational video",
      "phonemic awareness starting sounds reading lesson",
      "consonant letter sounds reading basics lesson",
    ],
  },
  "lit-sentences-1": {
    moduleId: "literacy",
    queries: [
      "everyday sight words simple sentences reading lesson",
      "reading short sentences daily objects vocabulary",
      "functional reading everyday words lesson",
    ],
  },
  "lit-signs-2": {
    moduleId: "literacy",
    queries: [
      "community safety signs exit open reading life skills",
      "functional reading public signs life skills lesson",
      "recognizing everyday signs safety educational video",
    ],
  },
  "num-counting-1": {
    moduleId: "numeracy",
    queries: [
      "visual counting comparing quantities more fewer equal math",
      "counting everyday objects practical math lesson",
      "comparing groups numbers more less equal educational video",
    ],
  },
  "num-timemoney-1": {
    moduleId: "numeracy",
    queries: [
      "telling time analog clock hour half hour lesson",
      "counting quarters coins basic money skills lesson",
      "practical math telling time and counting coins",
    ],
  },
  "num-shopping-2": {
    moduleId: "numeracy",
    queries: [
      "counting quarters 25 50 75 cents money skills",
      "everyday money math coins counting lesson",
      "counting items and change practical numeracy",
    ],
  },
  "routine-morning-1": {
    moduleId: "routines",
    queries: [
      "step by step morning routine self care life skills",
      "getting ready for the day brushing teeth life skills",
      "daily living morning checklist educational video",
    ],
  },
  "routine-packbag-1": {
    moduleId: "routines",
    queries: [
      "packing a backpack organization life skills routine",
      "how to pack school bag daily living skills",
      "getting organized packing lunch and notebook lesson",
    ],
  },
  "routine-breathing-1": {
    moduleId: "routines",
    queries: [
      "guided 4 count calm breathing mindfulness exercise",
      "slow breathing relaxation check in educational video",
      "calming down breathing technique gentle guide",
    ],
  },
};

export function hashDateAndTopic(dateKey: string, topicId: string): number {
  const combined = `${dateKey}:${topicId}`;
  let hash = 0;
  for (let i = 0; i < combined.length; i += 1) {
    hash = (hash * 31 + combined.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function getRotatedQueryForDate(
  topicId: string,
  dateKey: string,
  fallbackTitle?: string,
  levelNumber = 1,
  semesterNumber = 1
): string {
  const baseTopicId = topicId.replace(/^sem\d+-/, "");
  const rotation = TOPIC_QUERY_ROTATIONS[baseTopicId];
  const variants = rotation?.queries ?? [
    `${fallbackTitle || baseTopicId} educational lesson`,
    `${fallbackTitle || baseTopicId} daily life skills`,
  ];
  const baseQuery =
    variants[hashDateAndTopic(`${dateKey}:s${semesterNumber}:l${levelNumber}`, baseTopicId) % variants.length];
  const levelHint =
    levelNumber <= 1
      ? "beginner level 1"
      : levelNumber === 2
      ? "intermediate level 2"
      : "independent mastery level 3";
  return `${baseQuery} ${levelHint}`;
}
