"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, BadgeCheck, Check, FilePlus2, FileSignature, PenLine, Plus, TriangleAlert } from "lucide-react";
import { Suspense, useMemo, useState } from "react";
import { SignaturePad } from "@/components/docs/signature-pad";
import { DocStatusChip } from "@/components/docs/status";
import { useHubState } from "@/components/hub/shell";
import { SpectoraTool } from "@/components/hub/spectora-tool";
import { btn, Button, Card, Chip, Empty, PageHeader, Segmented } from "@/components/hub/ui";
import { serviceLabel } from "@/lib/hub/derive";
import { DOC_STATUS_LABEL, isStarter, mergeTemplates, needsReview, type Template } from "@/lib/hub/documents";
import { allPackets, PACKET_LABEL, type Packet } from "@/lib/hub/packets";
import { hub } from "@/lib/hub/store";
import { cn, formatDay, timeAgo } from "@/lib/utils";

type Tab = "agreements" | "templates" | "spectora";

const TAB_QUERY: Record<Tab, string> = {
  agreements: "/hub/documents",
  templates: "/hub/documents?tab=templates",
  spectora: "/hub/documents?tab=spectora",
};
type Filter = "all" | "waiting" | "signed";

export default function DocumentsPage() {
  return (
    <Suspense>
      <Documents />
    </Suspense>
  );
}

function Documents() {
  const state = useHubState();
  const router = useRouter();
  const tabParam = useSearchParams().get("tab");
  const tab: Tab = tabParam === "templates" || tabParam === "spectora" ? tabParam : "agreements";
  const [filter, setFilter] = useState<Filter>("all");

  const packets = useMemo(() => allPackets(state), [state]);
  const templates = useMemo(() => mergeTemplates(state.templates), [state.templates]);
  const approved = templates.filter((template) => template.approved).length;
  const waiting = packets.filter((packet) => packet.status === "sent" || packet.status === "viewed");
  const drafts = packets.filter((packet) => packet.status === "draft");
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();
  const signedThisMonth = packets.filter((packet) => packet.status === "signed" && packet.touchedAt >= monthStart).length;
  const setupDone = approved > 0 && Boolean(state.inspectorSignature);

  const shown = packets.filter((packet) =>
    filter === "all" ? packet.status !== "void" : filter === "signed" ? packet.status === "signed" : packet.status !== "signed" && packet.status !== "void",
  );

  return (
    <>
      <PageHeader
        title={tab === "spectora" ? "Notes for" : "Agreements,"}
        accent={tab === "spectora" ? "Spectora" : "signed"}
        lead={
          tab === "spectora"
            ? "Pick the inspection, review what was seen, then copy it into Spectora."
            : "Create the agreement for an inspection, send one link, and get it signed before Andy arrives."
        }
      >
        {tab !== "spectora" && (
          <Link href="/hub/documents/new" data-tour="docs-new" className={btn("brand")}>
            <FilePlus2 className="size-4" />
            New agreement
          </Link>
        )}
      </PageHeader>

      {tab !== "spectora" && !setupDone && (
        <div data-tour="docs-setup" className="blueprint relative mb-3 overflow-hidden rounded-3xl bg-navy p-6 text-white sm:p-7">
          <h2 className="text-xl font-semibold tracking-tight">
            Two steps to get <span className="text-brand-300">ready.</span>
          </h2>
          <ol className="mt-4 grid gap-2 sm:grid-cols-2">
            <SetupStep
              done={approved > 0}
              title="Approve your agreement wording"
              body="Each template starts as a draft. Paste in the agreement you already use, or edit the starter, then approve it."
              href="/hub/documents?tab=templates"
            />
            <SetupStep
              done={Boolean(state.inspectorSignature)}
              title="Add Andy's signature"
              body="Draw it once. Every new agreement is countersigned and dated automatically."
              href="/hub/documents?tab=templates"
            />
          </ol>
        </div>
      )}

      {tab !== "spectora" && <div data-tour="docs-stats" className="grid gap-3 sm:grid-cols-3">
        {[
          { tint: "bg-tint-peach", value: waiting.length, label: "waiting for a signature", note: waiting.some((p) => p.status === "viewed") ? "Some have been opened" : "Sent to the client" },
          { tint: "bg-tint-mint", value: signedThisMonth, label: "signed this month", note: "Client and inspector" },
          { tint: "bg-white border border-line", value: drafts.length, label: "created but not sent", note: "Open one to send it" },
        ].map((tile) => (
          <div key={tile.label} className={cn("rounded-3xl p-5", tile.tint)}>
            <p className="text-[2.25rem] font-semibold leading-none tracking-tight text-ink">{tile.value}</p>
            <p className="mt-2 text-sm font-semibold text-ink">{tile.label}</p>
            <p className="text-xs text-ink/60">{tile.note}</p>
          </div>
        ))}
      </div>}

      <div className={cn("flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between", tab === "spectora" ? "" : "mt-6")}>
        <Segmented
          data-tour="docs-tabs"
          value={tab}
          onChange={(next) => router.replace(TAB_QUERY[next], { scroll: false })}
          options={[
            { value: "agreements", label: "Agreements", count: packets.filter((p) => p.status !== "void").length },
            { value: "templates", label: "Templates", count: templates.length },
            { value: "spectora", label: "Spectora", count: state.proposals.length || undefined },
          ]}
        />
        {tab === "agreements" && (
          <Segmented
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "All" },
              { value: "waiting", label: "Not signed" },
              { value: "signed", label: "Signed" },
            ]}
          />
        )}
      </div>

      {tab === "spectora" ? (
        <SpectoraTool />
      ) : tab === "agreements" ? (
        shown.length === 0 ? (
          <div data-tour="docs-list" className="mt-3">
            <Empty
              title={packets.length === 0 ? "No agreements yet" : "Nothing in this view"}
              body={packets.length === 0 ? "Pick an inspection and the hub fills in the agreement for you." : undefined}
            >
              {packets.length === 0 && (
                <Link href="/hub/documents/new" className={btn("primary")}>
                  <Plus className="size-4" />
                  Create the first one
                </Link>
              )}
            </Empty>
          </div>
        ) : (
          <ul className="mt-3 space-y-2">
            {shown.map((packet, index) => (
              <li key={packet.job.id} data-tour={index === 0 ? "docs-list" : undefined}>
                <PacketRow packet={packet} />
              </li>
            ))}
          </ul>
        )
      ) : (
        <TemplatesTab templates={templates} signature={state.inspectorSignature} />
      )}
    </>
  );
}

function SetupStep({ done, title, body, href }: { done: boolean; title: string; body: string; href: string }) {
  return (
    <li>
      <Link href={href} className="flex h-full items-start gap-3 rounded-2xl bg-white/[0.08] p-4 transition hover:bg-white/[0.13]">
        <span className={cn("grid size-7 shrink-0 place-items-center rounded-full border-2", done ? "border-white bg-white text-navy" : "border-white/40")}>
          {done && <Check className="size-4" strokeWidth={3} />}
        </span>
        <span>
          <span className="block font-semibold">{title}</span>
          <span className="mt-0.5 block text-sm text-white/65">{body}</span>
        </span>
      </Link>
    </li>
  );
}

function PacketRow({ packet }: { packet: Packet }) {
  return (
    <Link
      href={`/hub/documents/${packet.job.id}`}
      className="group flex flex-col gap-3 rounded-3xl border border-line bg-white p-5 transition hover:border-ink/20 hover:shadow-soft sm:flex-row sm:items-center"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-tint-blue text-navy">
        <FileSignature className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold text-ink">{packet.client?.name ?? "Client"}</span>
        <span className="block truncate text-sm text-muted">
          {packet.job.address}, {packet.job.city} · inspection {formatDay(packet.job.date, { weekday: "short", month: "short", day: "numeric" })}
        </span>
        <span className="mt-2 flex flex-wrap gap-1.5">
          {packet.live.map((doc) => (
            <span
              key={doc.id}
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
                doc.status === "signed" ? "bg-tint-mint text-[#11603f]" : "bg-paper text-ink/75",
              )}
              title={DOC_STATUS_LABEL[doc.status]}
            >
              {doc.status === "signed" && <Check className="size-3" strokeWidth={3} />}
              {doc.title}
            </span>
          ))}
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end sm:gap-1.5">
        <DocStatusChip status={packet.status} label={PACKET_LABEL[packet.status]} />
        {packet.touchedAt && <span className="text-xs text-subtle">{timeAgo(packet.touchedAt)}</span>}
      </span>
      <ArrowRight className="hidden size-4 shrink-0 text-subtle transition group-hover:translate-x-0.5 group-hover:text-ink sm:block" />
    </Link>
  );
}

function TemplatesTab({ templates, signature }: { templates: Template[]; signature: string }) {
  const [drawing, setDrawing] = useState(false);
  const [draft, setDraft] = useState("");

  return (
    <div className="mt-3 grid items-start gap-3 xl:grid-cols-[1fr_22rem]">
      <div>
        <ul className="grid gap-3 md:grid-cols-2">
          {templates.map((template) => {
            const review = needsReview(template);
            return (
              <li key={template.id}>
                <Link
                  href={`/hub/documents/templates/${template.id}`}
                  className="flex h-full flex-col rounded-3xl border border-line bg-white p-5 transition hover:border-ink/20 hover:shadow-soft"
                >
                  <span className="flex items-start justify-between gap-3">
                    <Chip className={template.kind === "agreement" ? "bg-navy text-white" : "bg-tint-blue text-navy"}>
                      {template.kind === "agreement" ? "Agreement" : "Addendum"}
                    </Chip>
                    {template.approved ? (
                      <Chip className="bg-tint-mint text-[#11603f]">
                        <BadgeCheck className="size-3.5" />
                        Approved
                      </Chip>
                    ) : (
                      <Chip className="bg-tint-peach text-[#8a4b12]">
                        <TriangleAlert className="size-3.5" />
                        {review ? "Needs your wording" : "Needs approval"}
                      </Chip>
                    )}
                  </span>
                  <span className="mt-4 block text-lg font-semibold tracking-tight text-ink">{template.name}</span>
                  <span className="mt-1 block flex-1 text-sm leading-relaxed text-muted">{template.description}</span>
                  <span className="mt-4 flex flex-wrap items-center gap-1.5">
                    {template.appliesTo.map((slug) => (
                      <span key={slug} className="rounded-full bg-paper px-2.5 py-1 text-xs font-medium text-ink/75">
                        {serviceLabel(slug)}
                      </span>
                    ))}
                    {template.appliesTo.length === 0 && <span className="text-xs text-subtle">Added by hand</span>}
                    {!isStarter(template.id) && <span className="rounded-full bg-tint-sand px-2.5 py-1 text-xs font-medium text-muted">Yours</span>}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <Link href="/hub/documents/templates/new" className={btn("outline", "mt-3")}>
          <Plus className="size-4" />
          New template
        </Link>
      </div>

      <div className="space-y-3 xl:sticky xl:top-20">
        <Card className="p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-semibold text-ink">
            <PenLine className="size-4 text-brand" />
            Inspector&apos;s signature
          </h2>
          <p className="mt-1 text-sm text-muted">Added and dated on every new agreement, alongside Andy&apos;s license number.</p>
          {drawing ? (
            <>
              <SignaturePad onChange={setDraft} className="mt-4" />
              <div className="mt-3 flex gap-2">
                <Button
                  disabled={!draft}
                  onClick={() => {
                    hub.setInspectorSignature(draft);
                    setDrawing(false);
                    setDraft("");
                  }}
                >
                  Save signature
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setDrawing(false);
                    setDraft("");
                  }}
                >
                  Cancel
                </Button>
              </div>
            </>
          ) : signature ? (
            <>
              <div className="mt-4 grid h-28 place-items-center rounded-2xl border border-line bg-white p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={signature} alt="The inspector's saved signature" className="max-h-full max-w-full object-contain" />
              </div>
              <div className="mt-3 flex gap-2">
                <Button variant="outline" onClick={() => setDrawing(true)}>
                  Replace
                </Button>
                <Button variant="ghost" onClick={() => hub.setInspectorSignature("")}>
                  Remove
                </Button>
              </div>
            </>
          ) : (
            <Button className="mt-4" onClick={() => setDrawing(true)}>
              <PenLine className="size-4" />
              Draw the signature
            </Button>
          )}
        </Card>

        <div className="rounded-3xl bg-tint-peach p-5 text-sm leading-relaxed text-ink/85">
          <p className="font-semibold text-ink">About the starter wording</p>
          <p className="mt-1">
            The templates here are plain-language starting points, not legal advice. Use the agreement you already rely on, or have an attorney
            review these, before approving one. A template cannot be sent until you approve it.
          </p>
        </div>
      </div>
    </div>
  );
}
