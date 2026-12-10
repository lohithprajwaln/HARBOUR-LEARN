"use client";

import React, { useState } from "react";
import { ArrowLeft, CheckCircle2, RotateCcw, ShoppingBasket, Star, Volume2 } from "lucide-react";

interface BasketRound {
  id: string;
  itemTitle: string;
  targetTotal: number;
  hint: string;
}

const BASKET_ROUNDS: BasketRound[] = [
  { id: "mb-1", itemTitle: "Apples ($2) + Milk ($2)", targetTotal: 4, hint: "Tap $2 twice." },
  { id: "mb-2", itemTitle: "Whole Bread ($3) + Juice ($2)", targetTotal: 5, hint: "Tap $5 once." },
  { id: "mb-3", itemTitle: "Fresh Oranges ($3) + Rice ($3)", targetTotal: 6, hint: "Tap $5 and $1." },
];

const CURRENCY_VALUES = [1, 2, 5];

interface MoneyBasketGameProps {
  onSpeak: (text: string) => void;
  onComplete: (score: number, stars: number) => void;
  onBack: () => void;
}

export function MoneyBasketGame({
  onSpeak,
  onComplete,
  onBack,
}: MoneyBasketGameProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [currentTotal, setCurrentTotal] = useState(0);
  const [done, setDone] = useState(false);

  const round = BASKET_ROUNDS[roundIdx];
  const matched = currentTotal === round.targetTotal;
  const over = currentTotal > round.targetTotal;

  const handleAddMoney = (amount: number) => {
    if (matched) return;
    const next = currentTotal + amount;
    setCurrentTotal(next);
    if (next === round.targetTotal) {
      onSpeak(`Exact match! ${round.targetTotal} dollars.`);
    } else if (next > round.targetTotal) {
      onSpeak("A bit too much. Tap Clear.");
    }
  };

  const handleNext = () => {
    if (roundIdx + 1 < BASKET_ROUNDS.length) {
      setRoundIdx((i) => i + 1);
      setCurrentTotal(0);
    } else {
      setDone(true);
      onComplete(100, 2);
      onSpeak("Great shopping! You counted every total.");
    }
  };

  if (done) {
    return (
      <div className="liquid-glass rounded-3xl bg-[var(--bg-surface)] p-6 text-center shadow-sm">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--success-bg)] text-[var(--success-text)]">
          <Star className="h-8 w-8" aria-hidden="true" />
        </div>
        <h2 className="font-editorial text-3xl font-bold text-[var(--text-primary)]">
          Basket Paid!
        </h2>
        <p className="mt-2 text-base font-semibold text-[var(--text-secondary)]">
          +2 Calm Stars Earned
        </p>
        <button
          type="button"
          onClick={onBack}
          className="mt-6 inline-flex min-h-[56px] items-center gap-2 rounded-full bg-[var(--lime-cta)] px-7 py-3 text-base font-bold text-[var(--lime-cta-text)] cursor-pointer"
        >
          <span>Back to Games</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[52px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-bold text-[var(--text-primary)] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Games</span>
        </button>
        <span className="text-sm font-bold text-[var(--text-secondary)]">
          {roundIdx + 1} of {BASKET_ROUNDS.length}
        </span>
      </div>

      <div className="liquid-glass rounded-3xl bg-[var(--bg-surface)] p-5 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--bg-accent-soft)] text-[var(--accent)]">
              <ShoppingBasket className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                {round.itemTitle}
              </h2>
              <p className="text-sm font-semibold text-[var(--text-secondary)]">
                Goal: ${round.targetTotal}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onSpeak(`Pack ${round.itemTitle}. Count ${round.targetTotal} dollars.`)
            }
            aria-label="Listen"
            className="inline-flex min-h-[56px] min-w-[56px] items-center justify-center rounded-full bg-[var(--bg-accent-soft)] text-[var(--accent)] cursor-pointer"
          >
            <Volume2 className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4">
          <span className="text-base font-bold text-[var(--text-secondary)]">
            Your Basket Total
          </span>
          <span className="text-3xl font-bold text-[var(--accent)]">
            ${currentTotal}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">
          {CURRENCY_VALUES.map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => handleAddMoney(val)}
              className="flex min-h-[72px] flex-col items-center justify-center rounded-2xl border-2 border-[var(--border-strong)] bg-[var(--bg-app)] text-xl font-bold text-[var(--text-primary)] hover:border-[var(--accent)] hover:bg-[var(--bg-accent-soft)] cursor-pointer"
            >
              <span>+${val}</span>
            </button>
          ))}
        </div>

        {over && (
          <p
            role="status"
            className="mt-4 rounded-2xl border border-[var(--support-border)] bg-[var(--support-bg)] px-4 py-3 text-sm font-bold text-[var(--support-text)]"
          >
            Too high. {round.hint}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setCurrentTotal(0)}
            className="inline-flex min-h-[54px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-app)] px-5 py-2.5 text-sm font-bold text-[var(--text-primary)] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Clear</span>
          </button>

          {matched && (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex min-h-[56px] items-center gap-2 rounded-full bg-[var(--lime-cta)] px-7 py-3 text-base font-bold text-[var(--lime-cta-text)] cursor-pointer"
            >
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              <span>{roundIdx + 1 < BASKET_ROUNDS.length ? "Next Basket" : "Finish"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
