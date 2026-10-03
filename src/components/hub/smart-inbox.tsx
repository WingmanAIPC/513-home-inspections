"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, ClipboardPaste, FileUp, LoaderCircle, Sparkles, Wand2 } from "lucide-react";
import { useRef, useState, type DragEvent } from "react";
import { PENDING_NOTE_KEY, serviceLabels } from "@/lib/hub/derive";
import { contactsFromCsv, withType, type ImportedContact } from "@/lib/hub/exports";
import { hub } from "@/lib/hub/store";
import type { ContactType, LeadSource } from "@/lib/hub/types";
import { cn } from "@/lib/utils";
import { btn, Button, Chip } from "./ui";

type Sorted = {
  kind: "inspection_order" | "lead" | "contact" | "other";
  reason: string;
  lead: { name: string; phone: string; email: string; source: LeadSource; city: string; address: string; services: string[]; message: string };
  contact: { type: ContactType; name: string; company: string; specialty: string; phone: string; email: string; city: string };
};

type Outcome =
  | { step: "sorted"; mode: "ai" | "basic"; result: Sorted }
  | { step: "people"; people: ImportedContact[] }
  | { step: "done"; message: string; href: string; linkLabel: string };

const KIND_LABEL: Record<Sorted["kind"], string> = {
  inspection_order: "A booking call",
  lead: "A new lead",
  contact: "A contact to keep",
  other: "Not sure",
};

/**
 * One place to drop anything: a Plaud note, a lead email, a business card or a
 * contact export. The hub works out what it is and files it.
 */
export function SmartInbox() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [error, setError] = useState("");
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [importAs, setImportAs] = useState<ContactType>("agent");

  const reset = () => {
    setText("");
    setOutcome(null);
    setError("");
  };

  async function readFile(file: File) {
    if (file.size > 1_000_000) {
      setError("That file is too large. Files up to 1 MB of text work here.");
      return;
    }
    setError("");
    setOutcome(null);
    setText(await file.text());
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setOver(false);
    const file = event.dataTransfer.files[0];
    if (file) void readFile(file);
    else {
      const dropped = event.dataTransfer.getData("text/plain");
      if (dropped) setText(dropped);
    }
  }

  async function pasteFromClipboard() {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip.trim()) {
        setText(clip);
        setOutcome(null);
        setError("");
      } else setError("The clipboard is empty.");
    } catch {
      setError("The browser did not allow reading the clipboard. Tap in the box and paste instead.");
    }
  }

  async function sort() {
    setError("");
    // A table of people is recognised on this device; it never needs the AI.
    const people = contactsFromCsv(text);
    if (people && people.length > 0) {
      setOutcome({ step: "people", people });
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/ai/sort", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const json = (await res.json()) as { mode?: "ai" | "basic"; result?: Sorted; error?: string };
      if (!res.ok || !json.result) throw new Error(json.error ?? "Could not sort that.");
      setOutcome({ step: "sorted", mode: json.mode ?? "basic", result: json.result });
      if (json.mode === "ai") hub.logActivity("ai", `Sent pasted text (${text.length.toLocaleString()} characters) to the AI to be sorted`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sort that.");
    } finally {
      setBusy(false);
    }
  }

  function openAsOrder() {
    window.sessionStorage.setItem(PENDING_NOTE_KEY, text);
    router.push("/hub/inspections/new");
  }

  function saveLead(lead: Sorted["lead"]) {
    hub.addLead({ ...lead, name: lead.name || "Unnamed lead", message: lead.message || text.trim().slice(0, 400) });
    setText("");
    setOutcome({ step: "done", message: `${lead.name || "The lead"} is in the Lead inbox.`, href: "/hub/leads", linkLabel: "Open Lead inbox" });
  }

  function saveContact(contact: Sorted["contact"]) {
    hub.addContact({ ...contact, company: contact.company || undefined, specialty: contact.specialty || undefined, notes: "" });
    setText("");
    setOutcome({ step: "done", message: `${contact.name} is saved in Contacts.`, href: `/hub/contacts?tab=${contact.type}`, linkLabel: "Open Contacts" });
  }

  function importPeople(people: ImportedContact[]) {
    const count = hub.addContacts(withType(people, importAs));
    hub.logActivity("import", `Imported ${count} contacts from a file`);
    setText("");
    setOutcome({ step: "done", message: `${count} people added to Contacts.`, href: `/hub/contacts?tab=${importAs}`, linkLabel: "Open Contacts" });
  }

  return (
    <div className="rounded-3xl border border-line bg-white p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-ink">
            <span className="grid size-8 place-items-center rounded-xl bg-tint-pink text-brand">
              <Wand2 className="size-4" />
            </span>
            Smart inbox
          </h2>
          <p className="mt-1.5 max-w-xl text-sm text-muted">
            Paste or drop anything: a Plaud note, an Angi or Google lead, an agent&apos;s details, or a contact list
            exported from other software. The hub works out what it is and puts it in the right place.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={pasteFromClipboard}>
            <ClipboardPaste className="size-4" />
            Paste from clipboard
          </Button>
          <Button variant="outline" onClick={() => fileRef.current?.click()}>
            <FileUp className="size-4" />
            Choose a file
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept=".txt,.csv,.md,text/plain,text/csv"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void readFile(file);
              event.target.value = "";
            }}
          />
        </div>
      </div>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={cn(
          "blueprint-light mt-5 rounded-2xl border-2 border-dashed p-1.5 transition",
          over ? "border-brand bg-tint-pink/40" : "border-line bg-paper/60",
        )}
      >
        <textarea
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setOutcome(null);
          }}
          rows={5}
          placeholder="Paste here, or drop a .txt or .csv file…"
          aria-label="Text to sort"
          className="w-full resize-y rounded-xl bg-white/90 p-4 text-[15px] leading-relaxed text-ink placeholder:text-subtle focus:outline-none focus:ring-4 focus:ring-navy-600/10"
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button variant="brand" onClick={sort} disabled={busy || text.trim().length < 10}>
          {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
          {busy ? "Sorting…" : "Sort it"}
        </Button>
        {text && (
          <button type="button" onClick={reset} className="text-sm font-medium text-muted hover:text-ink">
            Clear
          </button>
        )}
        {error && (
          <p role="alert" className="text-sm font-medium text-brand-600">
            {error}
          </p>
        )}
      </div>

      {outcome?.step === "sorted" && (
        <div className="mt-5 animate-rise rounded-2xl bg-tint-blue p-5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-navy/60">This looks like</p>
            <Chip className="bg-white text-navy">{outcome.mode === "ai" ? "Sorted by AI" : "Basic sorter (AI not connected)"}</Chip>
          </div>
          <p className="mt-1 text-xl font-semibold tracking-tight text-navy">{KIND_LABEL[outcome.result.kind]}</p>
          <p className="mt-1 text-sm text-navy/75">{outcome.result.reason}</p>

          {outcome.result.kind === "lead" && (
            <dl className="mt-4 grid gap-x-6 gap-y-1.5 rounded-xl bg-white p-4 text-sm sm:grid-cols-2">
              {(
                [
                  ["Name", outcome.result.lead.name],
                  ["Phone", outcome.result.lead.phone],
                  ["Email", outcome.result.lead.email],
                  ["Source", outcome.result.lead.source],
                  ["Property", [outcome.result.lead.address, outcome.result.lead.city].filter(Boolean).join(", ")],
                  ["Wants", serviceLabels(outcome.result.lead.services)],
                ] as const
              ).map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="text-muted">{label}</dt>
                  <dd className="text-right font-medium text-ink">{value || "–"}</dd>
                </div>
              ))}
            </dl>
          )}
          {outcome.result.kind === "contact" && (
            <dl className="mt-4 grid gap-x-6 gap-y-1.5 rounded-xl bg-white p-4 text-sm sm:grid-cols-2">
              {(
                [
                  ["Name", outcome.result.contact.name],
                  ["Type", outcome.result.contact.type === "agent" ? "Agent" : outcome.result.contact.type === "trade" ? "Trade partner" : "Client"],
                  ["Company", outcome.result.contact.company],
                  ["Phone", outcome.result.contact.phone],
                  ["Email", outcome.result.contact.email],
                  ["City", outcome.result.contact.city],
                ] as const
              ).map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="text-muted">{label}</dt>
                  <dd className="text-right font-medium text-ink">{value || "–"}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            {outcome.result.kind === "inspection_order" && (
              <Button onClick={openAsOrder}>
                Open in New inspection
                <ArrowRight className="size-4" />
              </Button>
            )}
            {outcome.result.kind === "lead" && <Button onClick={() => saveLead((outcome as Extract<Outcome, { step: "sorted" }>).result.lead)}>Add to Lead inbox</Button>}
            {outcome.result.kind === "contact" && outcome.result.contact.name && (
              <Button onClick={() => saveContact((outcome as Extract<Outcome, { step: "sorted" }>).result.contact)}>Save contact</Button>
            )}
            {outcome.result.kind !== "inspection_order" && (
              <Button variant="outline" onClick={openAsOrder}>
                Treat as a booking instead
              </Button>
            )}
          </div>
          <p className="mt-3 text-xs text-navy/65">Check the details before saving. Nothing is filed until you choose.</p>
        </div>
      )}

      {outcome?.step === "people" && (
        <div className="mt-5 animate-rise rounded-2xl bg-tint-blue p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-navy/60">This looks like</p>
          <p className="mt-1 text-xl font-semibold tracking-tight text-navy">A list of {outcome.people.length} people</p>
          <p className="mt-1 text-sm text-navy/75">Read on this device. Nothing was sent anywhere.</p>
          <ul className="mt-4 divide-y divide-line rounded-xl bg-white px-4 text-sm">
            {outcome.people.slice(0, 4).map((person, index) => (
              <li key={`${person.name}-${index}`} className="flex justify-between gap-4 py-2">
                <span className="font-medium text-ink">{person.name}</span>
                <span className="truncate text-muted">{[person.company, person.phone || person.email].filter(Boolean).join(" · ")}</span>
              </li>
            ))}
            {outcome.people.length > 4 && <li className="py-2 text-muted">and {outcome.people.length - 4} more</li>}
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-navy">Add them as</span>
            {(["agent", "client", "trade"] as const).map((type) => (
              <button
                key={type}
                type="button"
                aria-pressed={importAs === type}
                onClick={() => setImportAs(type)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-sm font-semibold transition",
                  importAs === type ? "border-navy bg-navy text-white" : "border-navy/20 bg-white text-navy",
                )}
              >
                {type === "agent" ? "Agents" : type === "client" ? "Clients" : "Trade partners"}
              </button>
            ))}
            <Button className="sm:ml-auto" onClick={() => importPeople((outcome as Extract<Outcome, { step: "people" }>).people)}>
              Import {outcome.people.length}
            </Button>
          </div>
        </div>
      )}

      {outcome?.step === "done" && (
        <div role="status" className="mt-5 flex animate-rise flex-wrap items-center gap-3 rounded-2xl bg-tint-mint p-5">
          <span className="grid size-9 animate-pop place-items-center rounded-full bg-[#11794d] text-white">
            <Check className="size-4" strokeWidth={3} />
          </span>
          <p className="flex-1 font-semibold text-[#0c4a30]">{outcome.message}</p>
          <Link href={outcome.href} className={btn("outline")}>
            {outcome.linkLabel}
            <ArrowRight className="size-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
