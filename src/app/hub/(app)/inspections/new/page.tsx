"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CircleCheck, ExternalLink, LoaderCircle, Mic, Sparkles, TriangleAlert } from "lucide-react";
import { Suspense, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { ServicePicker } from "@/components/hub/ai-draft";
import { useHubState } from "@/components/hub/shell";
import { btn, Button, Card, CopyButton, Field, input, PageHeader, Toggle } from "@/components/hub/ui";
import { emptyIntake, handoffText, PENDING_NOTE_KEY, serviceLabel } from "@/lib/hub/derive";
import { hub } from "@/lib/hub/store";
import { FOUNDATIONS, PROPERTY_TYPES, type Contact, type Inspection, type IntakeDraft, type Lead } from "@/lib/hub/types";
import { cn, formatDay, formatTime, money, todayISO } from "@/lib/utils";

const SAMPLE_NOTE = `Call with Megan Hartley, 513-555-0147, megan.hartley@example.com. She and her husband are under contract on 5821 Winton Ridge Lane in Fairfield, 45014. Built in 1987, about 2,150 square feet, full basement. Sellers still live there. Her agent is Dana Whitlock with Queen City Home Group. Closing is on the 28th so she wants the inspection as early next week as we can do it, mornings are best. She wants the full home inspection plus radon and the termite inspection since it is a VA loan. There is a Supra lockbox on the front door. She is worried about the age of the roof and some staining on the basement wall near the sump pump.`;

export default function NewInspectionPage() {
  return (
    <Suspense>
      <Intake />
    </Suspense>
  );
}

type AgentValue = { name: string; company: string; phone: string };

/** Name, brokerage and phone for one agent, with autofill from agents already in Contacts. */
function AgentFields({
  label,
  agents,
  value,
  onChange,
}: {
  label: string;
  agents: Contact[];
  value: AgentValue;
  onChange: (next: AgentValue) => void;
}) {
  const listId = `agents-${label.replace(/\W+/g, "-").toLowerCase()}`;
  return (
    <div className="grid gap-3 md:grid-cols-3">
      <Field label={label}>
        <input
          value={value.name}
          list={listId}
          onChange={(e) => {
            const known = agents.find((a) => a.name.toLowerCase() === e.target.value.trim().toLowerCase());
            onChange(known ? { name: e.target.value, company: known.company ?? "", phone: known.phone } : { ...value, name: e.target.value });
          }}
          className={input}
          placeholder="Start typing a name"
        />
        <datalist id={listId}>
          {agents.map((a) => (
            <option key={a.id} value={a.name} />
          ))}
        </datalist>
      </Field>
      <Field label="Brokerage">
        <input value={value.company} onChange={(e) => onChange({ ...value, company: e.target.value })} className={input} />
      </Field>
      <Field label="Phone">
        <input value={value.phone} onChange={(e) => onChange({ ...value, phone: e.target.value })} type="tel" inputMode="tel" className={input} />
      </Field>
    </div>
  );
}

const fromLead = (lead: Lead): Partial<IntakeDraft> => ({
  clientName: lead.name,
  clientPhone: lead.phone,
  clientEmail: lead.email,
  agentName: lead.agentName ?? "",
  address: lead.address,
  city: lead.city,
  services: lead.services.length ? lead.services : ["residential-home-inspection"],
  date: lead.preferredDate ?? "",
  notes: lead.message,
});

function Intake() {
  const state = useHubState();
  const leadId = useSearchParams().get("lead");
  const lead = state.leads.find((item) => item.id === leadId);

  const [form, setForm] = useState<IntakeDraft>(() => ({ ...emptyIntake(), ...(lead ? fromLead(lead) : {}) }));
  const [feeOverride, setFeeOverride] = useState("");
  // A note handed over from the Smart Inbox on the Connections screen.
  const [note, setNote] = useState(() =>
    typeof window === "undefined" ? "" : (window.sessionStorage.getItem(PENDING_NOTE_KEY) ?? ""),
  );
  useEffect(() => window.sessionStorage.removeItem(PENDING_NOTE_KEY), []);
  const [ai, setAi] = useState<{ busy: boolean; message?: string; tone?: "ok" | "warn" | "error" }>({ busy: false });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<{ job: Inspection; client: Contact; agent?: Contact; listingAgent?: Contact } | null>(null);

  const set = <K extends keyof IntakeDraft>(key: K, value: IntakeDraft[K]) => setForm((current) => ({ ...current, [key]: value }));
  const agents = useMemo(() => state.contacts.filter((c) => c.type === "agent"), [state.contacts]);

  const listFee = form.services.reduce((sum, slug) => sum + (state.fees[slug] ?? 0), 0);
  const fee = feeOverride === "" ? listFee : Number(feeOverride) || 0;
  const duration = form.services.includes("residential-home-inspection") ? 180 : 120;
  const clash = form.date
    ? state.inspections.find((job) => job.date === form.date && job.start === form.start && !job.inspected)
    : undefined;

  async function readNote() {
    setAi({ busy: true });
    try {
      const res = await fetch("/api/ai/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: note, today: todayISO() }),
      });
      const json = (await res.json()) as { fields?: Partial<IntakeDraft>; mode?: "ai" | "basic"; error?: string };
      if (!res.ok || !json.fields) throw new Error(json.error ?? "Could not read that note.");

      // Only take values the note actually supplied; never blank out what was typed by hand.
      const filled = Object.entries(json.fields).filter(([, value]) =>
        Array.isArray(value) ? value.length > 0 : typeof value === "boolean" ? true : Boolean(value),
      );
      setForm((current) => {
        const next = { ...current, ...Object.fromEntries(filled) };
        // A known agent brings their brokerage and phone along.
        const known = (name: string) => agents.find((a) => a.name.toLowerCase() === name.trim().toLowerCase());
        const buyer = known(next.agentName);
        const lister = known(next.listingAgentName);
        return {
          ...next,
          agentCompany: next.agentCompany || (buyer?.company ?? ""),
          agentPhone: next.agentPhone || (buyer?.phone ?? ""),
          listingAgentCompany: next.listingAgentCompany || (lister?.company ?? ""),
          listingAgentPhone: next.listingAgentPhone || (lister?.phone ?? ""),
        };
      });
      if (json.mode === "ai") hub.logActivity("ai", `Sent a call note (${note.length.toLocaleString()} characters) to the AI to fill an order`);
      const textCount = filled.filter(([, value]) => typeof value === "string").length;
      setAi(
        json.mode === "ai"
          ? { busy: false, tone: "ok", message: `AI filled ${textCount} fields. Check each one before saving.` }
          : { busy: false, tone: "warn", message: `Basic reader filled ${textCount} fields (phone, email, address and keywords only). Add an OpenRouter key to read full notes.` },
      );
    } catch (err) {
      setAi({ busy: false, tone: "error", message: err instanceof Error ? err.message : "Could not read that note." });
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!form.clientName.trim() || !form.address.trim() || !form.date || form.services.length === 0) {
      setError("Client name, property address, date and at least one service are required.");
      return;
    }
    setError("");

    const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
    const client =
      state.contacts.find((c) => c.type === "client" && same(c.name, form.clientName)) ??
      hub.addContact({ type: "client", name: form.clientName.trim(), phone: form.clientPhone, email: form.clientEmail, city: form.city, notes: "" });
    const findOrAddAgent = (name: string, company: string, phone: string) =>
      name.trim()
        ? (agents.find((c) => same(c.name, name)) ??
          hub.addContact({ type: "agent", name: name.trim(), company, phone, email: "", city: form.city, notes: "" }))
        : undefined;
    const agent = findOrAddAgent(form.agentName, form.agentCompany, form.agentPhone);
    const listingAgent = findOrAddAgent(form.listingAgentName, form.listingAgentCompany, form.listingAgentPhone);

    const job = hub.addInspection({
      clientId: client.id,
      agentId: agent?.id,
      listingAgentId: listingAgent?.id,
      shareWithAgent: Boolean(agent) && form.shareWithAgent,
      address: form.address.trim(),
      city: form.city.trim(),
      zip: form.zip.trim(),
      propertyType: (PROPERTY_TYPES as readonly string[]).includes(form.propertyType) ? (form.propertyType as Inspection["propertyType"]) : "Single family",
      yearBuilt: Number(form.yearBuilt) || undefined,
      sqft: Number(form.sqft) || undefined,
      foundation: (FOUNDATIONS as readonly string[]).includes(form.foundation) ? (form.foundation as Inspection["foundation"]) : "Unknown",
      occupied: form.occupied,
      utilitiesOn: form.utilitiesOn,
      access: form.access.trim(),
      services: form.services,
      fee,
      date: form.date,
      start: form.start || "09:00",
      durationMin: duration,
      source: lead?.source ?? (agent ? "Agent referral" : "Phone call"),
      notes: form.notes.trim(),
      agreementSigned: false,
      paid: false,
      inspected: false,
      reportSent: false,
      reviewRequested: false,
    });
    if (lead) hub.setLeadStage(lead.id, "booked");
    setSaved({ job, client, agent, listingAgent });
    window.scrollTo({ top: 0 });
  }

  if (saved) {
    const text = handoffText(saved.job, saved.client, saved.agent, saved.listingAgent);
    return (
      <div className="mx-auto max-w-2xl">
        <Card className="p-7 text-center sm:p-10">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-tint-mint text-[#11794d]">
            <CircleCheck className="size-8" />
          </span>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight text-ink">Inspection saved</h1>
          <p className="mt-2 text-muted">
            {saved.client.name} · {formatDay(saved.job.date, { weekday: "long", month: "long", day: "numeric" })} at{" "}
            {formatTime(saved.job.start)}
          </p>
        </Card>
        <Card className="mt-3 p-6 sm:p-7">
          <h2 className="font-semibold text-ink">Next: create it in Spectora</h2>
          <p className="mt-1 text-sm text-muted">
            Copy the order below and paste it into a new inspection in Spectora. Spectora then sends the agreement and
            builds the report template.
          </p>
          <pre className="mt-4 max-h-72 overflow-auto whitespace-pre-wrap rounded-2xl bg-paper p-4 font-mono text-xs leading-relaxed text-ink/80">
            {text}
          </pre>
          <div className="mt-4 flex flex-wrap gap-2">
            <CopyButton text={text} label="Copy order" />
            <a href="https://app.spectora.com" target="_blank" rel="noopener noreferrer" className={btn("soft")}>
              Open Spectora
              <ExternalLink className="size-4" />
            </a>
            <Link href={`/hub/inspections?job=${saved.job.id}`} className={btn("primary", "sm:ml-auto")}>
              View job
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <>
      <Link href="/hub/inspections" className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft className="size-4" />
        Inspections
      </Link>
      <PageHeader
        title="New"
        accent="inspection"
        lead={lead ? `Booking ${lead.name} from the lead inbox.` : "Enter the order once. It feeds the schedule, the client list and the Spectora handoff."}
      />

      <form onSubmit={onSubmit} className="grid items-start gap-3 xl:grid-cols-[1fr_22rem]">
        <div className="space-y-3 xl:order-1">
          {/* AI note reader */}
          <div className="rounded-3xl bg-ink p-5 text-white sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-2 font-semibold">
                <Mic className="size-4" />
                Start from a call note
              </p>
              <button type="button" onClick={() => setNote(SAMPLE_NOTE)} className="text-sm font-medium text-white/60 underline underline-offset-4 hover:text-white">
                Use a sample note
              </button>
            </div>
            <p className="mt-1 text-sm text-white/60">
              Paste a Plaud transcript or summary, an email or a text thread. The form below fills itself in.
            </p>
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={4}
              placeholder="Paste the note here…"
              aria-label="Call note"
              className="mt-4 w-full resize-y rounded-2xl border border-white/10 bg-white/[0.07] p-3.5 text-[15px] leading-relaxed text-white placeholder:text-white/35 focus:border-white/30 focus:outline-none"
            />
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Button variant="brand" onClick={readNote} disabled={ai.busy || note.trim().length < 10}>
                {ai.busy ? <LoaderCircle className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                {ai.busy ? "Reading…" : "Fill the form"}
              </Button>
              {ai.message && (
                <p
                  role="status"
                  className={cn("flex-1 text-sm", ai.tone === "error" ? "text-[#ffb4ab]" : ai.tone === "warn" ? "text-[#ffd9a8]" : "text-[#a8e6c5]")}
                >
                  {ai.message}
                </p>
              )}
            </div>
          </div>

          <Section title="Client">
            <div className="grid gap-3 md:grid-cols-3">
              <Field label="Name">
                <input value={form.clientName} onChange={(e) => set("clientName", e.target.value)} className={input} placeholder="Full name" />
              </Field>
              <Field label="Phone">
                <input value={form.clientPhone} onChange={(e) => set("clientPhone", e.target.value)} type="tel" inputMode="tel" className={input} />
              </Field>
              <Field label="Email">
                <input value={form.clientEmail} onChange={(e) => set("clientEmail", e.target.value)} type="email" className={input} />
              </Field>
            </div>
          </Section>

          <Section title="Agents" aside="Optional">
            <p className="-mt-2 mb-4 text-sm text-muted">
              The buyer&apos;s agent usually referred the job and receives the report. The listing agent represents the
              seller and controls access to the home.
            </p>
            <AgentFields
              label="Buyer's agent"
              agents={agents}
              value={{ name: form.agentName, company: form.agentCompany, phone: form.agentPhone }}
              onChange={(next) => setForm((current) => ({ ...current, agentName: next.name, agentCompany: next.company, agentPhone: next.phone }))}
            />
            <div className="my-4 border-t border-line" />
            <AgentFields
              label="Listing agent"
              agents={agents}
              value={{ name: form.listingAgentName, company: form.listingAgentCompany, phone: form.listingAgentPhone }}
              onChange={(next) =>
                setForm((current) => ({ ...current, listingAgentName: next.name, listingAgentCompany: next.company, listingAgentPhone: next.phone }))
              }
            />
            {form.agentName.trim() && (
              <label className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-paper px-4 py-3 text-sm font-semibold text-ink">
                <span>
                  Share the report with the buyer&apos;s agent
                  <span className="block text-xs font-normal text-muted">Only with the client&apos;s okay.</span>
                </span>
                <Toggle checked={form.shareWithAgent} onChange={() => set("shareWithAgent", !form.shareWithAgent)} label="Share report with agent" />
              </label>
            )}
          </Section>

          <Section title="Property">
            <div className="grid gap-3 sm:grid-cols-[2fr_1.2fr_0.8fr]">
              <Field label="Street address">
                <input value={form.address} onChange={(e) => set("address", e.target.value)} className={input} />
              </Field>
              <Field label="City">
                <input value={form.city} onChange={(e) => set("city", e.target.value)} className={input} />
              </Field>
              <Field label="ZIP">
                <input value={form.zip} onChange={(e) => set("zip", e.target.value)} inputMode="numeric" className={input} />
              </Field>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Field label="Type">
                <select value={form.propertyType} onChange={(e) => set("propertyType", e.target.value)} className={input}>
                  {PROPERTY_TYPES.map((type) => (
                    <option key={type}>{type}</option>
                  ))}
                </select>
              </Field>
              <Field label="Foundation">
                <select value={form.foundation} onChange={(e) => set("foundation", e.target.value)} className={input}>
                  {FOUNDATIONS.map((type) => (
                    <option key={type}>{type}</option>
                  ))}
                </select>
              </Field>
              <Field label="Year built">
                <input value={form.yearBuilt} onChange={(e) => set("yearBuilt", e.target.value)} inputMode="numeric" className={input} />
              </Field>
              <Field label="Sq ft">
                <input value={form.sqft} onChange={(e) => set("sqft", e.target.value)} inputMode="numeric" className={input} />
              </Field>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="flex items-center justify-between gap-3 rounded-2xl bg-paper px-4 py-3 text-sm font-semibold text-ink">
                {form.occupied ? "Occupied" : "Vacant"}
                <Toggle checked={form.occupied} onChange={() => set("occupied", !form.occupied)} label="Occupied" />
              </label>
              <label className="flex items-center justify-between gap-3 rounded-2xl bg-paper px-4 py-3 text-sm font-semibold text-ink">
                Utilities {form.utilitiesOn ? "on" : "off"}
                <Toggle checked={form.utilitiesOn} onChange={() => set("utilitiesOn", !form.utilitiesOn)} label="Utilities on" />
              </label>
            </div>
            <Field label="Access" className="mt-3">
              <input value={form.access} onChange={(e) => set("access", e.target.value)} className={input} placeholder="Lockbox, code, who is meeting Andy" />
            </Field>
          </Section>

          <Section title="Notes for Andy">
            <textarea
              value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
              rows={3}
              placeholder="Closing date, client concerns, pets, builder restrictions"
              className={cn(input, "h-auto py-3")}
            />
          </Section>
        </div>

        {/* Order summary */}
        <div className="space-y-3 xl:sticky xl:top-20 xl:order-2">
          <Section title="Services">
            <ServicePicker value={form.services} onChange={(next) => set("services", next)} />
            <ul className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm">
              {form.services.map((slug) => (
                <li key={slug} className="flex justify-between gap-3 text-ink/80">
                  {serviceLabel(slug)}
                  <span className="tabular-nums">{money(state.fees[slug] ?? 0)}</span>
                </li>
              ))}
              <li className="flex items-center justify-between gap-3 border-t border-line pt-3 font-semibold text-ink">
                Fee
                <span className="flex items-center gap-1">
                  $
                  <input
                    value={feeOverride === "" ? String(listFee) : feeOverride}
                    onChange={(e) => setFeeOverride(e.target.value.replace(/[^\d]/g, ""))}
                    inputMode="numeric"
                    aria-label="Fee"
                    className="h-9 w-24 rounded-xl border border-line px-2 text-right tabular-nums focus:border-navy-600 focus:outline-none"
                  />
                </span>
              </li>
            </ul>
            <p className="mt-2 text-xs text-subtle">Uses the sample fee list. Set real prices in Settings.</p>
          </Section>

          <Section title="Schedule">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Date">
                <input type="date" value={form.date} onChange={(e) => set("date", e.target.value)} className={input} />
              </Field>
              <Field label="Start">
                <input type="time" step={900} value={form.start} onChange={(e) => set("start", e.target.value)} className={input} />
              </Field>
            </div>
            <p className="mt-2 text-xs text-subtle">Blocks about {duration / 60} hours on the calendar.</p>
            {clash && (
              <p className="mt-3 flex items-start gap-2 rounded-2xl bg-tint-peach px-3.5 py-3 text-sm text-[#8a4b12]">
                <TriangleAlert className="mt-0.5 size-4 shrink-0" />
                Another inspection already starts at this time: {clash.address}, {clash.city}.
              </p>
            )}
          </Section>

          {error && (
            <p role="alert" className="rounded-2xl bg-tint-pink px-4 py-3 text-sm font-medium text-brand-600">
              {error}
            </p>
          )}
          <Button type="submit" className="h-12 w-full text-[15px]">
            Save inspection
          </Button>
        </div>
      </form>
    </>
  );
}

function Section({ title, aside, children }: { title: string; aside?: string; children: ReactNode }) {
  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="font-semibold tracking-tight text-ink">{title}</h2>
        {aside && <span className="text-xs text-subtle">{aside}</span>}
      </div>
      {children}
    </Card>
  );
}
