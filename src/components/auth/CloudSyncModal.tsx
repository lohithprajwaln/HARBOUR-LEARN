"use client";

import React, { useEffect, useState } from "react";
import { Cloud, CloudOff, LogOut, ShieldCheck, X } from "lucide-react";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";

interface CloudSyncModalProps {
  onAuthChanged: () => void;
  onClose: () => void;
}

export function CloudSyncModal({
  onAuthChanged,
  onClose,
}: CloudSyncModalProps) {
  const configured = isSupabaseConfigured();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email ?? null);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) return;

    setBusy(true);
    setStatusMessage(null);

    try {
      const res = isSignUp
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password });

      if (res.error) {
        setStatusMessage(res.error.message);
      } else {
        setUserEmail(res.data.user?.email ?? email);
        setStatusMessage(
          isSignUp
            ? "Account created. Your profiles and semester queues are syncing."
            : "Signed in. Profiles and semester queues synced."
        );
        onAuthChanged();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setUserEmail(null);
    setStatusMessage("Signed out. Local device persistence remains active.");
    onAuthChanged();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cloud-sync-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
    >
      <div className="liquid-glass w-full max-w-lg rounded-[28px] bg-[var(--bg-surface)] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--emerald-deep)] text-[#8CE052]">
              {configured ? (
                <Cloud className="h-6 w-6" aria-hidden="true" />
              ) : (
                <CloudOff className="h-6 w-6" aria-hidden="true" />
              )}
            </span>
            <div>
              <h2
                id="cloud-sync-title"
                className="font-editorial text-2xl font-bold text-[var(--text-primary)]"
              >
                Multi-Device Cloud Sync
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                {configured
                  ? "Supabase Auth, PostgreSQL & Storage connected"
                  : "Local Persistence Mode active (Supabase env keys optional)"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close cloud sync dialog"
            className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-app)] text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {!configured ? (
          <div className="mt-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4 text-sm text-[var(--text-secondary)]">
            <p className="font-bold text-[var(--text-primary)]">
              Running seamlessly in Local Mode
            </p>
            <p className="mt-1">
              All learner profiles, uploaded photos, semester queues, and daily
              non-repeating question history are saved on this device. To enable
              permanent multi-device cloud sync, add{" "}
              <code className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-xs">
                NEXT_PUBLIC_SUPABASE_URL
              </code>{" "}
              and{" "}
              <code className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-xs">
                NEXT_PUBLIC_SUPABASE_ANON_KEY
              </code>{" "}
              to <code className="font-mono text-xs">.env.local</code> and apply{" "}
              <code className="font-mono text-xs">supabase/schema.sql</code>.
            </p>
          </div>
        ) : userEmail ? (
          <div className="mt-5 flex flex-col gap-4">
            <div className="flex items-center gap-3 rounded-2xl border border-[var(--success-border)] bg-[var(--success-bg)] p-4 text-[var(--success-text)]">
              <ShieldCheck className="h-6 w-6 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-bold">Signed in as {userEmail}</p>
                <p className="text-xs">
                  Profiles, semester queues, and completed question IDs sync automatically.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-app)] px-5 py-2.5 text-sm font-bold text-[var(--text-primary)] cursor-pointer"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3">
            <div>
              <label
                htmlFor="sync-email"
                className="mb-1 block text-sm font-bold text-[var(--text-primary)]"
              >
                Educator or Family Email
              </label>
              <input
                id="sync-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="educator@example.org"
                className="min-h-[52px] w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-app)] px-4 text-base text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label
                htmlFor="sync-password"
                className="mb-1 block text-sm font-bold text-[var(--text-primary)]"
              >
                Password
              </label>
              <input
                id="sync-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="min-h-[52px] w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-app)] px-4 text-base text-[var(--text-primary)]"
              />
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={busy}
                className="inline-flex min-h-[52px] flex-1 items-center justify-center rounded-full bg-[var(--emerald-deep)] px-5 py-2.5 text-base font-bold text-white cursor-pointer disabled:opacity-50"
              >
                {busy
                  ? "Connecting..."
                  : isSignUp
                  ? "Create Cloud Account"
                  : "Sign In & Sync"}
              </button>
              <button
                type="button"
                onClick={() => setIsSignUp((prev) => !prev)}
                className="min-h-[52px] rounded-full border border-[var(--border-subtle)] bg-[var(--bg-app)] px-4 py-2 text-sm font-bold text-[var(--text-primary)] cursor-pointer"
              >
                {isSignUp ? "Have an account?" : "New account"}
              </button>
            </div>
          </form>
        )}

        {statusMessage && (
          <p
            role="status"
            className="mt-4 rounded-2xl border border-[var(--support-border)] bg-[var(--support-bg)] px-4 py-2.5 text-sm text-[var(--support-text)]"
          >
            {statusMessage}
          </p>
        )}
      </div>
    </div>
  );
}
