"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Check, ExternalLink, FileSignature, Mail, Phone, Plus, Search } from "lucide-react";
import { Suspense, useMemo, useState } from "react";
import { DocStatusChip } from "@/components/docs/status";
import { DraftPanel } from "@/components/hub/ai-draft";
import { useHubState } from "@/components/hub/shell";
import { Avatar, btn, Button, Card, CopyButton, DetailRow, Drawer, Empty, Field, input, PageHeader, Segmented, StatusChip, Toggle } from "@/components/hub/ui";
import { byDateTime, handoffText, serviceLabel, serviceLabels } from "@/lib/hub/derive";
import { DOC_STATUS_LABEL } from "@/lib/hub/documents";
import { PACKET_LABEL, packetFor, type Packet } from "@/lib/hub/packets";
import { hub, useContactMap } from "@/lib/hub/store";
import { STATUS_LABEL, statusOf, type Contact, type Inspection } from "@/lib/hub/types";
import { cn, formatDay, formatTime, money, relativeDay, todayISO } from "@/lib/utils";

type View = "upcoming" | "due" | "review" | "done" | "all";
const PAGE = 20;

export default function InspectionsPage() {
  return (
    <Suspense>
      <Inspections />
    </Suspense>
  );
}

function Inspections() {
  const state = useHubState();
  const contacts = useContactMap(state);
  const router = useRouter();
  const params = useSearchParams();
  const today = todayISO();

  const [view, setView] = useState<View>(params.get("filter") === "review" ? "review" : "upcoming");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const openId = params.get("job");
  const active = state.inspections.find((job) => job.id === openId) ?? null;

  const buckets = useMemo(() => {
    const all = state.inspections;
    return {
      upcoming: all.filter((job) => !job.inspected && job.date >= today).sort(byDateTime),
      due: all.filter((job) => job.inspected && !job.reportSent).sort(byDateTime),
      review: all.filter((job) => job.reportSent && !job.reviewRequested).sort((a, b) => byDateTime(b, a)),
      done: all.filter((job) => job.reportSent).sort((a, b) => byDateTime(b, a)),
      all: [...all].sort((a, b) => byDateTime(b, a)),
    } satisfies Record<View, Inspection[]>;
  }, [state.inspections, today]);

  const q = query.trim().toLowerCase();
  const rows = buckets[view].filter((job) => {
    if (!q) return true;
    const client = contacts.get(job.clientId);
    return [client?.name, job.address, job.city, job.zip].some((value) => value?.toLowerCase().includes(q));
  });

  const open = (id: string | null) => router.replace(id ? `/hub/inspections?job=${id}` : "/hub/inspections", { scroll: false });

  return (
    <>
      <PageHeader title="Every" accent="inspection" lead="Every job from booking to delivered report.">
        <Link href="/hub/inspections/new" data-tour="new-inspection" className={btn("primary", "sm:hidden")}>
          <Plus className="size-4" />
          New inspection
        </Link>
      </PageHeader>

      <Card className="p-3 sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <Segmented
            data-tour="jobs-views"
            value={view}
            onChange={(next) => {
              setView(next);
              setLimit(PAGE);
            }}
            options={[
              { value: "upcoming", label: "Upcoming", count: buckets.upcoming.length },
              { value: "due", label: "Report due", count: buckets.due.length },
              { value: "review", label: "Ask for review", count: buckets.review.length },
              { value: "done", label: "Completed" },
              { value: "all", label: "All" },
            ]}
          />
          <label data-tour="jobs-search" className="relative block lg:w-72">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-subtle" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search client or address"
              aria-label="Search inspections"
              className={cn(input, "rounded-full pl-11")}
            />
          </label>
        </div>

        {rows.length === 0 ? (
          <div className="mt-3">
            <Empty title="Nothing in this view" body={q ? "Try a different search." : "You are all caught up here."} />
          </div>
        ) : (
          <>
            {/* Table (tablet and up) */}
            <table className="mt-2 hidden w-full text-left text-sm md:table">
              <thead>
                <tr className="text-xs font-semibold text-subtle [&>th]:px-3 [&>th]:py-3 [&>th]:font-semibold">
                  <th>Client and property</th>
                  <th>When</th>
                  <th>Services</th>
                  <th>Status</th>
                  <th className="text-right">Fee</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line border-t border-line">
                {rows.slice(0, limit).map((job, index) => {
                  const status = statusOf(job);
                  const client = contacts.get(job.clientId);
                  return (
                    <tr
                      key={job.id}
                      data-tour={index === 0 ? "jobs-row" : undefined}
                      onClick={() => open(job.id)}
                      className="cursor-pointer transition hover:bg-paper/70 [&>td]:px-3 [&>td]:py-3.5"
                    >
                      <td>
                        <button type="button" className="text-left font-semibold text-ink">
                          {client?.name}
                        </button>
                        <p className="text-muted">
                          {job.address}, {job.city}
                        </p>
                      </td>
                      <td className="whitespace-nowrap">
                        <p className="font-medium text-ink">{relativeDay(job.date)}</p>
                        <p className="text-muted">{formatTime(job.start)}</p>
                      </td>
                      <td className="max-w-56 text-ink/80">{serviceLabels(job.services)}</td>
                      <td>
                        <StatusChip status={status} label={STATUS_LABEL[status]} />
                      </td>
                      <td className="text-right font-semibold tabular-nums text-ink">
                        {money(job.fee)}
                        {!job.paid && <p className="text-xs font-medium text-brand-600">Unpaid</p>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Cards (phone) */}
            <ul className="mt-3 space-y-2 md:hidden">
              {rows.slice(0, limit).map((job, index) => {
                const status = statusOf(job);
                return (
                  <li key={job.id} data-tour={index === 0 ? "jobs-row" : undefined}>
                    <button
                      type="button"
                      onClick={() => open(job.id)}
                      className="block w-full rounded-2xl border border-line p-4 text-left active:bg-paper"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="font-semibold text-ink">{contacts.get(job.clientId)?.name}</p>
                        <StatusChip status={status} label={STATUS_LABEL[status]} />
                      </div>
                      <p className="mt-0.5 text-sm text-muted">
                        {job.address}, {job.city}
                      </p>
                      <div className="mt-3 flex items-center justify-between gap-3 text-sm">
                        <span className="font-medium text-ink">
                          {relativeDay(job.date)} · {formatTime(job.start)}
                        </span>
                        <span className="font-semibold tabular-nums text-ink">{money(job.fee)}</span>
                      </div>
                      <p className="mt-1 text-sm text-ink/70">{serviceLabels(job.services)}</p>
                    </button>
                  </li>
                );
              })}
            </ul>

            {rows.length > limit && (
              <div className="mt-3 flex justify-center">
                <Button variant="soft" onClick={() => setLimit((n) => n + PAGE)}>
                  Show more ({rows.length - limit} left)
                </Button>
              </div>
            )}
          </>
        )}
      </Card>

      <JobDrawer
        job={active}
        client={active ? contacts.get(active.clientId) : undefined}
        agent={active?.agentId ? contacts.get(active.agentId) : undefined}
        listingAgent={active?.listingAgentId ? contacts.get(active.listingAgentId) : undefined}
        packet={active ? packetFor(state, active.id) : null}
        onClose={() => open(null)}
      />
    </>
  );
}

const STEPS: { key: "agreementSigned" | "paid" | "inspected" | "reportSent" | "reviewRequested"; label: string; hint: string }[] = [
  { key: "agreementSigned", label: "Agreement signed", hint: "Ticks itself when the client signs in the hub" },
  { key: "paid", label: "Paid", hint: "Fee collected" },
  { key: "inspected", label: "Inspection done", hint: "On-site work complete" },
  { key: "reportSent", label: "Report delivered", hint: "Sent to client and agent" },
  { key: "reviewRequested", label: "Review requested", hint: "Asked for a Google review" },
];

function JobDrawer({
  job,
  client,
  agent,
  listingAgent,
  packet,
  onClose,
}: {
  job: Inspection | null;
  packet: Packet | null;
  client?: Contact;
  agent?: Contact;
  listingAgent?: Contact;
  onClose: () => void;
}) {
  if (!job) return <Drawer open={false} onClose={onClose} title="Inspection">{null}</Drawer>;
  const status = statusOf(job);
  const docs = packet?.live ?? [];
  const packetStatus = packet?.status ?? "draft";
  const done = STEPS.filter((step) => job[step.key]).length;

  return (
    <Drawer
      open
      onClose={onClose}
      title={client?.name ?? "Inspection"}
      subtitle={
        <span className="flex flex-wrap items-center gap-2">
          <StatusChip status={status} label={STATUS_LABEL[status]} />
          {formatDay(job.date, { weekday: "short", month: "short", day: "numeric" })} · {formatTime(job.start)}
        </span>
      }
    >
      <Card className="p-5">
        <p className="text-lg font-semibold leading-snug tracking-tight text-ink">{job.address}</p>
        <p className="text-muted">
          {job.city}, OH {job.zip}
        </p>
        <p className="mt-3 flex flex-wrap gap-1.5">
          {job.services.map((slug) => (
            <span key={slug} className="rounded-full bg-tint-blue px-2.5 py-1 text-xs font-semibold text-navy">
              {serviceLabel(slug)}
            </span>
          ))}
        </p>
        <dl className="mt-3 divide-y divide-line border-t border-line">
          <DetailRow label="Fee">{money(job.fee)}</DetailRow>
          <DetailRow label="Property">
            {[job.propertyType, job.yearBuilt && `built ${job.yearBuilt}`, job.sqft && `${job.sqft.toLocaleString()} sq ft`]
              .filter(Boolean)
              .join(" · ")}
          </DetailRow>
          <DetailRow label="Foundation">{job.foundation}</DetailRow>
          <DetailRow label="Occupancy">
            {job.occupied ? "Occupied" : "Vacant"} · utilities {job.utilitiesOn ? "on" : "off"}
          </DetailRow>
          {job.access && <DetailRow label="Access">{job.access}</DetailRow>}
          <DetailRow label="Source">{job.source}</DetailRow>
        </dl>
      </Card>

      <Card className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-ink">Job checklist</p>
          <span className="text-xs font-semibold tabular-nums text-muted">
            {done}/{STEPS.length}
          </span>
        </div>
        <ul className="mt-3 space-y-1">
          {STEPS.map((step) => {
            const checked = job[step.key];
            return (
              <li key={step.key}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => hub.updateInspection(job.id, { [step.key]: !checked })}
                  className="flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-left transition hover:bg-paper"
                >
                  <span
                    className={cn(
                      "grid size-6 shrink-0 place-items-center rounded-full border-2 transition",
                      checked ? "border-ink bg-ink text-white" : "border-line bg-white text-transparent",
                    )}
                  >
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                  <span>
                    <span className={cn("block text-sm font-semibold", checked ? "text-muted line-through decoration-ink/30" : "text-ink")}>
                      {step.label}
                    </span>
                    <span className="block text-xs text-subtle">{step.hint}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card className="p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-ink">Agreements</p>
          {docs.length > 0 && <DocStatusChip status={packetStatus} label={PACKET_LABEL[packetStatus]} />}
        </div>
        {docs.length === 0 ? (
          <>
            <p className="mt-1 text-sm text-muted">Nothing created yet. The hub fills the agreement in from this inspection.</p>
            <Link href={`/hub/documents/new?job=${job.id}`} className={btn("primary", "mt-3")}>
              <FileSignature className="size-4" />
              Create the agreement
            </Link>
          </>
        ) : (
          <>
            <ul className="mt-3 space-y-1.5">
              {docs.map((doc) => (
                <li key={doc.id} className="flex items-center justify-between gap-3 text-sm">
                  <span className="truncate text-ink/85">{doc.title}</span>
                  <span className="shrink-0 text-xs font-semibold text-muted">{DOC_STATUS_LABEL[doc.status]}</span>
                </li>
              ))}
            </ul>
            <Link href={`/hub/documents/${job.id}`} className={btn("soft", "mt-3")}>
              {packetStatus === "signed" ? "View the signed copy" : "Open to send or sign"}
              <ArrowRight className="size-4" />
            </Link>
          </>
        )}
      </Card>

      {(
        [
          [client, "Client"],
          [agent, "Buyer's agent"],
          [listingAgent, "Listing agent"],
        ] as const
      ).map(
        ([person, role]) =>
          person && (
            <Card key={`${role}-${person.id}`} className="flex items-center gap-3 p-4">
              <Avatar name={person.name} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{person.name}</p>
                <p className="truncate text-xs text-muted">
                  {[role, person.company, person.phone].filter(Boolean).join(" · ")}
                </p>
              </div>
              <a href={`tel:${person.phone.replace(/\D/g, "")}`} aria-label={`Call ${person.name}`} className={btn("outline", "size-10 px-0")}>
                <Phone className="size-4" />
              </a>
              <a
                href={person.email ? `mailto:${person.email}` : undefined}
                aria-label={`Email ${person.name}`}
                className={btn("outline", cn("size-10 px-0", !person.email && "pointer-events-none opacity-40"))}
              >
                <Mail className="size-4" />
              </a>
            </Card>
          ),
      )}

      {agent && (
        <label className="flex items-center justify-between gap-3 rounded-3xl border border-line bg-white px-5 py-4 text-sm font-semibold text-ink">
          <span>
            Share the report with {agent.name.split(" ")[0]}
            <span className="block text-xs font-normal text-muted">Only with the client&apos;s okay.</span>
          </span>
          <Toggle
            checked={job.shareWithAgent}
            onChange={() => hub.updateInspection(job.id, { shareWithAgent: !job.shareWithAgent })}
            label="Share report with the buyer's agent"
          />
        </label>
      )}

      {job.reportSent && !job.reviewRequested && client && (
        <DraftPanel
          key={`review-${job.id}`}
          kind="review-request"
          label="Ask for a Google review"
          phone={client.phone}
          email={client.email}
          details={{ name: client.name, city: job.city, services: serviceLabels(job.services) }}
        />
      )}
      {agent && client && (
        <DraftPanel
          key={`agent-${job.id}`}
          kind="agent-thanks"
          label="Thank the referring agent"
          phone={agent.phone}
          email={agent.email}
          details={{
            name: agent.name,
            client: client.name,
            status: job.reportSent ? "The inspection is complete and the report has been delivered" : `The inspection is scheduled for ${formatDay(job.date, { weekday: "long", month: "long", day: "numeric" })}`,
          }}
        />
      )}

      <Card className="p-5">
        <p className="text-sm font-semibold text-ink">Spectora handoff</p>
        <p className="mt-1 text-sm text-muted">
          Copy this order and paste it into a new inspection in Spectora. Walkthrough notes for the report live under Documents.
        </p>
        <pre className="mt-3 max-h-56 overflow-auto whitespace-pre-wrap rounded-2xl bg-paper p-4 font-mono text-xs leading-relaxed text-ink/80">
          {handoffText(job, client, agent, listingAgent)}
        </pre>
        <div className="mt-3 flex flex-wrap gap-2">
          <CopyButton text={handoffText(job, client, agent, listingAgent)} label="Copy order" />
          <Link href={`/hub/documents?tab=spectora&job=${job.id}&step=review`} className={btn("outline")}>
            Report notes
          </Link>
          <a href="https://app.spectora.com" target="_blank" rel="noopener noreferrer" className={btn("soft")}>
            Open Spectora
            <ExternalLink className="size-4" />
          </a>
        </div>
      </Card>

      <Field label="Notes for Andy">
        <textarea
          key={job.id}
          defaultValue={job.notes}
          onBlur={(event) => hub.updateInspection(job.id, { notes: event.target.value })}
          rows={3}
          placeholder="Client concerns, things to look at first"
          className={cn(input, "h-auto py-3")}
        />
      </Field>
    </Drawer>
  );
}
