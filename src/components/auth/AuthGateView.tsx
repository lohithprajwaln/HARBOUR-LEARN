"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  Leaf,
  Mail,
  Sparkles,
} from "lucide-react";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";

interface AuthGateViewProps {
  onAuthenticated: () => void;
  onLocalGuestStart?: (name: string) => void;
}

export function AuthGateView({
  onAuthenticated,
  onLocalGuestStart,
}: AuthGateViewProps) {
  const cloudConfigured = isSupabaseConfigured();
  const [authMode, setAuthMode] = useState<"signin" | "signup" | "magic">(
    "signin"
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [localName, setLocalName] = useState("");
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = getSupabaseClient();

    if (!supabase) {
      if (onLocalGuestStart && localName.trim()) {
        onLocalGuestStart(localName.trim());
      }
      return;
    }

    setBusy(true);
    setStatusMessage(null);

    try {
      if (authMode === "magic") {
        const res = await supabase.auth.signInWithOtp({
          email: email.trim(),
          options: {
            emailRedirectTo:
              typeof window !== "undefined" ? window.location.origin : undefined,
          },
        });
        if (res.error) {
          setStatusMessage(res.error.message);
        } else {
          setStatusMessage(
            "Magic sign-in link sent! Open your email inbox on this device to enter."
          );
        }
        return;
      }

      const res =
        authMode === "signup"
          ? await supabase.auth.signUp({
              email: email.trim(),
              password,
            })
          : await supabase.auth.signInWithPassword({
              email: email.trim(),
              password,
            });

      if (res.error) {
        setStatusMessage(res.error.message);
      } else if (authMode === "signup" && !res.data.session) {
        setStatusMessage(
          "Account created! Check your email to confirm your account, then sign in."
        );
      } else {
        onAuthenticated();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-10 sm:px-6">
      <div className="liquid-glass rounded-[32px] bg-[var(--bg-surface)] p-6 sm:p-10 shadow-xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--emerald-deep)] text-[var(--lime-cta)]">
              <Leaf className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
              Harbor<span className="italic text-[var(--accent)]">Learn</span>
            </span>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold ${
              cloudConfigured
                ? "bg-[var(--success-bg)] text-[var(--success-text)]"
                : "bg-[var(--bg-app)] text-[var(--text-secondary)]"
            }`}
          >
            <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {cloudConfigured ? "Cloud Sync Active" : "Local Offline Mode"}
            </span>
          </span>
        </div>

        <h1 className="font-editorial text-3xl font-semibold text-[var(--text-primary)] sm:text-4xl">
          Welcome to Your{" "}
          <span className="italic text-[var(--accent)]">Personal</span>{" "}
          Learning Studio
        </h1>
        <p className="mt-2 text-base text-[var(--text-secondary)]">
          Sign in to access only your private profile, Level 1 &rarr; Level 2
          progression, and synced daily lessons across every device.
        </p>

        {!cloudConfigured ? (
          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            <div>
              <label
                htmlFor="local-learner-name"
                className="mb-1.5 block text-sm font-bold text-[var(--text-primary)]"
              >
                Your Name (Local Mode)
              </label>
              <input
                id="local-learner-name"
                type="text"
                required
                value={localName}
                onChange={(e) => setLocalName(e.target.value)}
                placeholder="Enter your name"
                className="min-h-[56px] w-full rounded-2xl border-2 border-[var(--border-strong)] bg-[var(--bg-app)] px-4 text-base font-semibold text-[var(--text-primary)]"
              />
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[56px] items-center justify-center gap-2 rounded-full bg-[var(--lime-cta)] px-6 py-3 text-base font-bold text-[var(--lime-cta-text)] cursor-pointer"
            >
              <span>Start at Level 1</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </form>
        ) : (
          <>
            <div
              className="mt-6 grid grid-cols-3 gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1.5"
              role="tablist"
              aria-label="Authentication mode"
            >
              {[
                { id: "signin", label: "Sign In" },
                { id: "signup", label: "Create Account" },
                { id: "magic", label: "Magic Link" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={authMode === tab.id}
                  onClick={() => {
                    setAuthMode(tab.id as "signin" | "signup" | "magic");
                    setStatusMessage(null);
                  }}
                  className={`min-h-[44px] rounded-full px-3 py-1.5 text-xs sm:text-sm font-bold cursor-pointer ${
                    authMode === tab.id
                      ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm"
                      : "text-[var(--text-secondary)]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1.5 block text-sm font-bold text-[var(--text-primary)]"
                >
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="min-h-[56px] w-full rounded-2xl border-2 border-[var(--border-strong)] bg-[var(--bg-app)] px-4 text-base text-[var(--text-primary)]"
                />
              </div>

              {authMode !== "magic" && (
                <div>
                  <label
                    htmlFor="auth-password"
                    className="mb-1.5 block text-sm font-bold text-[var(--text-primary)]"
                  >
                    Password
                  </label>
                  <input
                    id="auth-password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="min-h-[56px] w-full rounded-2xl border-2 border-[var(--border-strong)] bg-[var(--bg-app)] px-4 text-base text-[var(--text-primary)]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="inline-flex min-h-[56px] items-center justify-center gap-2 rounded-full bg-[var(--lime-cta)] px-6 py-3 text-base font-bold text-[var(--lime-cta-text)] hover:bg-[var(--lime-cta-hover)] disabled:opacity-50 cursor-pointer"
              >
                {authMode === "magic" ? (
                  <Mail className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                )}
                <span>
                  {busy
                    ? "Please wait..."
                    : authMode === "signup"
                    ? "Create Private Account"
                    : authMode === "magic"
                    ? "Send Magic Sign-In Link"
                    : "Sign In to My Profile"}
                </span>
              </button>
            </form>
          </>
        )}

        {statusMessage && (
          <div
            role="status"
            className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[var(--support-border)] bg-[var(--support-bg)] p-3.5 text-sm text-[var(--support-text)]"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        )}
      </div>
    </main>
  );
}
