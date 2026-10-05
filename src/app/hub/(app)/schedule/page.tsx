"use client";

import Link from "next/link";
import { ArrowRight, Check, ChevronLeft, ChevronRight, FileSignature, MapPin, MessageSquare, Minus, Plus, TriangleAlert, Undo2 } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { DragGhost, useDragDrop } from "@/components/hub/drag";
import { useHubState } from "@/components/hub/shell";
import { btn, Button, Card, Field, input, PageHeader, Popover } from "@/components/hub/ui";
import { byDateTime, serviceLabels, weekRange } from "@/lib/hub/derive";
import { packetFor, type PacketStatus } from "@/lib/hub/packets";
import { hub, useContactMap } from "@/lib/hub/store";
import { statusOf, type Contact, type Inspection, type InspectionStatus } from "@/lib/hub/types";
import { business } from "@/lib/site/business";
import { addDays, addMinutes, cn, formatDay, formatTime, fromISODate, money, todayISO, toMinutes } from "@/lib/utils";

const cardTint: Record<InspectionStatus, string> = {
  scheduled: "bg-tint-peach",
  confirmed: "bg-tint-blue",
  inspected: "bg-tint-pink",
  delivered: "bg-tint-sand",
};

/** The details the adjust menu can change. */
type Timing = Pick<Inspection, "date" | "start" | "durationMin" | "access">;
/** The adjust menu: which job, the values being edited, and what they were when it opened. */
type Menu = { id: string; draft: Timing; before: Timing; saved: boolean };

const timingOf = (job: Inspection): Timing => ({ date: job.date, start: job.start, durationMin: job.durationMin, access: job.access });
const LENGTHS = [60, 90, 120, 150, 180, 210, 240, 270, 300];
const hours = (minutes: number) => `${minutes / 60} ${minutes === 60 ? "hour" : "hours"}`;
const longDay = (iso: string) => formatDay(iso, { weekday: "long", month: "long", day: "numeric" });

export default function SchedulePage() {
  const state = useHubState();
  const contacts = useContactMap(state);
  const today = todayISO();
  const [anchor, setAnchor] = useState(today);
  const [selected, setSelected] = useState(today);
  const [menu, setMenu] = useState<Menu | null>(null);

  const openMenu = (job: Inspection, date = job.date) => setMenu({ id: job.id, draft: { ...timingOf(job), date }, before: timingOf(job), saved: false });
  // Dropping a job on another day opens the menu with that day filled in; nothing is saved until it is confirmed.
  const drag = useDragDrop<Inspection>((drop) => {
    if (drop.to !== drop.from) openMenu(drop.data, drop.to);
  });
  const dragging = drag.active !== null;

  // While the menu is open the job is shown where it is about to go.
  const preview = menu && !menu.saved && menu.draft.date && menu.draft.start ? menu : null;
  const inspections = preview ? state.inspections.map((job) => (job.id === preview.id ? { ...job, ...preview.draft } : job)) : state.inspections;

  const week = weekRange(anchor);
  const jobsOn = (day: string) => inspections.filter((job) => job.date === day).sort(byDateTime);
  const weekJobs = inspections.filter((job) => job.date >= week.start && job.date <= week.end).sort(byDateTime);
  const shift = (days: number) => {
    setAnchor((current) => addDays(current, days));
    setSelected((current) => addDays(current, days));
  };
  const show = (day: string) => {
    setAnchor(day);
    setSelected(day);
  };

  const menuJob = menu ? state.inspections.find((job) => job.id === menu.id) : undefined;

  const card = (job: Inspection, first: boolean) => (
    <JobCard
      key={job.id}
      job={job}
      client={contacts.get(job.clientId)?.name}
      onClick={() => openMenu(state.inspections.find((item) => item.id === job.id) ?? job)}
      lifted={drag.active?.id === job.id}
      pending={preview?.id === job.id}
      data-tour={first ? "schedule-job" : undefined}
      // A finished inspection stays on the day it happened.
      {...(job.inspected ? {} : drag.draggable(job.id, job, job.date))}
    />
  );
  /** How a day looks while a job is in the air. */
  const dropZone = (day: string) => dragging && drag.over === day && drag.active?.from !== day;

  return (
    <>
      <PageHeader
        title="Weekly"
        accent="schedule"
        lead={`${formatDay(week.start)} to ${formatDay(week.end)} · ${weekJobs.length} inspections · ${money(weekJobs.reduce((sum, job) => sum + job.fee, 0))}`}
      >
        <div data-tour="schedule-week" className="flex items-center gap-1 rounded-full bg-white p-1 shadow-soft">
          <button type="button" onClick={() => shift(-7)} aria-label="Previous week" className="grid size-8 place-items-center rounded-full hover:bg-tint-sand">
            <ChevronLeft className="size-4" />
          </button>
          <button type="button" onClick={() => show(today)} className="rounded-full px-3 py-1.5 text-sm font-semibold hover:bg-tint-sand">
            This week
          </button>
          <button type="button" onClick={() => shift(7)} aria-label="Next week" className="grid size-8 place-items-center rounded-full hover:bg-tint-sand">
            <ChevronRight className="size-4" />
          </button>
        </div>
        <Link href="/hub/inspections/new" className={btn("primary", "sm:hidden")}>
          <Plus className="size-4" />
          Add
        </Link>
      </PageHeader>

      {/* Week grid (laptop): drag a job onto another day to move it */}
      <div data-tour="schedule-grid" className="hidden gap-2 xl:grid xl:grid-cols-7">
        {week.days.map((day) => {
          const jobs = jobsOn(day);
          const isToday = day === today;
          return (
            <section
              key={day}
              data-drop={day}
              className={cn(
                "min-h-[26rem] rounded-3xl p-2.5 outline-2 -outline-offset-2 transition-[background-color,outline-color]",
                isToday ? "bg-white ring-2 ring-ink" : "bg-white/60",
                dropZone(day) ? "bg-tint-blue outline-navy" : dragging ? "outline-dashed outline-ink/15" : "outline-transparent",
              )}
            >
              <header className="flex items-baseline justify-between px-1.5 pb-3 pt-1.5">
                <p className="text-sm font-semibold text-ink">
                  {formatDay(day, { weekday: "short" })}{" "}
                  <span className={cn("ml-0.5", isToday ? "rounded-full bg-ink px-2 py-0.5 text-white" : "text-muted")}>
                    {fromISODate(day).getDate()}
                  </span>
                </p>
                {jobs.length > 0 && <span className="text-xs tabular-nums text-subtle">{jobs.length}</span>}
              </header>
              <div className="space-y-2">
                {jobs.map((job) => card(job, job.id === weekJobs[0]?.id))}
                {jobs.length === 0 && <p className="px-1.5 pt-6 text-center text-xs text-subtle">{dragging ? "Drop here" : "Open"}</p>}
              </div>
            </section>
          );
        })}
      </div>

      {/* Day strip + list (phone and tablet) */}
      <div className="xl:hidden">
        <div data-tour="schedule-days" className="grid grid-cols-7 gap-1.5">
          {week.days.map((day) => {
            const count = jobsOn(day).length;
            const active = day === selected;
            return (
              <button
                key={day}
                type="button"
                data-drop={day}
                onClick={() => setSelected(day)}
                aria-pressed={active}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-2xl py-2.5 transition",
                  active ? "bg-ink text-white" : day === today ? "bg-white text-ink ring-1 ring-ink" : "bg-white text-ink",
                  dropZone(day) && "bg-tint-blue text-navy ring-2 ring-navy",
                )}
              >
                <span className={cn("text-[11px] font-medium", active && !dropZone(day) ? "text-white/70" : "text-muted")}>
                  {formatDay(day, { weekday: "narrow" })}
                </span>
                <span className="text-base font-semibold">{fromISODate(day).getDate()}</span>
                <span className="flex h-1.5 gap-0.5">
                  {Array.from({ length: Math.min(count, 3) }, (_, i) => (
                    <span key={i} className={cn("size-1.5 rounded-full", active && !dropZone(day) ? "bg-white" : "bg-brand")} />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
        <Card className="mt-3 p-4">
          <p className="text-sm font-semibold text-ink">{longDay(selected)}</p>
          <div className="mt-3 space-y-2">
            {jobsOn(selected).map((job, index) => card(job, index === 0))}
            {jobsOn(selected).length === 0 && (
              <div className="py-8 text-center">
                <p className="text-sm text-muted">Nothing scheduled.</p>
                <Link href="/hub/inspections/new" className={btn("soft", "mt-3")}>
                  Add an inspection
                </Link>
              </div>
            )}
          </div>
        </Card>
      </div>
      <DragGhost active={drag.active} ghost={drag.ghost}>{(job) => <JobCard job={job} client={contacts.get(job.clientId)?.name} className="shadow-soft" />}</DragGhost>

      <ul data-tour="schedule-legend" className="mt-4 flex w-fit flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
        {[
          ["bg-tint-peach", "Scheduled, agreement pending"],
          ["bg-tint-blue", "Confirmed"],
          ["bg-tint-pink", "Inspected, report due"],
          ["bg-tint-sand", "Report sent"],
        ].map(([swatch, label]) => (
          <li key={label} className="flex items-center gap-2">
            <span className={cn("size-3 rounded border border-line", swatch)} />
            {label}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-subtle">
        <span className="max-xl:hidden">Drag a job to another day to move it, or click it to change the time.</span>
        <span className="xl:hidden">Tap a job to change its day or time.</span>
      </p>

      {menu && menuJob && (
        <AdjustMenu
          key={menu.id}
          menu={menu}
          job={menuJob}
          client={contacts.get(menuJob.clientId)}
          agent={menuJob.agentId ? contacts.get(menuJob.agentId) : undefined}
          listingAgent={menuJob.listingAgentId ? contacts.get(menuJob.listingAgentId) : undefined}
          others={state.inspections.filter((job) => job.id !== menu.id && job.date === menu.draft.date)}
          clientName={(id) => contacts.get(id)?.name ?? "another client"}
          agreement={packetFor(state, menu.id)?.status}
          onChange={(patch) => setMenu({ ...menu, draft: { ...menu.draft, ...patch } })}
          onSave={() => {
            hub.updateInspection(menu.id, menu.draft);
            show(menu.draft.date);
            setMenu({ ...menu, saved: true });
          }}
          onUndo={() => {
            hub.updateInspection(menu.id, menu.before);
            show(menu.before.date);
            setMenu(null);
          }}
          onClose={() => setMenu(null)}
        />
      )}
    </>
  );
}

function JobCard({
  job,
  client,
  lifted,
  pending,
  className,
  ...rest
}: {
  job: Inspection;
  client?: string;
  /** Its copy is in the air; leave a faint outline where it came from. */
  lifted?: boolean;
  /** Shown where it is about to move to, before the change is saved. */
  pending?: boolean;
} & Omit<ComponentProps<"button">, "children">) {
  return (
    <button
      type="button"
      data-job={job.id}
      aria-label={`${client ?? "Inspection"}, ${formatDay(job.date, { weekday: "long" })} at ${formatTime(job.start)}, ${job.city}. Change the day or time.`}
      className={cn(
        "block w-full touch-manipulation select-none rounded-2xl p-3 text-left transition [-webkit-touch-callout:none] hover:shadow-soft",
        cardTint[statusOf(job)],
        !job.inspected && "cursor-grab active:cursor-grabbing",
        lifted && "opacity-40",
        pending && "outline-2 outline-offset-2 outline-dashed outline-navy",
        className,
      )}
      {...rest}
    >
      <span className="block text-xs font-semibold text-ink/70">
        {formatTime(job.start)} · {job.durationMin / 60}h
      </span>
      <span className="mt-1 block truncate text-sm font-semibold text-ink">{client}</span>
      <span className="mt-0.5 flex items-center gap-1 truncate text-xs text-ink/70">
        <MapPin className="size-3 shrink-0" />
        {job.city}
      </span>
      <span className="mt-1.5 block text-xs leading-snug text-ink/70">{serviceLabels(job.services)}</span>
    </button>
  );
}

/** The menu that opens when a job is tapped or dropped on a new day. */
function AdjustMenu({
  menu,
  job,
  client,
  agent,
  listingAgent,
  others,
  clientName,
  agreement,
  onChange,
  onSave,
  onUndo,
  onClose,
}: {
  menu: Menu;
  job: Inspection;
  client?: Contact;
  agent?: Contact;
  listingAgent?: Contact;
  /** Every other inspection on the day being considered. */
  others: Inspection[];
  clientName: (id: string) => string;
  /** Where this job's agreement stands, if one has been created. */
  agreement?: PacketStatus;
  onChange: (patch: Partial<Timing>) => void;
  onSave: () => void;
  onUndo: () => void;
  onClose: () => void;
}) {
  const { draft, before } = menu;
  const valid = Boolean(draft.date && draft.start);
  const movedDay = draft.date !== before.date;
  const retimed = movedDay || draft.start !== before.start;
  const changed = retimed || draft.durationMin !== before.durationMin || draft.access !== before.access;
  const ends = valid ? addMinutes(draft.start, draft.durationMin) : "";
  const clashes = valid
    ? others.filter((other) => toMinutes(other.start) < toMinutes(draft.start) + draft.durationMin && toMinutes(draft.start) < toMinutes(other.start) + other.durationMin)
    : [];
  const subtitle = `${job.address}, ${job.city}`;
  const anchor = `[data-job="${job.id}"]`;

  if (menu.saved) {
    const when = `${longDay(draft.date)} at ${formatTime(draft.start)}`;
    const hasAgreement = agreement && agreement !== "void";
    // The same people the job drawer lists: each needs to hear about a new time.
    const people = [
      { person: client, role: "the client" },
      { person: agent, role: "the buyer's agent" },
      { person: listingAgent, role: "the listing agent" },
    ].flatMap(({ person, role }) => (person?.phone ? [{ person, role }] : []));

    return (
      <Popover
        anchor={anchor}
        onClose={onClose}
        title={client?.name ?? "Inspection"}
        subtitle={subtitle}
        footer={
          <>
            <Button className="flex-1" onClick={onClose}>
              Done
            </Button>
            <Button variant="outline" onClick={onUndo}>
              <Undo2 className="size-4" />
              Undo
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-3 rounded-2xl bg-tint-mint p-4">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#11794d] text-white">
            <Check className="size-4" strokeWidth={3} />
          </span>
          <p className="text-sm text-ink">
            <span className="block font-semibold">{retimed ? "Moved" : "Saved"}</span>
            {when}, about {hours(draft.durationMin)}.
          </p>
        </div>

        {retimed && people.length > 0 && (
          <div>
            <p className="text-[13px] font-semibold text-ink">Let them know</p>
            <p className="text-xs text-muted">Opens your own Messages app with the new time written out. Nothing is sent from the hub.</p>
            <div className="mt-2 grid gap-2">
              {people.map(({ person, role }) => (
                <a
                  key={person.id}
                  href={`sms:${person.phone.replace(/\D/g, "")}?&body=${encodeURIComponent(
                    `Hi ${person.name.split(" ")[0]}, this is ${business.name}. The inspection at ${job.address} is now ${when}. Reply here if that time does not work.`,
                  )}`}
                  className={btn("outline", "justify-start")}
                >
                  <MessageSquare className="size-4" />
                  Text {person.name.split(" ")[0]}
                  <span className="font-normal text-muted">{role}</span>
                </a>
              ))}
            </div>
          </div>
        )}

        {retimed && hasAgreement && (
          <div className="rounded-2xl bg-tint-peach p-4 text-sm text-ink/85">
            <p className="flex items-center gap-2 font-semibold text-ink">
              <FileSignature className="size-4" />
              The agreement shows the old time
            </p>
            <p className="mt-1">
              {agreement === "signed"
                ? `It was signed for ${longDay(before.date)} at ${formatTime(before.start)}.`
                : "Open it and tap Update from the inspection before the client signs."}
            </p>
            <Link href={`/hub/documents/${job.id}`} className={btn("soft", "mt-3 bg-white")}>
              Open the agreement
              <ArrowRight className="size-4" />
            </Link>
          </div>
        )}
      </Popover>
    );
  }

  return (
    <Popover
      anchor={anchor}
      onClose={onClose}
      title={client?.name ?? "Inspection"}
      subtitle={subtitle}
      footer={
        <>
          <Button className="flex-1" disabled={!valid || !changed} onClick={onSave}>
            {movedDay ? "Move inspection" : "Save changes"}
          </Button>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
        </>
      }
    >
      {movedDay && valid && (
        <p className="rounded-2xl bg-tint-blue px-4 py-3 text-sm text-navy">
          Moving from <span className="font-semibold">{formatDay(before.date, { weekday: "short", month: "short", day: "numeric" })}</span> to{" "}
          <span className="font-semibold">{formatDay(draft.date, { weekday: "short", month: "short", day: "numeric" })}</span>
        </p>
      )}

      <Field label="Day">
        <input type="date" value={draft.date} onChange={(event) => onChange({ date: event.target.value })} className={input} />
      </Field>

      {/* Not a <Field>: a label wrapped around the buttons would press the first one when its text is tapped. */}
      <div className="grid gap-1.5">
        <label htmlFor="adjust-start" className="text-[13px] font-semibold text-ink">
          Start time
        </label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChange({ start: addMinutes(draft.start || "09:00", -30) })}
            aria-label="Start 30 minutes earlier"
            className={btn("outline", "size-11 px-0")}
          >
            <Minus className="size-4" />
          </button>
          <input
            id="adjust-start"
            type="time"
            step={900}
            value={draft.start}
            onChange={(event) => onChange({ start: event.target.value })}
            className={cn(input, "text-center")}
          />
          <button
            type="button"
            onClick={() => onChange({ start: addMinutes(draft.start || "09:00", 30) })}
            aria-label="Start 30 minutes later"
            className={btn("outline", "size-11 px-0")}
          >
            <Plus className="size-4" />
          </button>
        </div>
        {valid && <span className="text-xs text-subtle">Ends about {formatTime(ends)}</span>}
      </div>

      <Field label="How long it takes">
        <select value={draft.durationMin} onChange={(event) => onChange({ durationMin: Number(event.target.value) })} className={input}>
          {[...new Set([...LENGTHS, draft.durationMin])]
            .sort((a, b) => a - b)
            .map((minutes) => (
              <option key={minutes} value={minutes}>
                {hours(minutes)}
              </option>
            ))}
        </select>
      </Field>

      <Field label="Getting in" hint="Lockbox code, who is meeting Andy, pets.">
        <input value={draft.access} onChange={(event) => onChange({ access: event.target.value })} placeholder="Access notes" className={input} />
      </Field>

      {clashes.length > 0 && (
        <p role="alert" className="flex items-start gap-2.5 rounded-2xl bg-tint-pink px-4 py-3 text-sm text-brand-600">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" />
          <span>
            <span className="font-semibold">Overlaps another job. </span>
            {clashes.map((other) => `${clientName(other.clientId)}, ${formatTime(other.start)} to ${formatTime(addMinutes(other.start, other.durationMin))}`).join("; ")}
          </span>
        </p>
      )}
      {valid && draft.date < todayISO() && !job.inspected && (
        <p className="flex items-start gap-2.5 rounded-2xl bg-tint-peach px-4 py-3 text-sm text-[#8a4b12]">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" />
          That day has already passed.
        </p>
      )}

      <Link href={`/hub/inspections?job=${job.id}`} className="flex items-center gap-1.5 text-sm font-semibold text-navy hover:underline">
        Open the full job
        <ArrowRight className="size-4" />
      </Link>
    </Popover>
  );
}
