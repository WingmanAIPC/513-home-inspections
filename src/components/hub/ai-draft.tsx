"use client";

import { LoaderCircle, Mail, MessageSquare, RotateCcw, Sparkles } from "lucide-react";
import { useState } from "react";
import { hub } from "@/lib/hub/store";
import { services } from "@/lib/site/services";
import { cn } from "@/lib/utils";
import { btn, Button, CopyButton } from "./ui";

type DraftKind = "lead-reply" | "lead-follow-up" | "review-request" | "agent-thanks" | "agent-check-in";

/**
 * Drafts a message through /api/ai/draft and lets Cheryl edit it before it
 * goes anywhere. Nothing is sent from here: the buttons copy the text or open
 * her own Messages / Mail app with it filled in.
 */
export function DraftPanel({
  kind,
  details,
  phone,
  email,
  label = "Draft a reply",
}: {
  kind: DraftKind;
  details: Record<string, string>;
  phone?: string;
  email?: string;
  label?: string;
}) {
  const [text, setText] = useState("");
  const [mode, setMode] = useState<"ai" | "template" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function draft() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/ai/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, details }),
      });
      const json = (await res.json()) as { text?: string; mode?: "ai" | "template"; error?: string };
      if (!res.ok || !json.text) throw new Error(json.error ?? "Could not draft a message.");
      setText(json.text);
      setMode(json.mode ?? null);
      if (json.mode === "ai") hub.logActivity("ai", `Sent ${details.name || "contact"}'s details to the AI for a draft message`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not draft a message.");
    } finally {
      setBusy(false);
    }
  }

  if (!text) {
    return (
      <div className="rounded-3xl bg-tint-blue p-5">
        <p className="flex items-center gap-2 text-sm font-semibold text-navy">
          <Sparkles className="size-4" />
          {label}
        </p>
        <p className="mt-1 text-sm text-navy/70">Get a ready-to-edit message based on the details above.</p>
        <Button onClick={draft} disabled={busy} className="mt-4">
          {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
          {busy ? "Writing…" : "Write it for me"}
        </Button>
        {error && <p className="mt-3 text-sm font-medium text-brand-600">{error}</p>}
      </div>
    );
  }

  const digits = phone?.replace(/\D/g, "");
  return (
    <div className="rounded-3xl bg-tint-blue p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm font-semibold text-navy">
          <Sparkles className="size-4" />
          Draft
        </p>
        <span className="rounded-full bg-white/70 px-2.5 py-1 text-[11px] font-semibold text-navy">
          {mode === "ai" ? "Written by AI" : "Template (AI not connected)"}
        </span>
      </div>
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        rows={8}
        aria-label="Message draft"
        className="mt-3 w-full resize-y rounded-2xl border border-white bg-white p-3.5 text-[15px] leading-relaxed text-ink focus:outline-none focus:ring-4 focus:ring-navy-600/15"
      />
      <p className="mt-2 text-xs text-navy/70">Read it before you send it. Nothing leaves the hub on its own.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <CopyButton text={text} />
        {digits && (
          <a href={`sms:${digits}?&body=${encodeURIComponent(text)}`} className={btn("outline")}>
            <MessageSquare className="size-4" />
            Open in Messages
          </a>
        )}
        {email && (
          <a
            href={`mailto:${email}?subject=${encodeURIComponent("513 Home Inspections")}&body=${encodeURIComponent(text)}`}
            className={btn("outline")}
          >
            <Mail className="size-4" />
            Open in Mail
          </a>
        )}
        <Button variant="ghost" onClick={draft} disabled={busy}>
          {busy ? <LoaderCircle className="size-4 animate-spin" /> : <RotateCcw className="size-4" />}
          Redo
        </Button>
      </div>
      {error && <p className="mt-3 text-sm font-medium text-brand-600">{error}</p>}
    </div>
  );
}

export function ServicePicker({ value, onChange }: { value: string[]; onChange: (next: string[]) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {services.map((service) => {
        const active = value.includes(service.slug);
        return (
          <button
            key={service.slug}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(active ? value.filter((s) => s !== service.slug) : [...value, service.slug])}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm font-semibold transition",
              active ? "border-ink bg-ink text-white" : "border-line bg-white text-muted hover:border-ink/30 hover:text-ink",
            )}
          >
            {service.shortName}
          </button>
        );
      })}
    </div>
  );
}
