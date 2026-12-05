"use client";

import React, { useEffect, useRef, useState } from "react";
import { KeyRound, LockOpen, ShieldCheck, X } from "lucide-react";

interface EducatorGateModalProps {
  expectedPin: string;
  onUnlock: () => void;
  onCancel: () => void;
}

export function EducatorGateModal({
  expectedPin,
  onUnlock,
  onCancel,
}: EducatorGateModalProps) {
  const [pinInput, setPinInput] = useState("");
  const [pinFeedback, setPinFeedback] = useState<string | null>(null);
  const [holdProgress, setHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopHold = () => {
    setIsHolding(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setHoldProgress(0);
  };

  const startHold = () => {
    if (intervalRef.current) return;
    setIsHolding(true);
    setHoldProgress(8);
    const start = Date.now();
    const durationMs = 1500;

    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / durationMs) * 100));
      setHoldProgress(pct);
      if (pct >= 100) {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        setIsHolding(false);
        onUnlock();
      }
    }, 50);
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === expectedPin) {
      setPinFeedback(null);
      onUnlock();
    } else {
      setPinFeedback("PIN did not match. Sample PIN is 1234, or use Hold to Enter.");
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="educator-gate-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
    >
      <div className="w-full max-w-lg rounded-3xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--bg-accent-soft)] text-[var(--accent)]">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="educator-gate-title"
                className="text-2xl font-bold text-[var(--text-primary)]"
              >
                Educator &amp; Parent Mode
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Quick check to prevent accidental taps during student practice.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Close Educator Mode gate"
            className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 flex flex-col gap-5">
          {/* Option 1: Press & Hold */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4">
            <p className="mb-2 text-base font-bold text-[var(--text-primary)]">
              Option 1: Press &amp; Hold to Enter (1.5 seconds)
            </p>
            <button
              type="button"
              onMouseDown={startHold}
              onMouseUp={stopHold}
              onMouseLeave={stopHold}
              onTouchStart={startHold}
              onTouchEnd={stopHold}
              onKeyDown={(e) => {
                if ((e.key === " " || e.key === "Enter") && !e.repeat) {
                  e.preventDefault();
                  startHold();
                }
              }}
              onKeyUp={(e) => {
                if (e.key === " " || e.key === "Enter") {
                  stopHold();
                }
              }}
              className="relative min-h-[56px] w-full overflow-hidden rounded-2xl border-2 border-[var(--accent)] bg-[var(--bg-surface)] px-5 py-3 text-base font-bold text-[var(--text-primary)] cursor-pointer select-none"
            >
              <span
                className="absolute inset-y-0 left-0 bg-[var(--bg-accent-soft)]"
                style={{ width: `${holdProgress}%` }}
                aria-hidden="true"
              />
              <span className="relative z-10 inline-flex items-center gap-2">
                <LockOpen className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
                <span>
                  {isHolding
                    ? `Holding... ${holdProgress}%`
                    : "Hold Down to Open Educator Mode"}
                </span>
              </span>
            </button>
          </div>

          {/* Option 2: 4-Digit PIN */}
          <form
            onSubmit={handlePinSubmit}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4"
          >
            <label
              htmlFor="educator-pin-input"
              className="mb-2 flex items-center gap-2 text-base font-bold text-[var(--text-primary)]"
            >
              <KeyRound className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span>Option 2: Enter Educator PIN (Demo PIN: 1234)</span>
            </label>
            <div className="flex flex-wrap gap-2.5">
              <input
                id="educator-pin-input"
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Enter PIN"
                className="min-h-[56px] flex-1 rounded-2xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-lg font-bold tracking-widest text-[var(--text-primary)]"
              />
              <button
                type="submit"
                className="inline-flex min-h-[56px] items-center justify-center rounded-2xl border-2 border-[var(--accent)] bg-[var(--accent)] px-6 py-3 text-base font-bold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] cursor-pointer"
              >
                Unlock
              </button>
            </div>
            {pinFeedback && (
              <p
                role="status"
                className="mt-2 rounded-xl border border-[var(--support-border)] bg-[var(--support-bg)] px-3 py-2 text-sm text-[var(--support-text)]"
              >
                {pinFeedback}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
