"use client";

import { useState } from "react";
import { Check, ChevronDown, CalendarClock } from "lucide-react";
import { needsYou, plan, quietAgents, slots } from "./data";

export function CherylCard() {
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [open, setOpen] = useState(false);
  const [agentId, setAgentId] = useState(quietAgents[2].id);
  const [slot, setSlot] = useState(slots[0]);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [sentNote, setSentNote] = useState("");
  const agent = quietAgents.find((a) => a.id === agentId)!;

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    try {
      const res = await fetch("/api/spectora-lite/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agent: agent.name, slot }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error ?? "Not confirmed");
      setSentNote(`Sent to ${agent.name} · offered ${slot} (demo: confirmed by server, no real email)`);
      setState("sent");
    } catch {
      setState("error");
    }
  }

  return (
    <section id="cheryl" aria-labelledby="cheryl-title" className="rounded-3xl border border-line bg-card p-5 shadow-soft sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted">Cheryl · office</p>
      <h2 id="cheryl-title" className="sr-only">Cheryl&rsquo;s day</h2>
      <div className="mt-2 grid gap-x-8 gap-y-6 lg:grid-cols-2">
      <div>
      <h3 className="text-xl font-bold text-navy">Today&rsquo;s plan</h3>
      <ul className="mt-3 divide-y divide-line">
        {plan.map((p) => (
          <li key={p.time} className="py-2.5">
            <div className="flex gap-3">
              <span className="w-20 shrink-0 text-sm font-semibold text-ink">{p.time}</span>
              <span className="text-sm text-ink">{p.what} <span className="text-muted">· {p.who}</span></span>
            </div>
            {p.clash && (
              <p className="ml-23 mt-1 flex items-start gap-1.5 rounded-lg bg-tint-peach px-2 py-1 text-xs text-ink">
                <CalendarClock className="mt-0.5 size-3.5 shrink-0 text-navy-600" aria-hidden />
                <span><span className="font-semibold">Calendar clash:</span> {p.clashNote}</span>
              </p>
            )}
          </li>
        ))}
      </ul>

      <h3 className="mt-6 text-lg font-bold text-navy">Needs you</h3>
      <ul className="mt-2 space-y-2">
        {needsYou.map((n) => (
          <li key={n.id} className="flex items-center gap-3 rounded-xl border border-line px-3 py-2">
            <button type="button" onClick={() => setDone((d) => ({ ...d, [n.id]: !d[n.id] }))}
              aria-label={done[n.id] ? `Mark not done: ${n.text}` : `Mark done: ${n.text}`} aria-pressed={!!done[n.id]}
              className={`flex size-6 shrink-0 items-center justify-center rounded-full border ${done[n.id] ? "border-navy-600 bg-navy-600 text-white" : "border-muted"}`}>
              {done[n.id] && <Check className="size-4" aria-hidden />}
            </button>
            <span className={`text-sm ${done[n.id] ? "text-muted line-through" : "text-ink"}`}>{n.text}</span>
          </li>
        ))}
      </ul>

      </div>
      <div>
      <h3 className="text-lg font-bold text-navy lg:text-xl">Agents gone quiet</h3>
      <ul className="mt-2 divide-y divide-line">
        {quietAgents.map((a) => (
          <li key={a.id} className="flex items-center justify-between gap-3 py-2 text-sm">
            <span className="text-ink">{a.name} <span className="text-muted">· {a.role}</span></span>
            <span className="shrink-0 text-muted">{a.days} days since last referral</span>
          </li>
        ))}
      </ul>

      <div className="mt-3 rounded-2xl border border-line">
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="draft-body"
          className="flex w-full items-center justify-between px-3 py-2.5 text-left text-sm font-semibold text-ink">
          <span>Draft check-in to {agent.name} <span className="font-normal text-muted">· review before sending</span></span>
          <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
        </button>
        {open && (
          <form id="draft-body" onSubmit={send} className="space-y-3 border-t border-line px-3 py-3 text-sm">
            <p className="inline-block rounded-md bg-tint-sand px-2 py-0.5 text-xs font-semibold text-ink">Draft — review before sending</p>
            <label className="block">
              <span className="text-muted">To</span>
              <select value={agentId} onChange={(e) => { setAgentId(e.target.value); setState("idle"); }}
                className="mt-1 block w-full rounded-lg border border-line bg-card px-2 py-1.5 text-ink">
                {quietAgents.map((a) => <option key={a.id} value={a.id}>{a.name} · {a.role}</option>)}
              </select>
            </label>
            <div className="rounded-lg border border-dashed border-line bg-paper p-3 text-ink">
              <p>Hi {agent.name},</p>
              <p className="mt-2">It&rsquo;s been a little while. We&rsquo;d love to catch up and hear what your clients are looking for this season. Would a quick call work?</p>
              <p className="mt-2">Cheryl · 513 Home Inspections</p>
            </div>
            <fieldset>
              <legend className="text-muted">Offer a time</legend>
              <div className="mt-1 flex flex-wrap gap-2">
                {slots.map((s) => (
                  <label key={s} className={`cursor-pointer rounded-full border px-3 py-1 ${slot === s ? "border-navy-600 bg-tint-blue text-navy" : "border-line text-ink"}`}>
                    <input type="radio" name="slot" value={s} checked={slot === s} onChange={() => { setSlot(s); setState("idle"); }} className="sr-only" />
                    {s}
                  </label>
                ))}
              </div>
            </fieldset>
            <button type="submit" disabled={state === "sending" || state === "sent"}
              className="rounded-full bg-navy px-4 py-2 font-semibold text-white disabled:opacity-70">
              {state === "sending" ? `Sending to ${agent.name}…` : state === "sent" ? `Sent to ${agent.name}` : `Send to ${agent.name}`}
            </button>
            {state === "sent" && (
              <p role="status" className="flex items-start gap-1.5 rounded-lg bg-tint-mint px-3 py-2 text-ink">
                <Check className="mt-0.5 size-4 shrink-0" aria-hidden /> {sentNote}
              </p>
            )}
            {state === "error" && (
              <p role="alert" className="rounded-lg bg-tint-sand px-3 py-2 text-ink">Not sent. The server didn&rsquo;t confirm, so try again.</p>
            )}
          </form>
        )}
      </div>
      </div>
      </div>
    </section>
  );
}
