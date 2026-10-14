"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, ClipboardCopy, Download, ExternalLink, FileText, Plus, Trash2, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useHubState } from "@/components/hub/shell";
import { btn, Button, Card, Chip, CopyButton, Field, input, StatusChip } from "@/components/hub/ui";
import { serviceLabel } from "@/lib/hub/derive";
import { downloadFile } from "@/lib/hub/exports";
import { packetFor } from "@/lib/hub/packets";
import { matchInspection, notesFromTranscript, plainTranscript, PROPOSAL_LABEL, proposalTarget, REPORT_AREAS, spectoraExport, spectoraJobs } from "@/lib/hub/spectora";
import { useServerStatus } from "@/lib/hub/status";
import { hub, useContactMap } from "@/lib/hub/store";
import { FINDING_ACTION_LABEL, FINDING_ACTIONS, STATUS_LABEL, statusOf, type Contact, type FindingAction, type Inspection, type Proposal, type ReportFinding, type SpectoraReport } from "@/lib/hub/types";
import { cn, formatDay, formatTime, newId, relativeDay } from "@/lib/utils";

type Step = "pick" | "review" | "copy";

const STEPS: { id: Step; short: string; label: string; help: string }[] = [
  { id: "pick", short: "Pick", label: "Pick the inspection", help: "Choose the house. The client, agents, date and fee already live on that inspection." },
  { id: "review", short: "Review", label: "Review the notes", help: "Check the property, who is involved, and what was seen. Add anything the voice note missed." },
  { id: "copy", short: "Copy", label: "Copy into Spectora", help: "Spectora does not take a report from here. Copy this and paste it into that inspection." },
];

const actionTint: Record<FindingAction, string> = {
  watch: "bg-tint-sand text-ink",
  repair: "bg-tint-peach text-[#8a4b12]",
  safety: "bg-tint-pink text-brand-600",
};

export function SpectoraTool() {
  const state = useHubState();
  const contacts = useContactMap(state);
  const router = useRouter();
  const params = useSearchParams();
  const server = useServerStatus();
  const jobs = spectoraJobs(state);
  const pending = state.proposals;
  const jobId = params.get("job");
  const job = state.inspections.find((item) => item.id === jobId) ?? null;
  const requested = params.get("step");
  const step: Step = requested === "copy" || requested === "review" ? (job ? requested : "pick") : "pick";
  const [notice, setNotice] = useState<{ message: string; href: string } | null>(null);

  useEffect(() => {
    let cancel = false;
    void (async () => {
      const res = await fetch("/api/intake/mailbox");
      if (!res.ok || cancel) return;
      const data = (await res.json()) as { items?: Proposal[] };
      if (!data.items?.length || cancel) return;
      hub.receiveProposals(data.items);
      await fetch("/api/intake/mailbox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: data.items.map((item) => item.id) }),
      });
    })();
    return () => {
      cancel = true;
    };
  }, []);

  function go(next: Step, nextJob = job?.id) {
    const search = new URLSearchParams({ tab: "spectora" });
    if (nextJob) search.set("job", nextJob);
    if (next !== "pick") search.set("step", next);
    router.replace(`/hub/documents?${search.toString()}`, { scroll: false });
  }

  return (
    <div data-tour="docs-spectora" className="mt-3 space-y-4">
      {notice && (
        <p role="status" className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl bg-tint-mint px-4 py-3 text-sm font-semibold text-[#11603f] print:hidden">
          <Check className="size-4" />
          {notice.message}
          <Link href={notice.href} className="underline underline-offset-2">
            Open it
          </Link>
        </p>
      )}

      {step !== "pick" && pending.length > 0 && (
        <p className="text-sm text-muted print:hidden">
          <button type="button" onClick={() => go("pick")} className="font-semibold text-navy underline underline-offset-2">
            {pending.length} still waiting for a yes
          </button>
        </p>
      )}

      <div className={cn("flex flex-col gap-4", step === "pick" && pending.length > 0 && "xl:grid xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start")}>
      <div className="order-2 min-w-0 space-y-4 xl:order-1">
      <ol className="grid grid-cols-3 gap-2 print:hidden">
        {STEPS.map((item, index) => {
          const current = step === item.id;
          const locked = item.id !== "pick" && !job;
          return (
            <li key={item.id}>
              <button
                type="button"
                disabled={locked}
                aria-current={current ? "step" : undefined}
                onClick={() => go(item.id)}
                className={cn(
                  "flex h-full w-full items-center gap-2 rounded-2xl border px-2.5 py-2.5 text-left text-sm font-semibold transition disabled:opacity-40 sm:px-3",
                  current ? "border-navy bg-navy text-white" : "border-line bg-white text-ink hover:border-ink/20",
                )}
              >
                <span className={cn("grid size-6 shrink-0 place-items-center rounded-full text-xs", current ? "bg-white text-navy" : "bg-tint-sand text-ink")}>
                  {index + 1}
                </span>
                <span className="min-w-0 leading-tight">
                  <span className="sm:hidden">{item.short}</span>
                  <span className="hidden sm:inline">{item.label}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="text-sm text-muted print:hidden">{STEPS.find((item) => item.id === step)?.help}</p>

      {step === "pick" && (
        <ul className="space-y-2">
          {jobs.map((item) => {
            const client = contacts.get(item.clientId);
            const notes = state.reports.find((report) => report.inspectionId === item.id);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => go("review", item.id)}
                  className="flex w-full flex-col gap-3 rounded-3xl border border-line bg-white p-5 text-left transition hover:border-ink/20 hover:shadow-soft sm:flex-row sm:items-center"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-ink">{client?.name ?? "Client"}</span>
                    <span className="block truncate text-sm text-muted">
                      {item.address}, {item.city} · {relativeDay(item.date)} · {formatTime(item.start)}
                    </span>
                  </span>
                  <span className="flex flex-wrap items-center gap-2">
                    {notes && notes.findings.length > 0 && <Chip className="bg-tint-mint text-[#11603f]">{notes.findings.length} notes ready</Chip>}
                    <StatusChip status={statusOf(item)} label={STATUS_LABEL[statusOf(item)]} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {step === "pick" && (
        <p className="text-sm text-muted">
          Need a different house?{" "}
          <Link href="/hub/inspections" className="font-semibold text-navy underline underline-offset-2">
            Open Inspections
          </Link>
          . New callers belong in{" "}
          <Link href="/hub/leads" className="font-semibold text-navy underline underline-offset-2">
            Leads
          </Link>
          .
        </p>
      )}

      {job && step === "review" && (
        <Review
          key={job.id}
          job={job}
          report={state.reports.find((item) => item.inspectionId === job.id)}
          plaudOn={Boolean(server?.plaudIntake)}
          packetHref={packetFor(state, job.id) ? `/hub/documents/${job.id}` : `/hub/documents/new?job=${job.id}`}
          onContinue={() => go("copy")}
        />
      )}

      {job && step === "copy" && (
        <Export
          job={job}
          report={state.reports.find((item) => item.inspectionId === job.id)}
          client={contacts.get(job.clientId)}
          agent={job.agentId ? contacts.get(job.agentId) : undefined}
          listingAgent={job.listingAgentId ? contacts.get(job.listingAgentId) : undefined}
        />
      )}
      </div>
      {step === "pick" && pending.length > 0 && (
        <div className="order-1 xl:sticky xl:top-20 xl:order-2">
          <ReviewQueue items={pending} recent={jobs} all={state.inspections} onDone={setNotice} />
        </div>
      )}
      </div>
    </div>
  );
}

function ReviewQueue({
  items,
  recent,
  all,
  onDone,
}: {
  items: Proposal[];
  recent: Inspection[];
  all: Inspection[];
  onDone: (notice: { message: string; href: string }) => void;
}) {
  const [choice, setChoice] = useState<Record<string, string>>({});

  return (
    <Card className="p-5 sm:p-6 print:hidden">
      <h2 className="text-lg font-semibold tracking-tight text-ink">Waiting for a yes</h2>
      <p className="mt-1 text-sm text-muted">Voice notes and assistant updates sit here until you add them. Nothing else changes until then.</p>
      <ul className="mt-4 space-y-3">
        {items.map((item) => {
          const needsJob = item.kind === "report" || item.kind === "schedule";
          const guessed = matchInspection(all, proposalTarget(item));
          const extra = guessed ? all.find((job) => job.id === guessed && !recent.some((entry) => entry.id === job.id)) : undefined;
          const options = extra ? [extra, ...recent] : recent;
          const selected = choice[item.id] ?? guessed ?? "";
          const verb = item.kind === "lead" ? "Add to Leads" : item.kind === "contact" ? "Add to Contacts" : item.kind === "schedule" ? "Update the schedule" : "Add these notes";
          return (
            <li key={item.id} className="rounded-2xl border border-line p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Chip className={item.source === "plaud" ? "bg-tint-blue text-navy" : "bg-tint-sand text-ink"}>{PROPOSAL_LABEL[item.kind]}</Chip>
                <span className="text-xs text-subtle">{item.source === "plaud" ? "From Plaud" : "From the assistant"}</span>
              </div>
              <p className="mt-2 font-semibold text-ink">{item.summary}</p>
              <ProposalDetail item={item} jobs={all} />
              {needsJob && (
                <label className="mt-3 grid gap-1.5">
                  <span className="text-[13px] font-semibold text-ink">Which inspection?</span>
                  <select
                    value={selected}
                    onChange={(event) => setChoice((current) => ({ ...current, [item.id]: event.target.value }))}
                    className={cn(input, "truncate pr-8")}
                  >
                    <option value="">Choose one</option>
                    {options.map((job) => (
                      <option key={job.id} value={job.id}>
                        {job.address}, {job.city} · {formatDay(job.date, { month: "short", day: "numeric" })}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  disabled={needsJob && !selected}
                  onClick={() => {
                    const result = hub.approveProposal(item.id, needsJob ? selected : undefined);
                    if (result) onDone(result);
                  }}
                >
                  <Check className="size-4" />
                  {verb}
                </Button>
                <Button variant="outline" onClick={() => hub.dismissProposal(item.id)}>
                  Not now
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function ProposalDetail({ item, jobs }: { item: Proposal; jobs: Inspection[] }) {
  if (item.kind === "lead") {
    return (
      <p className="mt-1 text-sm text-muted">
        {item.lead.name} · {item.lead.phone}
        {item.lead.city ? ` · ${item.lead.city}` : ""} · {item.lead.services.map(serviceLabel).join(", ") || "Service not set"}
      </p>
    );
  }
  if (item.kind === "contact") {
    const role = item.contact.type === "agent" ? "Agent" : item.contact.type === "trade" ? "Trade partner" : "Client";
    return (
      <p className="mt-1 text-sm text-muted">
        {item.contact.name} · {role}
        {item.contact.company ? ` · ${item.contact.company}` : ""} · {item.contact.phone || "No phone yet"}
      </p>
    );
  }
  if (item.kind === "schedule") {
    const job = jobs.find((entry) => entry.id === item.schedule.inspectionId);
    const bits = [
      job ? `${job.address}` : item.schedule.address,
      item.schedule.date ? formatDay(item.schedule.date, { weekday: "short", month: "short", day: "numeric" }) : "",
      item.schedule.start ? formatTime(item.schedule.start) : "",
      item.schedule.access ?? "",
    ].filter(Boolean);
    return <p className="mt-1 text-sm text-muted">{bits.join(" · ")}</p>;
  }
  const findings = item.report.findings ?? [];
  return (
    <div className="mt-1 text-sm text-muted">
      {findings.length > 0 && <p>{findings.map((finding) => `${finding.area}: ${finding.title}`).join(" · ")}</p>}
      {item.report.transcript && (
        <details className="mt-2">
          <summary className="cursor-pointer font-semibold text-navy">Read the voice note</summary>
          <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded-2xl bg-paper p-3 font-sans text-sm text-ink">{item.report.transcript}</pre>
        </details>
      )}
    </div>
  );
}

function Review({
  job,
  report,
  plaudOn,
  packetHref,
  onContinue,
}: {
  job: Inspection;
  report?: SpectoraReport;
  plaudOn: boolean;
  packetHref: string;
  onContinue: () => void;
}) {
  const contacts = useContactMap(useHubState());
  const saved = report ?? { inspectionId: job.id, areas: [], findings: [], transcript: "", updatedAt: "" };
  const [draft, setDraft] = useState<string | null>(null);
  const transcript = draft ?? saved.transcript;
  const [pulled, setPulled] = useState<number | null>(null);
  const [fileNote, setFileNote] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const client = contacts.get(job.clientId);
  const agent = job.agentId ? contacts.get(job.agentId) : undefined;
  const listing = job.listingAgentId ? contacts.get(job.listingAgentId) : undefined;

  function commit(next: Partial<SpectoraReport> & { transcript?: string }) {
    hub.saveReport({ ...saved, ...next, inspectionId: job.id, transcript: next.transcript ?? transcript });
  }

  function pullNotes() {
    const text = plainTranscript(transcript);
    const incoming = notesFromTranscript(text);
    const findings = [...saved.findings];
    let added = 0;
    for (const finding of incoming) {
      if (findings.some((item) => item.title.toLowerCase() === finding.title.toLowerCase())) continue;
      findings.push({ ...finding, id: newId("fn") });
      added += 1;
    }
    const areas = [...new Set([...saved.areas, ...findings.map((finding) => finding.area).filter((area) => area !== "General")])];
    setPulled(added);
    setDraft(null);
    commit({ transcript: text, findings, areas });
  }

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <Card className="p-5 lg:sticky lg:top-20">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">On the inspection</p>
        <h2 className="mt-1 text-lg font-semibold tracking-tight text-ink">{job.address}</h2>
        <p className="text-sm text-muted">
          {job.city}, OH {job.zip} · {relativeDay(job.date)} · {formatTime(job.start)}
        </p>
        <dl className="mt-4 space-y-2 text-sm">
          <Fact label="House" value={[job.propertyType, job.yearBuilt ? `built ${job.yearBuilt}` : "", job.sqft ? `${job.sqft.toLocaleString("en-US")} sq ft` : "", job.foundation].filter(Boolean).join(" · ")} />
          <Fact label="Client" value={client ? `${client.name} · ${client.phone}` : "No client yet"} />
          <Fact label="Buyer's agent" value={agent ? `${agent.name}${agent.company ? `, ${agent.company}` : ""}` : "None"} />
          <Fact label="Listing agent" value={listing ? listing.name : "None"} />
          <Fact label="Services" value={job.services.map(serviceLabel).join(", ")} />
        </dl>
        {job.notes && <p className="mt-3 rounded-2xl bg-tint-peach px-3 py-2 text-sm text-ink">{job.notes}</p>}
        <div className="mt-4 flex flex-col gap-2">
          <Link href={`/hub/inspections?job=${job.id}`} className={btn("outline")}>
            Open the inspection
          </Link>
          <Link href={packetHref} className={btn("outline")}>
            Agreement
          </Link>
          <Link href="/hub/contacts" className={btn("outline")}>
            Contacts
          </Link>
          <Link href="/hub/schedule" className={btn("outline")}>
            Schedule
          </Link>
        </div>
      </Card>

      <div className="space-y-4">
        <Card className="p-5 sm:p-6">
          <h2 className="font-semibold text-ink">Areas walked</h2>
          <p className="mt-1 text-sm text-muted">Tap every part of the house Andy looked at.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {REPORT_AREAS.map((area) => {
              const on = saved.areas.includes(area);
              return (
                <button
                  key={area}
                  type="button"
                  aria-pressed={on}
                  onClick={() => commit({ areas: on ? saved.areas.filter((item) => item !== area) : [...saved.areas, area] })}
                  className={cn("rounded-full px-3 py-1.5 text-sm font-semibold transition", on ? "bg-navy text-white" : "bg-tint-sand text-ink hover:bg-line")}
                >
                  {area}
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <h2 className="font-semibold text-ink">What Andy saw</h2>
          <p className="mt-1 text-sm text-muted">Each note is one item in the Spectora report. Name the photo so it can be matched later.</p>
          {saved.findings.length === 0 ? (
            <p className="mt-4 rounded-2xl bg-paper px-4 py-3 text-sm text-muted">No notes yet. Add one below, or paste the voice note and pull the notes out.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {saved.findings.map((finding) => (
                <FindingRow key={finding.id} finding={finding} onChange={(patch) => commit({ findings: saved.findings.map((item) => (item.id === finding.id ? { ...item, ...patch } : item)) })} onRemove={() => commit({ findings: saved.findings.filter((item) => item.id !== finding.id) })} />
              ))}
            </ul>
          )}
          <AddFinding
            onAdd={(finding) =>
              commit({
                findings: [...saved.findings, finding],
                areas: saved.areas.includes(finding.area) || finding.area === "General" ? saved.areas : [...saved.areas, finding.area],
              })
            }
          />
        </Card>

        <Card className="p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-semibold text-ink">
            <FileText className="size-4 text-brand" />
            Voice note
          </h2>
          <p className="mt-1 text-sm text-muted">
            {plaudOn
              ? "Paste a Plaud transcript, upload the text file, or let Plaud send it. Sent notes wait above until you say yes."
              : "Paste a Plaud transcript or upload the text file it exported."}
          </p>
          <textarea
            value={transcript}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={() => {
              const plain = plainTranscript(transcript);
              setDraft(null);
              commit({ transcript: plain });
            }}
            rows={6}
            placeholder="Paste the transcript here"
            className={cn(input, "mt-3 h-auto py-3")}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="outline" disabled={transcript.trim().length < 20} onClick={pullNotes}>
              Pull notes from this text
            </Button>
            <Button variant="outline" onClick={() => fileRef.current?.click()}>
              <Upload className="size-4" />
              Upload a text file
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept=".txt,.vtt,.md,.json,text/plain"
              className="sr-only"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (!file) return;
                if (file.size > 1_500_000) {
                  setFileNote("That file is too big. Paste the text instead.");
                  return;
                }
                let text = await file.text();
                if (file.name.endsWith(".json")) {
                  try {
                    const data = JSON.parse(text) as { transcript?: string; text?: string };
                    text = data.transcript || data.text || text;
                  } catch {
                    // Keep the raw file when it is not JSON.
                  }
                }
                const plain = plainTranscript(text);
                setDraft(null);
                setFileNote(`${file.name} added.`);
                commit({ transcript: plain });
              }}
            />
          </div>
          {pulled !== null && (
            <p role="status" className="mt-3 text-sm text-ink">
              {pulled === 0 ? "No new notes in that text. Add one by hand if something was missed." : `Added ${pulled} ${pulled === 1 ? "note" : "notes"}. Read them before you copy anything into Spectora.`}
            </p>
          )}
          {fileNote && <p className="mt-2 text-sm text-muted">{fileNote}</p>}
        </Card>

        <div className="flex justify-end">
          <Button onClick={onContinue}>
            Continue to copy
            <ClipboardCopy className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-subtle">{label}</dt>
      <dd className="text-ink">{value}</dd>
    </div>
  );
}

function FindingRow({ finding, onChange, onRemove }: { finding: ReportFinding; onChange: (patch: Partial<ReportFinding>) => void; onRemove: () => void }) {
  return (
    <li className="rounded-2xl border border-line p-3 sm:p-4">
      <div className="flex gap-3">
        {finding.photoSrc && (
          <figure className="w-24 shrink-0 sm:w-28">
            <Image src={finding.photoSrc} alt={finding.title} width={224} height={168} className="aspect-[4/3] w-full rounded-xl object-cover" />
            <figcaption className="mt-1 text-[11px] text-muted">Sample photo</figcaption>
          </figure>
        )}
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">{finding.area}</span>
            <button type="button" onClick={onRemove} className="text-xs font-semibold text-muted hover:text-ink">
              <Trash2 className="mr-1 inline size-3.5" />
              Remove
            </button>
          </div>
          <input defaultValue={finding.title} aria-label="What you saw" onBlur={(event) => onChange({ title: event.target.value })} className={cn(input, "font-semibold")} />
          <textarea defaultValue={finding.note} aria-label="Note" rows={2} onBlur={(event) => onChange({ note: event.target.value })} className={cn(input, "h-auto py-2.5 text-sm")} />
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input defaultValue={finding.photo} aria-label="Photo name" placeholder="Photo name or number" onBlur={(event) => onChange({ photo: event.target.value })} className={cn(input, "sm:max-w-xs")} />
            <div className="flex flex-wrap gap-1.5">
              {FINDING_ACTIONS.map((action) => (
                <button
                  key={action}
                  type="button"
                  aria-pressed={finding.action === action}
                  onClick={() => onChange({ action })}
                  className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", finding.action === action ? actionTint[action] : "bg-paper text-muted")}
                >
                  {FINDING_ACTION_LABEL[action]}
                </button>
              ))}
            </div>
          </div>
          {finding.at && <p className="font-mono text-xs text-muted">Voice note at {finding.at}</p>}
        </div>
      </div>
    </li>
  );
}

function AddFinding({ onAdd }: { onAdd: (finding: ReportFinding) => void }) {
  const [open, setOpen] = useState(false);
  const [area, setArea] = useState<string>(REPORT_AREAS[0]);
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [photo, setPhoto] = useState("");
  const [action, setAction] = useState<FindingAction>("repair");

  if (!open) {
    return (
      <Button variant="outline" className="mt-4" onClick={() => setOpen(true)}>
        <Plus className="size-4" />
        Add a note
      </Button>
    );
  }

  return (
    <form
      className="mt-4 grid gap-3 rounded-2xl bg-paper p-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (title.trim().length < 2 || note.trim().length < 2) return;
        onAdd({ id: newId("fn"), area, title: title.trim(), note: note.trim(), photo: photo.trim(), action });
        setTitle("");
        setNote("");
        setPhoto("");
        setAction("repair");
        setOpen(false);
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Area">
          <select value={area} onChange={(event) => setArea(event.target.value)} className={input}>
            {REPORT_AREAS.map((item) => (
              <option key={item}>{item}</option>
            ))}
            <option>General</option>
          </select>
        </Field>
        <Field label="Photo name" hint="Optional. Match it to the picture in Spectora.">
          <input value={photo} onChange={(event) => setPhoto(event.target.value)} className={input} />
        </Field>
      </div>
      <Field label="What you saw">
        <input value={title} onChange={(event) => setTitle(event.target.value)} className={input} />
      </Field>
      <Field label="Note">
        <textarea value={note} onChange={(event) => setNote(event.target.value)} rows={2} className={cn(input, "h-auto py-2.5")} />
      </Field>
      <div className="flex flex-wrap gap-1.5">
        {FINDING_ACTIONS.map((item) => (
          <button key={item} type="button" aria-pressed={action === item} onClick={() => setAction(item)} className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", action === item ? actionTint[item] : "bg-white text-muted")}>
            {FINDING_ACTION_LABEL[item]}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={title.trim().length < 2 || note.trim().length < 2}>
          Add note
        </Button>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function Export({
  job,
  report,
  client,
  agent,
  listingAgent,
}: {
  job: Inspection;
  report?: SpectoraReport;
  client?: Contact;
  agent?: Contact;
  listingAgent?: Contact;
}) {
  const notes = report ?? { inspectionId: job.id, areas: [], findings: [], transcript: "", updatedAt: "" };
  const text = spectoraExport(job, { client, agent, listingAgent }, notes);
  const fileName = `${job.address.split(",")[0]!.replace(/[^\w]+/g, "-").replace(/^-|-$/g, "")}-spectora-notes.txt`;

  return (
    <Card className="p-5 sm:p-6 print:border-0 print:shadow-none">
      <div className="print:hidden">
        <h2 className="text-lg font-semibold tracking-tight text-ink">Ready to paste into Spectora</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Open the same inspection in Spectora and paste this in. Photos stay as names, so you can attach the matching pictures there. This hub cannot sign in to Spectora or change a report for you.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <CopyButton text={text} label="Copy for Spectora" onCopied={() => hub.logActivity("copy", `Spectora notes for ${job.address}`)} />
          <Button
            variant="outline"
            onClick={() => {
              downloadFile(fileName, "text/plain;charset=utf-8", text);
              hub.logActivity("export", `Spectora notes for ${job.address}`);
            }}
          >
            <Download className="size-4" />
            Download
          </Button>
          <Button variant="outline" onClick={() => window.print()}>
            Print
          </Button>
          <a href="https://app.spectora.com" target="_blank" rel="noopener noreferrer" className={btn("soft")}>
            Open Spectora
            <ExternalLink className="size-4" />
          </a>
        </div>
      </div>

      <article className="mt-5 border-t border-line pt-5 print:mt-0 print:border-0 print:pt-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">513 Home Inspections</p>
        <h3 className="mt-1 text-xl font-semibold tracking-tight text-ink">
          {job.address}, {job.city}
        </h3>
        <p className="text-sm text-muted">
          {formatDay(job.date, { weekday: "long", month: "long", day: "numeric" })} · {formatTime(job.start)} · {client?.name ?? "Client"}
        </p>
        {notes.areas.length > 0 && <p className="mt-3 text-sm text-ink">Walked: {notes.areas.join(", ")}</p>}
        {notes.findings.length === 0 ? (
          <p className="mt-4 text-sm text-muted">No notes yet. Go back and add what Andy saw.</p>
        ) : (
          <ol className="mt-4 space-y-4">
            {notes.findings.map((finding, index) => (
              <li key={finding.id} className="flex gap-3">
                {finding.photoSrc && (
                  <Image src={finding.photoSrc} alt="" width={160} height={120} className="hidden aspect-[4/3] w-24 shrink-0 rounded-xl object-cover sm:block" />
                )}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    {index + 1}. {finding.area} · {FINDING_ACTION_LABEL[finding.action]}
                  </p>
                  <p className="font-semibold text-ink">{finding.title}</p>
                  <p className="text-sm text-ink">{finding.note}</p>
                  {finding.photo && <p className="mt-1 text-xs text-muted">Photo: {finding.photo}</p>}
                </div>
              </li>
            ))}
          </ol>
        )}
      </article>

      <details className="mt-5 print:hidden">
        <summary className="cursor-pointer text-sm font-semibold text-navy">Show the text you will paste</summary>
        <pre className="mt-3 max-h-80 overflow-auto whitespace-pre-wrap rounded-2xl bg-paper p-4 font-mono text-xs leading-relaxed text-ink/80">{text}</pre>
      </details>
    </Card>
  );
}
