"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight, MapPin, Plus } from "lucide-react";
import { useState } from "react";
import { useHubState } from "@/components/hub/shell";
import { btn, Card, PageHeader } from "@/components/hub/ui";
import { byDateTime, serviceLabels, weekRange } from "@/lib/hub/derive";
import { useContactMap } from "@/lib/hub/store";
import { statusOf, type Inspection, type InspectionStatus } from "@/lib/hub/types";
import { addDays, cn, formatDay, formatTime, fromISODate, money, todayISO } from "@/lib/utils";

const cardTint: Record<InspectionStatus, string> = {
  scheduled: "bg-tint-peach",
  confirmed: "bg-tint-blue",
  inspected: "bg-tint-pink",
  delivered: "bg-tint-sand",
};

export default function SchedulePage() {
  const state = useHubState();
  const contacts = useContactMap(state);
  const today = todayISO();
  const [anchor, setAnchor] = useState(today);
  const [selected, setSelected] = useState(today);

  const week = weekRange(anchor);
  const jobsOn = (day: string) => state.inspections.filter((job) => job.date === day).sort(byDateTime);
  const weekJobs = state.inspections.filter((job) => job.date >= week.start && job.date <= week.end);
  const shift = (days: number) => {
    setAnchor((current) => addDays(current, days));
    setSelected((current) => addDays(current, days));
  };

  return (
    <>
      <PageHeader
        title="Weekly"
        accent="schedule"
        lead={`${formatDay(week.start)} to ${formatDay(week.end)} · ${weekJobs.length} inspections · ${money(weekJobs.reduce((sum, job) => sum + job.fee, 0))}`}
      >
        <div className="flex items-center gap-1 rounded-full bg-white p-1 shadow-soft">
          <button type="button" onClick={() => shift(-7)} aria-label="Previous week" className="grid size-8 place-items-center rounded-full hover:bg-tint-sand">
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setAnchor(today);
              setSelected(today);
            }}
            className="rounded-full px-3 py-1.5 text-sm font-semibold hover:bg-tint-sand"
          >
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

      {/* Week grid (laptop) */}
      <div className="hidden gap-2 xl:grid xl:grid-cols-7">
        {week.days.map((day) => {
          const jobs = jobsOn(day);
          const isToday = day === today;
          return (
            <section key={day} className={cn("min-h-[26rem] rounded-3xl p-2.5", isToday ? "bg-white ring-2 ring-ink" : "bg-white/60")}>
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
                {jobs.map((job) => (
                  <JobCard key={job.id} job={job} client={contacts.get(job.clientId)?.name} />
                ))}
                {jobs.length === 0 && <p className="px-1.5 pt-6 text-center text-xs text-subtle">Open</p>}
              </div>
            </section>
          );
        })}
      </div>

      {/* Day strip + list (phone and tablet) */}
      <div className="xl:hidden">
        <div className="grid grid-cols-7 gap-1.5">
          {week.days.map((day) => {
            const count = jobsOn(day).length;
            const active = day === selected;
            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelected(day)}
                aria-pressed={active}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-2xl py-2.5 transition",
                  active ? "bg-ink text-white" : day === today ? "bg-white text-ink ring-1 ring-ink" : "bg-white text-ink",
                )}
              >
                <span className={cn("text-[11px] font-medium", active ? "text-white/70" : "text-muted")}>
                  {formatDay(day, { weekday: "narrow" })}
                </span>
                <span className="text-base font-semibold">{fromISODate(day).getDate()}</span>
                <span className="flex h-1.5 gap-0.5">
                  {Array.from({ length: Math.min(count, 3) }, (_, i) => (
                    <span key={i} className={cn("size-1.5 rounded-full", active ? "bg-white" : "bg-brand")} />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
        <Card className="mt-3 p-4">
          <p className="text-sm font-semibold text-ink">
            {formatDay(selected, { weekday: "long", month: "long", day: "numeric" })}
          </p>
          <div className="mt-3 space-y-2">
            {jobsOn(selected).map((job) => (
              <JobCard key={job.id} job={job} client={contacts.get(job.clientId)?.name} />
            ))}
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

      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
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
    </>
  );
}

function JobCard({ job, client }: { job: Inspection; client?: string }) {
  return (
    <Link
      href={`/hub/inspections?job=${job.id}`}
      className={cn("block rounded-2xl p-3 transition hover:shadow-soft", cardTint[statusOf(job)])}
    >
      <p className="text-xs font-semibold text-ink/70">
        {formatTime(job.start)} · {job.durationMin / 60}h
      </p>
      <p className="mt-1 truncate text-sm font-semibold text-ink">{client}</p>
      <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-ink/70">
        <MapPin className="size-3 shrink-0" />
        {job.city}
      </p>
      <p className="mt-1.5 text-xs leading-snug text-ink/70">{serviceLabels(job.services)}</p>
    </Link>
  );
}
