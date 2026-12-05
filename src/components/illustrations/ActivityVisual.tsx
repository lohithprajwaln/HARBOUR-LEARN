"use client";

import React from "react";
import {
  Backpack,
  BookOpen,
  Bus,
  CheckCircle2,
  Coffee,
  Droplets,
  HandHelping,
  HeartHandshake,
  NotebookPen,
  PauseCircle,
  Shirt,
  Sparkles,
  Sun,
  Utensils,
  Wind,
} from "lucide-react";
import { SafePhoto } from "@/components/ui/SafePhoto";
import type { IllustrationKey, VisualMeta } from "@/types";

interface ActivityVisualProps {
  illustration: IllustrationKey;
  visualMeta?: VisualMeta;
  photoUrl?: string;
  photoAlt?: string;
  compact?: boolean;
}

function EmotionFaceSvg({
  emotion,
}: {
  emotion: "calm" | "happy" | "tired" | "frustrated" | "proud";
}) {
  const faceFill = "#E9E3D3";
  const stroke = "#2E3B34";

  return (
    <svg
      viewBox="0 0 120 120"
      className="h-24 w-24"
      role="img"
      aria-label={`Illustration of ${emotion} facial expression`}
    >
      <circle
        cx="60"
        cy="60"
        r="46"
        fill={faceFill}
        stroke={stroke}
        strokeWidth="3.5"
      />
      {emotion === "calm" && (
        <>
          <circle cx="43" cy="50" r="4" fill={stroke} />
          <circle cx="77" cy="50" r="4" fill={stroke} />
          <path
            d="M44 74 Q60 84 76 74"
            fill="none"
            stroke={stroke}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </>
      )}
      {emotion === "happy" && (
        <>
          <circle cx="43" cy="48" r="4.5" fill={stroke} />
          <circle cx="77" cy="48" r="4.5" fill={stroke} />
          <path
            d="M40 70 Q60 88 80 70"
            fill="none"
            stroke={stroke}
            strokeWidth="4"
            strokeLinecap="round"
          />
        </>
      )}
      {emotion === "tired" && (
        <>
          <path
            d="M36 52 Q43 57 50 52"
            fill="none"
            stroke={stroke}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M70 52 Q77 57 84 52"
            fill="none"
            stroke={stroke}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <ellipse
            cx="60"
            cy="77"
            rx="7"
            ry="9"
            fill="#C7BFA9"
            stroke={stroke}
            strokeWidth="3"
          />
        </>
      )}
      {emotion === "frustrated" && (
        <>
          <path
            d="M35 41 L50 46"
            stroke={stroke}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M85 41 L70 46"
            stroke={stroke}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle cx="43" cy="54" r="4" fill={stroke} />
          <circle cx="77" cy="54" r="4" fill={stroke} />
          <path
            d="M44 80 Q60 69 76 80"
            fill="none"
            stroke={stroke}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </>
      )}
      {emotion === "proud" && (
        <>
          <path
            d="M37 49 Q43 43 49 49"
            fill="none"
            stroke={stroke}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M71 49 Q77 43 83 49"
            fill="none"
            stroke={stroke}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M42 71 Q60 85 78 71"
            fill="none"
            stroke={stroke}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}

function AnalogClockSvg({ hour, minute }: { hour: number; minute: number }) {
  const minuteAngle = (minute / 60) * 360;
  const hourAngle = ((hour % 12) + minute / 60) * 30;
  const hourRad = ((hourAngle - 90) * Math.PI) / 180;
  const minRad = ((minuteAngle - 90) * Math.PI) / 180;

  const hx = 60 + Math.cos(hourRad) * 24;
  const hy = 60 + Math.sin(hourRad) * 24;
  const mx = 60 + Math.cos(minRad) * 35;
  const my = 60 + Math.sin(minRad) * 35;

  return (
    <svg
      viewBox="0 0 120 120"
      className="h-28 w-28"
      role="img"
      aria-label={`Analog clock showing ${hour}:${minute.toString().padStart(2, "0")}`}
    >
      <circle
        cx="60"
        cy="60"
        r="50"
        fill="#FAF8F2"
        stroke="#2E3B34"
        strokeWidth="3.5"
      />
      {[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((num, idx) => {
        const angle = ((idx * 30 - 90) * Math.PI) / 180;
        const x = 60 + Math.cos(angle) * 39;
        const y = 60 + Math.sin(angle) * 39 + 4;
        return (
          <text
            key={num}
            x={x}
            y={y}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill="#2E3B34"
          >
            {num}
          </text>
        );
      })}
      <line
        x1="60"
        y1="60"
        x2={hx}
        y2={hy}
        stroke="#2F5D4B"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <line
        x1="60"
        y1="60"
        x2={mx}
        y2={my}
        stroke="#2E3B34"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="60" cy="60" r="4" fill="#2E3B34" />
    </svg>
  );
}

function ItemGroupRow({
  count,
  kind,
  label,
}: {
  count: number;
  kind: "apple" | "star" | "pencil" | "cup";
  label?: string;
}) {
  const items = Array.from({ length: count });

  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-4 py-3">
      {label && (
        <span className="text-sm font-bold tracking-wide text-[var(--text-secondary)]">
          {label}
        </span>
      )}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        {items.map((_, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-lg font-bold text-[var(--accent)]"
          >
            {kind === "apple" && (
              <svg viewBox="0 0 24 24" className="h-6 w-6">
                <path
                  d="M12 5c1-2 3-2 4-2-1 2-2 3-4 3m-5 2c-2.5 0-4 2.2-4 5.2C3 17.3 5.5 21 8.5 21c1.3 0 2.2-.7 3.5-.7s2.2.7 3.5.7c3 0 5.5-3.7 5.5-7.8 0-3-1.5-5.2-4-5.2-1.4 0-2.7.7-5 .7S8.4 8 7 8z"
                  fill="#C46A5B"
                  stroke="#5E2F28"
                  strokeWidth="1.5"
                />
              </svg>
            )}
            {kind === "star" && (
              <svg viewBox="0 0 24 24" className="h-6 w-6">
                <polygon
                  points="12 2 15 9 22 9.5 16.5 14.5 18.2 21.5 12 17.8 5.8 21.5 7.5 14.5 2 9.5 9 9"
                  fill="#D6A954"
                  stroke="#694E1B"
                  strokeWidth="1.5"
                />
              </svg>
            )}
            {kind === "cup" && <Coffee className="h-5 w-5" />}
            {kind === "pencil" && <NotebookPen className="h-5 w-5" />}
          </span>
        ))}
      </div>
    </div>
  );
}

export function ActivityVisual({
  illustration,
  visualMeta,
  photoUrl,
  photoAlt,
  compact = false,
}: ActivityVisualProps) {
  if (compact) {
    const iconClass = "h-7 w-7 text-[var(--accent)] shrink-0";
    switch (illustration) {
      case "word-book":
        return <BookOpen className={iconClass} aria-hidden="true" />;
      case "word-sun":
        return <Sun className={iconClass} aria-hidden="true" />;
      case "word-cup":
        return <Coffee className={iconClass} aria-hidden="true" />;
      case "word-bag":
      case "routine-pack":
        return <Backpack className={iconClass} aria-hidden="true" />;
      case "word-coat":
      case "routine-clothes":
        return <Shirt className={iconClass} aria-hidden="true" />;
      case "word-bus":
        return <Bus className={iconClass} aria-hidden="true" />;
      case "routine-water":
        return <Droplets className={iconClass} aria-hidden="true" />;
      case "routine-notebook":
        return <NotebookPen className={iconClass} aria-hidden="true" />;
      case "routine-lunch":
      case "routine-breakfast":
        return <Utensils className={iconClass} aria-hidden="true" />;
      case "routine-teeth":
      case "routine-morning":
        return <Sparkles className={iconClass} aria-hidden="true" />;
      default:
        return <CheckCircle2 className={iconClass} aria-hidden="true" />;
    }
  }

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-accent-soft)]/55 px-5 py-4 min-h-[132px]">
      {photoUrl && (
        <div className="mb-3 h-44 w-full max-w-sm overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm">
          <SafePhoto
            src={photoUrl}
            alt={photoAlt || "Learning scene photograph"}
            className="h-full w-full object-cover object-center"
            roundedClassName="rounded-none"
          />
        </div>
      )}
      {!photoUrl && (illustration === "emotion-calm" ||
        illustration === "emotion-happy" ||
        illustration === "emotion-tired" ||
        illustration === "emotion-frustrated" ||
        illustration === "emotion-proud") && (
        <EmotionFaceSvg
          emotion={
            visualMeta?.emotion ??
            (illustration.replace("emotion-", "") as
              | "calm"
              | "happy"
              | "tired"
              | "frustrated"
              | "proud")
          }
        />
      )}

      {illustration === "phonics-letter" && (
        <div className="flex items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-[var(--accent)] bg-[var(--bg-surface)] text-4xl font-bold text-[var(--accent)]">
            {visualMeta?.letter ?? "B"}
          </div>
          <span className="text-xl font-bold text-[var(--text-secondary)]">
            /{visualMeta?.letterWord ?? "buh"}/
          </span>
        </div>
      )}

      {illustration === "counting-items" && (
        <ItemGroupRow
          count={visualMeta?.count ?? 4}
          kind={visualMeta?.itemKind ?? "apple"}
        />
      )}

      {illustration === "compare-trays" && (
        <div className="grid w-full max-w-xl grid-cols-1 gap-3 sm:grid-cols-2">
          <ItemGroupRow
            count={visualMeta?.count ?? 4}
            kind={visualMeta?.itemKind ?? "star"}
            label="Tray A"
          />
          <ItemGroupRow
            count={visualMeta?.secondaryCount ?? 3}
            kind={visualMeta?.itemKind ?? "star"}
            label="Tray B"
          />
        </div>
      )}

      {illustration === "clock-face" && (
        <AnalogClockSvg
          hour={visualMeta?.clockHour ?? 8}
          minute={visualMeta?.clockMinute ?? 0}
        />
      )}

      {illustration === "coins-set" && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {(visualMeta?.coins ?? [25, 25]).map((val, idx) => (
            <div
              key={idx}
              className="flex h-20 w-20 flex-col items-center justify-center rounded-full border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-sm"
            >
              <span className="text-xl font-bold text-[var(--text-primary)]">
                {val}¢
              </span>
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                Quarter
              </span>
            </div>
          ))}
        </div>
      )}

      {illustration === "request-break" && (
        <PauseCircle
          className="h-16 w-16 text-[var(--accent)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      )}
      {illustration === "request-help" && (
        <HandHelping
          className="h-16 w-16 text-[var(--accent)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      )}
      {(illustration === "polite-thanks" ||
        illustration === "checkin-feelings") && (
        <HeartHandshake
          className="h-16 w-16 text-[var(--accent)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      )}
      {illustration === "request-water" && (
        <Droplets
          className="h-16 w-16 text-[var(--accent)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      )}
      {illustration === "word-coat" && (
        <Shirt
          className="h-16 w-16 text-[var(--accent)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      )}
      {illustration === "word-bag" && (
        <Backpack
          className="h-16 w-16 text-[var(--accent)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      )}
      {illustration === "word-cup" && (
        <Coffee
          className="h-16 w-16 text-[var(--accent)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      )}
      {illustration === "word-bus" && (
        <Bus
          className="h-16 w-16 text-[var(--accent)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      )}
      {illustration === "word-book" && (
        <BookOpen
          className="h-16 w-16 text-[var(--accent)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      )}
      {illustration === "word-sun" && (
        <Sun
          className="h-16 w-16 text-[var(--accent)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      )}
      {(illustration === "routine-morning" ||
        illustration === "routine-teeth" ||
        illustration === "routine-clothes") && (
        <Sparkles
          className="h-16 w-16 text-[var(--accent)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      )}
      {(illustration === "routine-breakfast" ||
        illustration === "routine-lunch") && (
        <Utensils
          className="h-16 w-16 text-[var(--accent)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      )}
      {illustration === "routine-pack" && (
        <Backpack
          className="h-16 w-16 text-[var(--accent)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      )}
      {illustration === "routine-water" && (
        <Droplets
          className="h-16 w-16 text-[var(--accent)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      )}
      {illustration === "routine-notebook" && (
        <NotebookPen
          className="h-16 w-16 text-[var(--accent)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      )}
      {illustration === "routine-breathing" && (
        <Wind
          className="h-16 w-16 text-[var(--accent)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      )}

      {visualMeta?.sentenceParts && (
        <p className="mt-3 rounded-xl bg-[var(--bg-surface)] px-4 py-2 text-lg font-bold text-[var(--text-primary)] border border-[var(--border-subtle)]">
          {visualMeta.sentenceParts[0]}
          <span className="inline-block min-w-[68px] border-b-2 border-[var(--accent)] text-center text-[var(--accent)]">
            _____
          </span>
          {visualMeta.sentenceParts[1]}
        </p>
      )}
    </div>
  );
}
