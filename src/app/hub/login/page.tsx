"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { LoaderCircle, LockKeyhole } from "lucide-react";
import { Suspense, useState, type FormEvent } from "react";
import { Logo } from "@/components/brand";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { supabaseEnabled } from "@/lib/supabase/config";

const ERRORS: Record<string, string> = {
  "not-member": "That Google account is not on the hub's member list. Use the account that was invited.",
  "sign-in": "The sign-in did not complete. Please try again.",
  setup: "The hub's database is not set up yet. Run supabase/schema.sql in the Supabase SQL editor.",
};

export default function LoginPage() {
  return (
    <Suspense>
      <Login />
    </Suspense>
  );
}

function Login() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next");
  // Only follow in-hub paths so the link cannot be used to bounce somewhere else.
  const destination = next?.startsWith("/hub") ? next : "/hub";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(ERRORS[params.get("error") ?? ""] ?? "");

  async function withGoogle() {
    setBusy(true);
    setError("");
    const callback = new URL("/auth/callback", window.location.origin);
    if (destination !== "/hub") callback.searchParams.set("next", destination);
    const { error: failed } = await supabaseBrowser().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callback.toString(), queryParams: { prompt: "select_account" } },
    });
    if (failed) {
      setError("Google sign-in is not switched on for this project yet.");
      setBusy(false);
    }
  }

  async function withPasscode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const passcode = String(new FormData(event.currentTarget).get("passcode") ?? "");
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/hub/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });
      if (!res.ok) throw new Error(((await res.json()) as { error?: string }).error ?? "Could not sign in.");
      router.replace(destination);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
      setBusy(false);
    }
  }

  return (
    <main className="blueprint relative grid min-h-dvh place-items-center overflow-hidden bg-navy px-5 py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-32 -top-40 size-[34rem] rounded-full bg-[radial-gradient(closest-side,rgb(200_55_45/0.45),transparent)]"
      />
      <div className="relative w-full max-w-sm">
        <Logo variant="hub" onDark className="justify-center" markClassName="size-12" />
        <div className="mt-8 rounded-4xl bg-white p-7 shadow-lift sm:p-8">
          <span className="grid size-12 place-items-center rounded-2xl bg-tint-blue text-navy">
            <LockKeyhole className="size-5" />
          </span>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight text-ink">
            Welcome <em className="font-serif font-normal italic text-brand">back.</em>
          </h1>

          {supabaseEnabled ? (
            <>
              <p className="mt-1.5 text-sm text-muted">Sign in with the Google account that was invited to the hub.</p>
              <button
                type="button"
                onClick={withGoogle}
                disabled={busy}
                className="mt-6 flex h-12 w-full items-center justify-center gap-3 rounded-full border border-line bg-white text-[15px] font-semibold text-ink transition hover:border-ink/25 hover:shadow-soft disabled:opacity-60"
              >
                {busy ? <LoaderCircle className="size-5 animate-spin" /> : <GoogleG />}
                Continue with Google
              </button>
            </>
          ) : (
            <form onSubmit={withPasscode}>
              <p className="mt-1.5 text-sm text-muted">Enter the hub passcode to continue.</p>
              <label className="mt-6 grid gap-1.5 text-[13px] font-semibold text-ink">
                Passcode
                <input
                  name="passcode"
                  type="password"
                  required
                  autoFocus
                  autoComplete="current-password"
                  className="h-12 w-full rounded-2xl border border-line px-4 text-base text-ink focus:border-navy-600 focus:outline-none focus:ring-4 focus:ring-navy-600/10"
                />
              </label>
              <button
                type="submit"
                disabled={busy}
                className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand text-[15px] font-semibold text-white transition hover:bg-brand-600 disabled:opacity-60"
              >
                {busy ? <LoaderCircle className="size-5 animate-spin" /> : "Open the hub"}
              </button>
            </form>
          )}

          {error && (
            <p role="alert" className="mt-4 rounded-2xl bg-tint-pink px-4 py-2.5 text-sm font-medium text-brand-600">
              {error}
            </p>
          )}
        </div>
        <p className="mt-6 text-center font-serif text-lg italic text-white/60">Modern inspections, old-school integrity.</p>
      </div>
    </main>
  );
}

/** Google's "G", drawn inline so the button needs no external image. */
function GoogleG() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}
