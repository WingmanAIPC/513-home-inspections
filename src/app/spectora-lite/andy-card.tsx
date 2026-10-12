"use client";

import { useEffect, useRef, useState } from "react";
import { Check, FileText, Mic, ListChecks, Image as ImageIcon } from "lucide-react";
import { findings, recording, transcript } from "./data";

const steps = [
  { label: "Plaud recording", icon: Mic },
  { label: "Checklist draft", icon: ListChecks },
  { label: "Photo per finding", icon: ImageIcon },
  { label: "PDF attached in Spectora", icon: FileText },
];

export function AndyCard() {
  const [synced, setSynced] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [uploaded, setUploaded] = useState<string | null>(null);
  const lineRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  // Quiet status: waits once, then settles to "synced". No spinner, no loop.
  useEffect(() => {
    const t = setTimeout(() => setSynced(true), 2500);
    return () => clearTimeout(t);
  }, []);

  function jumpTo(ts: string) {
    setActive(ts);
    lineRefs.current[ts]?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    lineRefs.current[ts]?.focus({ preventScroll: true });
  }

  return (
    <section id="andy" aria-labelledby="andy-title" className="rounded-3xl border border-line bg-card p-5 shadow-soft sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted">Andy · tablet</p>
      <h2 id="andy-title" className="mt-1 text-xl font-bold text-navy">{recording.property}</h2>
      <p className="text-sm text-muted">{recording.client} · recorded {recording.started} · {recording.length}</p>

      <ol className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Report flow">
        {steps.map((s, i) => (
          <li key={s.label} className="flex items-center gap-2 rounded-xl bg-tint-sand px-3 py-2 text-sm text-ink">
            <s.icon className="size-4 shrink-0 text-navy-600" aria-hidden />
            <span><span className="sr-only">Step {i + 1}: </span>{s.label}</span>
          </li>
        ))}
      </ol>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted" aria-live="polite">
        <span key={synced ? "s" : "w"} className="animate-fade">
          {synced ? "synced 1:52 PM" : "waiting on Plaud · last synced 1:41 PM"}
        </span>
        <button type="button" onClick={() => fileRef.current?.click()} className="text-navy-600 underline underline-offset-2 hover:text-navy">
          upload a recording manually
        </button>
        <input ref={fileRef} type="file" accept="audio/*" className="sr-only" tabIndex={-1} aria-hidden
          onChange={(e) => setUploaded(e.target.files?.[0]?.name ?? null)} />
      </div>
      {uploaded && (
        <p role="status" className="mt-2 rounded-lg bg-tint-mint px-3 py-2 text-sm text-ink">
          <Check className="mr-1 inline size-4" aria-hidden /> {uploaded} selected. In the live version it would be added to the draft.
        </p>
      )}

      <h3 className="mt-5 text-sm font-semibold text-ink">Checklist draft · {findings.length} findings</h3>
      <ul className="mt-2 space-y-3">
        {findings.map((f) => (
          <li key={f.id} className="flex gap-3 rounded-2xl border border-line p-3">
            <div className="flex size-20 shrink-0 flex-col items-center justify-center rounded-xl text-center text-[11px] leading-tight text-ink sm:size-24"
              style={{ background: f.photo.hue }} role="img" aria-label={`Matched photo: ${f.photo.label}`}>
              <ImageIcon className="mb-1 size-5 text-navy-600" aria-hidden />
              {f.photo.label}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">{f.area}</p>
              <p className="font-semibold text-ink">{f.title}</p>
              <p className="text-sm text-muted">{f.note}</p>
              <button type="button" onClick={() => jumpTo(f.ts)}
                aria-label={`Jump to transcript line at ${f.ts}`}
                className="mt-1 rounded-md bg-tint-blue px-2 py-0.5 font-mono text-xs text-navy hover:bg-chart-soft">
                {f.ts}
              </button>
            </div>
          </li>
        ))}
      </ul>

      <h3 className="mt-5 text-sm font-semibold text-ink">Transcript</h3>
      <p className="text-xs text-muted">Text only. Tap a timestamp above to jump to its line.</p>
      <ol className="mt-2 max-h-56 space-y-1 overflow-y-auto rounded-2xl border border-line p-2 text-sm">
        {transcript.map((l) => (
          <li key={l.ts} ref={(el) => { lineRefs.current[l.ts] = el; }} tabIndex={-1}
            className={`flex gap-3 rounded-lg px-2 py-1 outline-none ${active === l.ts ? "bg-tint-blue" : ""}`}>
            <span className="shrink-0 font-mono text-xs leading-5 text-muted">{l.ts}</span>
            <span className="text-ink">{l.text}</span>
          </li>
        ))}
      </ol>

      <div className="mt-5 flex items-center gap-3 rounded-2xl bg-tint-sand p-3 text-sm text-ink">
        <FileText className="size-5 shrink-0 text-navy-600" aria-hidden />
        <span>Finished PDF: <strong>Winton-Rd-Inspection.pdf</strong> attached to the inspection in Spectora.</span>
      </div>
    </section>
  );
}
