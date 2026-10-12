"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Check, FileText } from "lucide-react";
import { findings, recording, transcript } from "./data";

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

      <p className="mt-3 text-sm text-muted">
        Recording ✓ · Draft ✓ · Photos ✓ · Attached to Spectora ✓
      </p>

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

      <div className="mt-5 grid gap-5 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <div>
      <h3 className="text-sm font-semibold text-ink">Checklist draft · {findings.length} findings</h3>
      <ul className="mt-2 space-y-3">
        {findings.map((f) => (
          <li key={f.id} className="flex gap-3 rounded-2xl border border-line p-3">
            <figure className="w-24 shrink-0 sm:w-28">
              <Image src={f.photo.src} alt={f.photo.alt} width={224} height={168}
                className="aspect-[4/3] w-full rounded-xl object-cover" />
              <figcaption className="mt-1 text-[11px] text-muted">Sample photo</figcaption>
            </figure>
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

      </div>
      <div className="md:sticky md:top-4 md:self-start">
      <h3 className="text-sm font-semibold text-ink">Transcript</h3>
      <p className="text-xs text-muted">Text only. Tap a finding&rsquo;s timestamp to highlight its line.</p>
      <ol className="mt-2 max-h-72 space-y-1 overflow-y-auto rounded-2xl md:max-h-none md:overflow-visible border border-line p-2 text-sm">
        {transcript.map((l) => (
          <li key={l.ts} ref={(el) => { lineRefs.current[l.ts] = el; }} tabIndex={-1}
            className={`flex gap-3 rounded-lg px-2 py-1 outline-none ${active === l.ts ? "bg-tint-blue" : ""}`}>
            <span className="shrink-0 font-mono text-xs leading-5 text-muted">{l.ts}</span>
            <span className="text-ink">{l.text}</span>
          </li>
        ))}
      </ol>
      </div>
      </div>

      <div className="mt-5 flex items-center gap-3 rounded-2xl bg-tint-sand p-3 text-sm text-ink">
        <FileText className="size-5 shrink-0 text-navy-600" aria-hidden />
        <span>Finished PDF: <strong>Winton-Rd-Inspection.pdf</strong> attached to the inspection in Spectora.</span>
      </div>
    </section>
  );
}
