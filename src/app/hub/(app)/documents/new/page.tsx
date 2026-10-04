"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, FileSignature, Search, TriangleAlert } from "lucide-react";
import { Suspense, useMemo, useState } from "react";
import { DocumentPaper } from "@/components/docs/paper";
import { useHubState } from "@/components/hub/shell";
import { btn, Button, Card, Chip, Empty, input, PageHeader } from "@/components/hub/ui";
import { byDateTime, serviceLabels } from "@/lib/hub/derive";
import { mergeTemplates, suggestTemplates } from "@/lib/hub/documents";
import { createDocs } from "@/lib/hub/packets";
import { hub, useContactMap } from "@/lib/hub/store";
import { cn, formatDay, formatTime, money, todayISO } from "@/lib/utils";

export default function NewAgreementPage() {
  return (
    <Suspense>
      <NewAgreement />
    </Suspense>
  );
}

function NewAgreement() {
  const state = useHubState();
  const contacts = useContactMap(state);
  const router = useRouter();
  const params = useSearchParams();
  const [jobId, setJobId] = useState(params.get("job") ?? "");
  const [query, setQuery] = useState("");

  const job = state.inspections.find((item) => item.id === jobId);
  const templates = useMemo(() => mergeTemplates(state.templates), [state.templates]);
  const existing = new Set(state.documents.filter((doc) => doc.inspectionId === jobId && doc.status !== "void").map((doc) => doc.templateId));
  const suggested = job ? suggestTemplates(templates, job.services) : [];
  const suggestedKey = suggested.map((template) => template.id).join(",");

  // Start with the documents that match the job's services, minus any that cannot be used yet.
  const [picked, setPicked] = useState<string[] | null>(null);
  const [pickedFor, setPickedFor] = useState("");
  if (job && pickedFor !== `${job.id}:${suggestedKey}`) {
    setPickedFor(`${job.id}:${suggestedKey}`);
    setPicked(suggested.filter((template) => template.approved && !existing.has(template.id)).map((template) => template.id));
  }
  const chosen = templates.filter((template) => picked?.includes(template.id));
  const preview = job && chosen.length ? createDocs(state, job, [chosen[0]!])[0] : undefined;

  const today = todayISO();
  const q = query.trim().toLowerCase();
  const jobs = [...state.inspections]
    .filter((item) => !item.reportSent)
    .sort((a, b) => (a.date >= today === b.date >= today ? byDateTime(a, b) : a.date >= today ? -1 : 1))
    .filter((item) => !q || [contacts.get(item.clientId)?.name, item.address, item.city].some((value) => value?.toLowerCase().includes(q)))
    .slice(0, 12);

  function create() {
    if (!job || chosen.length === 0) return;
    hub.addDocuments(createDocs(state, job, chosen));
    router.push(`/hub/documents/${job.id}`);
  }

  return (
    <>
      <Link href="/hub/documents" className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft className="size-4" />
        Documents
      </Link>
      <PageHeader title="New" accent="agreement" lead={job ? "Choose the documents. The details fill themselves in from the inspection." : "Which inspection is this for?"}>
        {job && (
          <Button variant="brand" className="h-11 px-5" disabled={chosen.length === 0} onClick={create}>
            <FileSignature className="size-4" />
            {chosen.length === 0 ? "Choose a document" : `Create ${chosen.length} ${chosen.length === 1 ? "document" : "documents"}`}
          </Button>
        )}
      </PageHeader>

      {!job ? (
        <Card className="p-4 sm:p-5">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-subtle" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search client or address"
              aria-label="Search inspections"
              autoFocus
              className={cn(input, "rounded-full pl-11")}
            />
          </label>
          {jobs.length === 0 ? (
            <div className="mt-3">
              <Empty title="No inspections found" body="Add the inspection first, then come back to create its agreement.">
                <Link href="/hub/inspections/new" className={btn("primary")}>
                  New inspection
                </Link>
              </Empty>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {jobs.map((item) => {
                const has = state.documents.some((doc) => doc.inspectionId === item.id && doc.status !== "void");
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setJobId(item.id)}
                      className="flex w-full items-center gap-4 rounded-2xl px-2 py-3.5 text-left transition hover:bg-paper"
                    >
                      <span className="w-24 shrink-0">
                        <span className="block text-sm font-semibold text-ink">{formatDay(item.date, { weekday: "short", month: "short", day: "numeric" })}</span>
                        <span className="block text-xs text-muted">{formatTime(item.start)}</span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold text-ink">{contacts.get(item.clientId)?.name}</span>
                        <span className="block truncate text-sm text-muted">
                          {item.address}, {item.city} · {serviceLabels(item.services)}
                        </span>
                      </span>
                      {has && <Chip className="bg-tint-blue text-navy">Has documents</Chip>}
                      <ArrowRight className="size-4 shrink-0 text-subtle" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      ) : (
        <div className="grid items-start gap-3 xl:grid-cols-[24rem_1fr]">
          <div className="space-y-3">
            <Card className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">{contacts.get(job.clientId)?.name}</p>
                  <p className="truncate text-sm text-muted">
                    {job.address}, {job.city}
                  </p>
                </div>
                {!params.get("job") && (
                  <button type="button" onClick={() => setJobId("")} className="shrink-0 text-sm font-medium text-muted underline underline-offset-4 hover:text-ink">
                    Change
                  </button>
                )}
              </div>
              <p className="mt-3 text-sm text-ink/80">
                {formatDay(job.date, { weekday: "long", month: "long", day: "numeric" })} at {formatTime(job.start)}
              </p>
              <p className="text-sm text-ink/80">
                {serviceLabels(job.services)} · {money(job.fee)}
              </p>
            </Card>

            <Card className="p-5">
              <h2 className="font-semibold text-ink">Documents to include</h2>
              <ul className="mt-3 space-y-2">
                {templates.map((template) => {
                  const already = existing.has(template.id);
                  const usable = template.approved && !already;
                  const on = Boolean(picked?.includes(template.id));
                  const match = suggested.some((item) => item.id === template.id);
                  return (
                    <li key={template.id}>
                      <button
                        type="button"
                        disabled={!usable}
                        role="checkbox"
                        aria-checked={on}
                        onClick={() => setPicked((current) => (on ? (current ?? []).filter((id) => id !== template.id) : [...(current ?? []), template.id]))}
                        className={cn(
                          "flex w-full items-start gap-3 rounded-2xl border-2 p-3 text-left transition",
                          on ? "border-navy bg-tint-blue/50" : "border-line bg-white",
                          usable ? "hover:border-navy/50" : "opacity-60",
                        )}
                      >
                        <span className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border-2", on ? "border-navy bg-navy text-white" : "border-line")}>
                          {on && <Check className="size-3.5" strokeWidth={3} />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold text-ink">{template.name}</span>
                          <span className="mt-1 flex flex-wrap gap-1.5">
                            {match && <Chip className="bg-tint-mint text-[#11603f]">Matches this job</Chip>}
                            {already && <Chip className="bg-tint-sand text-muted">Already created</Chip>}
                            {!template.approved && (
                              <Chip className="bg-tint-peach text-[#8a4b12]">
                                <TriangleAlert className="size-3" />
                                Not approved yet
                              </Chip>
                            )}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {templates.some((template) => !template.approved) && (
                <Link href="/hub/documents?tab=templates" className="mt-3 inline-block text-sm font-medium text-navy underline underline-offset-4">
                  Review and approve templates
                </Link>
              )}
            </Card>

            {!state.inspectorSignature && (
              <p className="rounded-2xl bg-tint-peach px-4 py-3 text-sm text-ink/85">
                Andy&apos;s signature has not been added yet, so his name will be typed on the agreement.{" "}
                <Link href="/hub/documents?tab=templates" className="font-semibold underline underline-offset-4">
                  Add it
                </Link>
              </p>
            )}

            <Button variant="brand" className="h-12 w-full text-[15px] sm:hidden" disabled={chosen.length === 0} onClick={create}>
              <FileSignature className="size-4" />
              {chosen.length === 0 ? "Choose a document" : `Create ${chosen.length} ${chosen.length === 1 ? "document" : "documents"}`}
            </Button>
          </div>

          <div className="xl:sticky xl:top-20 xl:max-h-[calc(100dvh-6rem)] xl:overflow-y-auto xl:rounded-3xl">
            {preview ? (
              <>
                <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-[0.12em] text-subtle">Preview: {preview.title}</p>
                <DocumentPaper doc={preview} />
              </>
            ) : (
              <Empty title="Nothing to preview yet" body="Tick a document on the left. If none can be ticked, approve a template first." />
            )}
          </div>
        </div>
      )}
    </>
  );
}
