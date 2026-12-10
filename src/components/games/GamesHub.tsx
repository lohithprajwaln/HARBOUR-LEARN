"use client";

import React, { useState } from "react";
import { Play, Star, Volume2 } from "lucide-react";
import { SafePhoto } from "@/components/ui/SafePhoto";
import { MEDIA_PHOTOS } from "@/data/media";
import type { GameId, LearnerProfile } from "@/types";
import { BreathingBubblesGame } from "./BreathingBubblesGame";
import { EmotionMatchGame } from "./EmotionMatchGame";
import { MoneyBasketGame } from "./MoneyBasketGame";
import { RoutineSequencerGame } from "./RoutineSequencerGame";

interface GamesHubProps {
  learner: LearnerProfile;
  onSpeak: (text: string) => void;
  onRecordGameResult: (gameId: GameId, score: number, stars: number) => void;
}

const GAME_CARDS: {
  id: GameId;
  title: string;
  cue: string;
  photoUrl: string;
}[] = [
  {
    id: "emotion-match",
    title: "Emotion Match",
    cue: "Match real faces.",
    photoUrl: MEDIA_PHOTOS.emotionCalm,
  },
  {
    id: "money-basket",
    title: "Money Basket",
    cue: "Count daily totals.",
    photoUrl: MEDIA_PHOTOS.groceryFruit,
  },
  {
    id: "breathing-bubbles",
    title: "Calm Bubbles",
    cue: "Breathe and tap gently.",
    photoUrl: MEDIA_PHOTOS.heroScenic,
  },
  {
    id: "routine-sequencer",
    title: "Routine Order",
    cue: "Put steps in order.",
    photoUrl: MEDIA_PHOTOS.streetCrossing,
  },
];

export function GamesHub({
  learner,
  onSpeak,
  onRecordGameResult,
}: GamesHubProps) {
  const [activeGame, setActiveGame] = useState<GameId | null>(null);

  if (activeGame === "emotion-match") {
    return (
      <EmotionMatchGame
        onSpeak={onSpeak}
        onComplete={(score, stars) =>
          onRecordGameResult("emotion-match", score, stars)
        }
        onBack={() => setActiveGame(null)}
      />
    );
  }

  if (activeGame === "money-basket") {
    return (
      <MoneyBasketGame
        onSpeak={onSpeak}
        onComplete={(score, stars) =>
          onRecordGameResult("money-basket", score, stars)
        }
        onBack={() => setActiveGame(null)}
      />
    );
  }

  if (activeGame === "breathing-bubbles") {
    return (
      <BreathingBubblesGame
        reducedMotion={learner.settings.reducedMotion}
        onSpeak={onSpeak}
        onComplete={(score, stars) =>
          onRecordGameResult("breathing-bubbles", score, stars)
        }
        onBack={() => setActiveGame(null)}
      />
    );
  }

  if (activeGame === "routine-sequencer") {
    return (
      <RoutineSequencerGame
        onSpeak={onSpeak}
        onComplete={(score, stars) =>
          onRecordGameResult("routine-sequencer", score, stars)
        }
        onBack={() => setActiveGame(null)}
      />
    );
  }

  return (
    <section aria-label="Calm Life-Skills Games" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-editorial text-3xl font-semibold text-[var(--text-primary)]">
            Calm <span className="italic text-[var(--accent)]">Games</span>
          </h1>
          <p className="mt-1 text-sm font-semibold text-[var(--text-secondary)]">
            Play at your own pace.
          </p>
        </div>

        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-bold text-[var(--accent)]">
          <Star className="h-4 w-4" aria-hidden="true" />
          <span>{learner.gameStats?.totalStars ?? 0} Stars</span>
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {GAME_CARDS.map((card) => {
          const stats = learner.gameStats?.games[card.id];
          return (
            <article
              key={card.id}
              className="liquid-glass flex flex-col justify-between overflow-hidden rounded-3xl bg-[var(--bg-surface)] shadow-sm"
            >
              <div className="relative h-44 w-full overflow-hidden">
                <SafePhoto
                  src={card.photoUrl}
                  alt={card.title}
                  fallbackLabel={card.title}
                  className="h-full w-full object-cover"
                  roundedClassName="rounded-none"
                />
                {stats && stats.stars > 0 && (
                  <span className="liquid-glass-emerald absolute top-3 right-3 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold text-white">
                    <Star className="h-3.5 w-3.5 text-[#8CE052]" aria-hidden="true" />
                    {stats.stars}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-4 p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
                      {card.title}
                    </h2>
                    <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
                      {card.cue}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSpeak(`${card.title}. ${card.cue}`)}
                    aria-label={`Listen to ${card.title}`}
                    className="inline-flex min-h-[48px] min-w-[48px] shrink-0 items-center justify-center rounded-full bg-[var(--bg-app)] text-[var(--accent)] cursor-pointer"
                  >
                    <Volume2 className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveGame(card.id)}
                  className="inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-full bg-[var(--emerald-deep)] px-5 py-3 text-base font-bold text-white hover:bg-[var(--emerald-mid)] cursor-pointer"
                >
                  <Play className="h-5 w-5 text-[#8CE052]" aria-hidden="true" />
                  <span>Play Game</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
