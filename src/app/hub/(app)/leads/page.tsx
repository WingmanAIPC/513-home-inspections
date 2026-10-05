"use client";

import Link from "next/link";
import { ArrowRight, CalendarPlus, GripVertical, Mail, MapPin, Phone, Plus, Trash2, Undo2 } from "lucide-react";
import { useState, type ComponentProps, type FormEvent } from "react";
import { DraftPanel, ServicePicker } from "@/components/hub/ai-draft";
import { DragGhost, useDragDrop } from "@/components/hub/drag";
import { useHubState } from "@/components/hub/shell";
import { btn, Button, Card, Chip, DetailRow, Drawer, Empty, Field, input, PageHeader, Segmented, StageChip, Toast } from "@/components/hub/ui";
import { serviceLabel, serviceLabels } from "@/lib/hub/derive";
import { hub } from "@/lib/hub/store";
import { LEAD_SOURCES, LEAD_STAGES, STAGE_LABEL, type Lead, type LeadSource, type LeadStage } from "@/lib/hub/types";
import { cn, formatDay, timeAgo } from "@/lib/utils";

type Filter = "open" | LeadStage;
const BOARD: LeadStage[] = ["new", "contacted", "quoted", "booked"];
/** What the confirmation at the bottom says after a lead is dragged to a new stage. */
type Moved = { id: string; name: string; from: LeadStage; to: LeadStage };

export default function LeadsPage() {
  const { leads } = useHubState();
  const [filter, setFilter] = useState<Filter>("open");
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [moved, setMoved] = useState<Moved | null>(null);

  // On the board, a lead is moved to another stage by dragging it into that column.
  const drag = useDragDrop<Lead>((drop) => {
    if (drop.to === drop.from) return;
    const to = drop.to as LeadStage;
    hub.setLeadStage(drop.id, to);
    setMoved({ id: drop.id, name: drop.data.name, from: drop.data.stage, to });
  });
  const dragging = drag.active !== null;
  /** How a column looks while a lead is in the air. */
  const dropZone = (stage: LeadStage) =>
    cn(
      "outline-2 -outline-offset-2 transition-[background-color,outline-color]",
      !dragging
        ? "outline-transparent"
        : drag.over === stage && drag.active?.from !== stage
          ? "bg-tint-blue outline-navy"
          : "outline-dashed outline-ink/15",
    );

  const sorted = [...leads].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const count = (stage: LeadStage) => leads.filter((lead) => lead.stage === stage).length;
  const visible = sorted.filter((lead) =>
    filter === "open" ? lead.stage !== "booked" && lead.stage !== "lost" : lead.stage === filter,
  );
  const active = leads.find((lead) => lead.id === openId) ?? null;

  return (
    <>
      <PageHeader title="Lead" accent="inbox" lead="Every enquiry in one place, from first contact to booked.">
        <Button data-tour="leads-add" onClick={() => setAdding(true)}>
          <Plus className="size-4" />
          Add lead
        </Button>
      </PageHeader>

      {/* Board (laptop): drag a lead from one column to another to change its stage */}
      <div data-tour="leads-board" className="hidden gap-3 xl:grid xl:grid-cols-4">
        {BOARD.map((stage) => {
          const column = sorted.filter((lead) => lead.stage === stage);
          return (
            <section
              key={stage}
              aria-label={STAGE_LABEL[stage]}
              data-drop={stage}
              data-tour={stage === "booked" ? "leads-booked" : undefined}
              className={cn("min-h-64 rounded-3xl bg-white/60 p-3", dropZone(stage))}
            >
              <header className="flex items-center justify-between px-2 py-2">
                <StageChip stage={stage} label={STAGE_LABEL[stage]} />
                <span className="text-sm font-semibold tabular-nums text-muted">{column.length}</span>
              </header>
              <ul className="mt-1 space-y-2">
                {column.map((lead, index) => (
                  <li key={lead.id}>
                    <LeadCard
                      lead={lead}
                      onOpen={() => setOpenId(lead.id)}
                      grip
                      lifted={drag.active?.id === lead.id}
                      landed={moved?.id === lead.id}
                      data-tour={stage === "new" && index === 0 ? "lead-card" : undefined}
                      {...drag.draggable(lead.id, lead, stage)}
                    />
                  </li>
                ))}
                {column.length === 0 && (
                  <li className="px-2 py-8 text-center text-sm text-subtle">{dragging ? "Drop here" : "Nothing here"}</li>
                )}
              </ul>
            </section>
          );
        })}
      </div>
      {(count("lost") > 0 || dragging) && (
        <section data-drop="lost" aria-label="Lost" className={cn("mt-3 hidden rounded-3xl bg-white/60 p-3 xl:block", dropZone("lost"))}>
          {dragging && drag.active?.from !== "lost" && (
            <p className="px-2 py-3 text-center text-sm font-semibold text-muted">Drop here to mark as lost</p>
          )}
          {count("lost") > 0 && (
            <details>
              <summary className="cursor-pointer px-2 py-1.5 text-sm font-semibold text-muted">Lost ({count("lost")})</summary>
              <ul className="mt-2 grid grid-cols-4 gap-2">
                {sorted
                  .filter((lead) => lead.stage === "lost")
                  .map((lead) => (
                    <li key={lead.id}>
                      <LeadCard
                        lead={lead}
                        onOpen={() => setOpenId(lead.id)}
                        grip
                        lifted={drag.active?.id === lead.id}
                        {...drag.draggable(lead.id, lead, "lost")}
                      />
                    </li>
                  ))}
              </ul>
            </details>
          )}
        </section>
      )}
      <DragGhost active={drag.active} ghost={drag.ghost}>{(lead) => <LeadCard lead={lead} onOpen={() => {}} grip />}</DragGhost>

      {/* List (phone and tablet) */}
      <div data-tour="leads-list" className="xl:hidden">
        <Segmented
          data-tour="leads-filter"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "open", label: "Open", count: leads.length - count("booked") - count("lost") },
            ...LEAD_STAGES.map((stage) => ({ value: stage, label: STAGE_LABEL[stage], count: count(stage) })),
          ]}
        />
        <ul className="mt-3 space-y-2">
          {visible.map((lead, index) => (
            <li key={lead.id}>
              <LeadCard lead={lead} onOpen={() => setOpenId(lead.id)} showStage data-tour={index === 0 ? "lead-card" : undefined} />
            </li>
          ))}
        </ul>
        {visible.length === 0 && <Empty title="No leads in this view" body="New enquiries from the website form land here." />}
      </div>

      <LeadDrawer lead={active} onClose={() => setOpenId(null)} />
      <AddLeadDrawer open={adding} onClose={() => setAdding(false)} />

      {moved && (
        <Toast key={`${moved.id}-${moved.to}`} onDone={() => setMoved(null)}>
          <span>
            {moved.name} moved to <strong className="font-semibold">{STAGE_LABEL[moved.to]}</strong>
          </span>
          {moved.to === "booked" && (
            <Link href={`/hub/inspections/new?lead=${moved.id}`} className="flex items-center gap-1.5 font-semibold text-white underline decoration-white/40 underline-offset-4">
              <CalendarPlus className="size-4" />
              Enter the inspection
            </Link>
          )}
          <button
            type="button"
            onClick={() => {
              hub.setLeadStage(moved.id, moved.from);
              setMoved(null);
            }}
            className="flex items-center gap-1.5 font-semibold text-brand-300 hover:text-white"
          >
            <Undo2 className="size-4" />
            Undo
          </button>
        </Toast>
      )}
    </>
  );
}

function LeadCard({
  lead,
  onOpen,
  showStage,
  grip,
  lifted,
  landed,
  className,
  ...rest
}: {
  lead: Lead;
  onOpen: () => void;
  showStage?: boolean;
  /** On the board: the card can be picked up and dragged. */
  grip?: boolean;
  /** Its copy is in the air; leave a faint outline where it came from. */
  lifted?: boolean;
  /** It has just been dropped here. */
  landed?: boolean;
} & Omit<ComponentProps<"button">, "children" | "onClick">) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        "block w-full rounded-2xl border border-line bg-white p-4 text-left transition hover:border-ink/20 hover:shadow-soft",
        grip && "cursor-grab touch-manipulation select-none [-webkit-touch-callout:none] active:cursor-grabbing",
        lifted && "border-dashed opacity-40",
        landed && "animate-pop",
        className,
      )}
      {...rest}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="flex min-w-0 items-start gap-1 font-semibold text-ink">
          {grip && <GripVertical aria-hidden className="-ml-1.5 mt-1 size-4 shrink-0 text-subtle/60" />}
          {lead.name}
        </p>
        <span className="shrink-0 text-xs text-subtle">{timeAgo(lead.createdAt)}</span>
      </div>
      <p className="mt-0.5 text-sm text-muted">{serviceLabels(lead.services) || "Not specified"}</p>
      <p className="mt-2.5 line-clamp-2 text-sm leading-snug text-ink/70">{lead.message}</p>
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {showStage && <StageChip stage={lead.stage} label={STAGE_LABEL[lead.stage]} />}
        <Chip className="bg-tint-sand text-ink/80">{lead.source}</Chip>
        {lead.city && (
          <Chip className="text-muted">
            <MapPin className="size-3" />
            {lead.city}
          </Chip>
        )}
      </div>
    </button>
  );
}

function LeadDrawer({ lead, onClose }: { lead: Lead | null; onClose: () => void }) {
  if (!lead) return <Drawer open={false} onClose={onClose} title="Lead">{null}</Drawer>;
  const quiet = lead.stage === "contacted" || lead.stage === "quoted";
  const next: LeadStage | null =
    lead.stage === "new" ? "contacted" : lead.stage === "contacted" ? "quoted" : null;

  return (
    <Drawer
      open
      onClose={onClose}
      title={lead.name}
      subtitle={
        <span className="flex flex-wrap items-center gap-2">
          <StageChip stage={lead.stage} label={STAGE_LABEL[lead.stage]} />
          {lead.source} · {timeAgo(lead.createdAt)}
        </span>
      }
      footer={
        <>
          <Link href={`/hub/inspections/new?lead=${lead.id}`} className={btn("primary", "flex-1")}>
            <CalendarPlus className="size-4" />
            Book inspection
          </Link>
          {next && (
            <Button variant="outline" onClick={() => hub.setLeadStage(lead.id, next)}>
              Mark {STAGE_LABEL[next].toLowerCase()}
              <ArrowRight className="size-4" />
            </Button>
          )}
        </>
      }
    >
      <div className="grid grid-cols-2 gap-2">
        <a href={`tel:${lead.phone.replace(/\D/g, "")}`} className={btn("outline")}>
          <Phone className="size-4" />
          Call
        </a>
        <a
          href={lead.email ? `mailto:${lead.email}` : undefined}
          aria-disabled={!lead.email}
          className={btn("outline", !lead.email ? "pointer-events-none opacity-50" : undefined)}
        >
          <Mail className="size-4" />
          Email
        </a>
      </div>

      <Card className="p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-subtle">What they said</p>
        <p className="mt-2 leading-relaxed text-ink">{lead.message || "No message."}</p>
      </Card>

      <Card className="px-5 py-2">
        <dl className="divide-y divide-line">
          <DetailRow label="Phone">{lead.phone || "–"}</DetailRow>
          <DetailRow label="Email">{lead.email || "–"}</DetailRow>
          <DetailRow label="Wants">{lead.services.map(serviceLabel).join(", ") || "–"}</DetailRow>
          <DetailRow label="Property">{[lead.address, lead.city].filter(Boolean).join(", ") || "–"}</DetailRow>
          {lead.preferredDate && <DetailRow label="Preferred date">{formatDay(lead.preferredDate, { weekday: "short", month: "short", day: "numeric" })}</DetailRow>}
          {lead.agentName && <DetailRow label="Agent">{lead.agentName}</DetailRow>}
        </dl>
      </Card>

      <DraftPanel
        key={`${lead.id}-${quiet}`}
        kind={quiet ? "lead-follow-up" : "lead-reply"}
        label={quiet ? "Draft a follow-up" : "Draft a reply"}
        phone={lead.phone}
        email={lead.email}
        details={{
          name: lead.name,
          source: lead.source,
          services: serviceLabels(lead.services),
          city: lead.city,
          address: lead.address,
          "their message": lead.message,
          "preferred date": lead.preferredDate ?? "",
          "our notes": lead.notes,
        }}
      />

      <Field label="Stage">
        <div className="flex flex-wrap gap-1.5">
          {LEAD_STAGES.map((stage) => (
            <button
              key={stage}
              type="button"
              onClick={() => hub.setLeadStage(lead.id, stage)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm font-semibold transition",
                lead.stage === stage ? "border-ink bg-ink text-white" : "border-line bg-white text-muted hover:text-ink",
              )}
            >
              {STAGE_LABEL[stage]}
            </button>
          ))}
        </div>
      </Field>

      <Field label="Notes">
        <textarea
          key={lead.id}
          defaultValue={lead.notes}
          onBlur={(event) => hub.updateLead(lead.id, { notes: event.target.value })}
          rows={3}
          placeholder="Call notes, quote given, next step"
          className={cn(input, "h-auto py-3")}
        />
      </Field>

      <button
        type="button"
        onClick={() => {
          hub.removeLead(lead.id);
          onClose();
        }}
        className="flex items-center gap-2 text-sm font-medium text-muted hover:text-brand"
      >
        <Trash2 className="size-4" />
        Delete this lead
      </button>
    </Drawer>
  );
}

function AddLeadDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [picked, setPicked] = useState<string[]>([]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    hub.addLead({
      name: text("name"),
      phone: text("phone"),
      email: text("email"),
      source: text("source") as LeadSource,
      city: text("city"),
      address: text("address"),
      message: text("message"),
      services: picked,
    });
    setPicked([]);
    onClose();
  }

  return (
    <Drawer open={open} onClose={onClose} title="Add a lead" subtitle="For calls, texts and referrals that did not come through the website.">
      <form id="add-lead" onSubmit={onSubmit} className="grid gap-4">
        <Field label="Name">
          <input name="name" required className={input} placeholder="Jane Smith" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Phone">
            <input name="phone" type="tel" inputMode="tel" className={input} placeholder="(513) 555-0123" />
          </Field>
          <Field label="Source">
            <select name="source" defaultValue="Phone call" className={input}>
              {LEAD_SOURCES.map((source) => (
                <option key={source}>{source}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Email">
          <input name="email" type="email" className={input} placeholder="Optional" />
        </Field>
        <div className="grid grid-cols-[1.5fr_1fr] gap-3">
          <Field label="Property address">
            <input name="address" className={input} placeholder="If known" />
          </Field>
          <Field label="City">
            <input name="city" className={input} />
          </Field>
        </div>
        <Field label="Interested in">
          <ServicePicker value={picked} onChange={setPicked} />
        </Field>
        <Field label="What they need">
          <textarea name="message" rows={3} className={cn(input, "h-auto py-3")} placeholder="In their words" />
        </Field>
        <Button type="submit" form="add-lead" className="h-12">
          Save lead
        </Button>
      </form>
    </Drawer>
  );
}
