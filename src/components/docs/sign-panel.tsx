"use client";

import { LoaderCircle, PenLine } from "lucide-react";
import { useState } from "react";
import { SignaturePad } from "./signature-pad";

/**
 * The last step of signing: type your name, draw your signature, confirm.
 * Used on the client's private link and when signing in person on the
 * inspector's device.
 */
export function SignPanel({
  titles,
  expectedName,
  onSign,
}: {
  /** The documents this one signature will cover. */
  titles: string[];
  expectedName: string;
  onSign: (name: string, image: string) => Promise<void>;
}) {
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ready = name.trim().length >= 3 && image && agreed;

  async function submit() {
    setBusy(true);
    setError("");
    try {
      await onSign(name.trim(), image);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The signature could not be saved. Please try again.");
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-3xl rounded-3xl border border-line bg-white p-6 shadow-soft sm:p-8" aria-label="Sign">
      <h2 className="flex items-center gap-2.5 text-xl font-semibold tracking-tight text-ink">
        <span className="grid size-9 place-items-center rounded-xl bg-tint-pink text-brand">
          <PenLine className="size-4" />
        </span>
        Sign
      </h2>
      <p className="mt-2 text-sm text-muted">
        One signature covers {titles.length === 1 ? "this document" : `all ${titles.length} documents`}: {titles.join(", ")}.
      </p>

      <label className="mt-6 grid gap-1.5 text-[13px] font-semibold text-ink">
        Your full legal name
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={expectedName || "First and last name"}
          autoComplete="name"
          className="h-12 w-full rounded-2xl border border-line px-4 text-base font-normal text-ink focus:border-navy-600 focus:outline-none focus:ring-4 focus:ring-navy-600/10"
        />
      </label>

      <p className="mb-1.5 mt-5 text-[13px] font-semibold text-ink">Your signature</p>
      <SignaturePad onChange={setImage} />

      <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl bg-paper p-4 text-sm leading-relaxed text-ink">
        <input type="checkbox" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} className="mt-1 size-4 shrink-0 accent-[#14284b]" />
        <span>
          I have read {titles.length === 1 ? "this document" : "these documents"} and agree to {titles.length === 1 ? "its" : "their"} terms. I agree to sign
          electronically, and understand my electronic signature has the same effect as signing on paper.
        </span>
      </label>

      {error && (
        <p role="alert" className="mt-4 rounded-2xl bg-tint-pink px-4 py-3 text-sm font-medium text-brand-600">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={submit}
        disabled={!ready || busy}
        className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-brand text-base font-semibold text-white shadow-[0_8px_20px_-8px_rgb(200_55_45/0.7)] transition hover:bg-brand-600 disabled:opacity-45 disabled:shadow-none"
      >
        {busy ? <LoaderCircle className="size-5 animate-spin" /> : `Sign ${titles.length === 1 ? "agreement" : `${titles.length} documents`}`}
      </button>
      <p className="mt-3 text-center text-xs text-subtle">Your name, signature, and the date and time are recorded with the document.</p>
    </section>
  );
}
