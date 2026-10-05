"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  CalendarCheck,
  ChevronRight,
  CircleAlert,
  DollarSign,
  Inbox,
  MapPin,
  Percent,
  Plus,
  Star,
} from "lucide-react";
import { BarList, ColumnChart, Meter } from "@/components/hub/charts";
import { useHubState } from "@/components/hub/shell";
import { Avatar, btn, Card, Chip, PageHeader, StatusChip } from "@/components/hub/ui";
import { attentionItems, byDateTime, monthlyCounts, serviceLabel, sourceCounts, weekRange } from "@/lib/hub/derive";
import { hub, useContactMap } from "@/lib/hub/store";
import { STATUS_LABEL, statusOf } from "@/lib/hub/types";
import { addDays, cn, compactMoney, formatTime, money, relativeDay, timeAgo, todayISO } from "@/lib/utils";

const toneDot = { red: "bg-brand", amber: "bg-[#d98a1f]", blue: "bg-chart", green: "bg-[#1a9d63]" } as const;

export default function OverviewPage() {
  const state = useHubState();
  const contacts = useContactMap(state);
  const today = todayISO();

  const week = weekRange(today);
  const thisWeek = state.inspections.filter((job) => job.date >= week.start && job.date <= week.end);
  const weekDone = thisWeek.filter((job) => job.inspected).length;

  const months = monthlyCounts(state.inspections);
  const thisMonth = months.at(-1)!;
  const lastMonth = months.at(-2)!;

  const newLeads = state.leads.filter((lead) => lead.stage === "new");
  const oldestNew = newLeads.map((lead) => lead.createdAt).sort()[0];
  const decided = state.leads.filter((lead) => lead.stage === "booked" || lead.stage === "lost");
  const won = decided.filter((lead) => lead.stage === "booked").length;
  const openLeads = state.leads.length - decided.length;

  const todays = state.inspections.filter((job) => job.date === today).sort(byDateTime);
  const upcoming = state.inspections
    .filter((job) => job.date > today && job.date <= addDays(today, 7))
    .sort(byDateTime)
    .slice(0, 6);
  const attention = attentionItems(state, contacts);

  const since = addDays(today, -90);
  const agentCounts = new Map<string, number>();
  for (const job of state.inspections) {
    if (job.agentId && job.date >= since) agentCounts.set(job.agentId, (agentCounts.get(job.agentId) ?? 0) + 1);
  }
  const topAgents = [...agentCounts].sort((a, b) => b[1] - a[1]).slice(0, 4);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <>
      <PageHeader title={`${greeting},`} accent="Andy & Cheryl" lead="Here is where the business stands today.">
        <Link href="/hub/leads" className={btn("outline")}>
          <Inbox className="size-4" />
          Lead inbox
        </Link>
        <Link href="/hub/inspections/new" data-tour="new-inspection" className={btn("primary", "sm:hidden")}>
          <Plus className="size-4" />
          New inspection
        </Link>
      </PageHeader>

      {state.inspections.length === 0 && state.leads.length === 0 && state.contacts.length === 0 && (
        <div className="blueprint relative mb-3 overflow-hidden rounded-3xl bg-navy p-6 text-white sm:p-8">
          <h2 className="text-2xl font-semibold tracking-tight">
            Your hub is <span className="text-brand-300">ready.</span>
          </h2>
          <p className="mt-2 max-w-xl text-white/70">
            There is nothing in it yet. Add your first lead or inspection, or load example records to look around first.
            You can erase the examples in Settings whenever you like.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/hub/inspections/new" className={btn("brand")}>
              <Plus className="size-4" />
              New inspection
            </Link>
            {hub.remote && (
              <button type="button" onClick={() => hub.addSampleData()} className={btn("outline")}>
                Add sample data
              </button>
            )}
          </div>
        </div>
      )}

      {/* Headline numbers */}
      <div data-tour="overview-stats" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          tint="bg-tint-pink"
          icon={Inbox}
          label="Leads waiting"
          value={String(newLeads.length)}
          unit={newLeads.length === 1 ? "lead" : "leads"}
          href="/hub/leads"
          foot={oldestNew ? `Oldest came in ${timeAgo(oldestNew)}` : "Inbox is clear"}
          trail={`${openLeads} open in total`}
        />
        <StatTile
          tint="bg-tint-blue"
          icon={CalendarCheck}
          label="Inspections this week"
          value={String(thisWeek.length)}
          unit="jobs"
          href="/hub/schedule"
          foot="Completed so far"
          trail={`${weekDone}/${thisWeek.length}`}
          meter={{ value: weekDone, max: thisWeek.length }}
        />
        <StatTile
          tint="bg-tint-peach"
          icon={DollarSign}
          label="Booked this month"
          value={compactMoney(thisMonth.revenue)}
          href="/hub/inspections"
          foot={`${thisMonth.count} inspections`}
          trail={`Last month ${compactMoney(lastMonth.revenue)}`}
          meter={{ value: thisMonth.revenue, max: Math.max(lastMonth.revenue, thisMonth.revenue) }}
        />
        <StatTile
          tint="bg-white border border-line"
          icon={Percent}
          label="Lead to booked"
          value={decided.length ? `${Math.round((won / decided.length) * 100)}%` : "–"}
          href="/hub/leads"
          foot="Of leads with an outcome"
          trail={`${won} won · ${decided.length - won} lost`}
        />
      </div>

      <div className="mt-3 grid gap-3 xl:grid-cols-[1.35fr_1fr]">
        {/* Today */}
        <div data-tour="overview-today" className="blueprint relative overflow-hidden rounded-3xl bg-navy p-6 text-white sm:p-7">
          <div
            aria-hidden
            className="absolute -right-24 -top-28 size-80 rounded-full bg-[radial-gradient(closest-side,rgb(200_55_45/0.4),transparent)]"
          />
          <div className="relative flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-tight">Today&apos;s inspections</h2>
            <Link href="/hub/schedule" className="flex items-center gap-1 text-sm font-medium text-white/70 hover:text-white">
              Full schedule
              <ChevronRight className="size-4" />
            </Link>
          </div>
          {todays.length === 0 ? (
            <p className="relative mt-8 text-white/60">Nothing on the calendar today.</p>
          ) : (
            <ul className="relative mt-5 space-y-3">
              {todays.map((job) => {
                const client = contacts.get(job.clientId);
                const status = statusOf(job);
                return (
                  <li key={job.id}>
                    <Link
                      href={`/hub/inspections?job=${job.id}`}
                      className="grid gap-4 rounded-2xl bg-white/[0.07] p-4 transition hover:bg-white/[0.12] sm:grid-cols-[5.5rem_1fr_auto] sm:items-center"
                    >
                      <div>
                        <p className="text-xl font-semibold tracking-tight">{formatTime(job.start)}</p>
                        <p className="text-xs text-white/55">{Math.round(job.durationMin / 30) / 2} hrs</p>
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{client?.name}</p>
                        <p className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-white/65">
                          <MapPin className="size-3.5 shrink-0" />
                          {job.address}, {job.city}
                        </p>
                        <p className="mt-2 flex flex-wrap gap-1.5">
                          {job.services.map((slug) => (
                            <span key={slug} className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium">
                              {serviceLabel(slug)}
                            </span>
                          ))}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 sm:flex-col sm:items-end">
                        <StatusChip status={status} label={STATUS_LABEL[status]} />
                        {!job.paid && <Chip className="bg-white/10 text-white">Unpaid · {money(job.fee)}</Chip>}
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Needs attention */}
        <Card data-tour="overview-attention" className="p-6 sm:p-7">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-tight">Needs attention</h2>
            <Chip className="bg-tint-sand text-ink">{attention.length}</Chip>
          </div>
          {attention.length === 0 ? (
            <p className="mt-8 text-sm text-muted">All caught up. Nothing is waiting on you.</p>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {attention.slice(0, 6).map((item) => (
                <li key={item.id}>
                  <Link href={item.href} className="group flex items-start gap-3 py-3">
                    <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", toneDot[item.tone])} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-ink">{item.title}</span>
                      <span className="block truncate text-sm text-muted">{item.detail}</span>
                    </span>
                    <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-subtle transition group-hover:text-ink" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-3 grid gap-3 xl:grid-cols-[1.35fr_1fr]">
        <Card className="p-6 sm:p-7">
          <h2 className="text-lg font-semibold tracking-tight">Inspections per month</h2>
          <p className="mb-6 text-sm text-muted">Last six months, including {thisMonth.label} so far.</p>
          <ColumnChart
            caption="Inspections per month"
            unit="inspections"
            data={months.map((month) => ({ label: month.label, value: month.count, note: compactMoney(month.revenue) }))}
          />
        </Card>
        <Card className="p-6 sm:p-7">
          <h2 className="text-lg font-semibold tracking-tight">Where jobs come from</h2>
          <p className="mb-6 text-sm text-muted">Inspections by source, last 90 days.</p>
          <BarList caption="Inspections by lead source, last 90 days" unit="inspections" data={sourceCounts(state.inspections)} />
        </Card>
      </div>

      <div className="mt-3 grid gap-3 xl:grid-cols-[1.35fr_1fr]">
        <Card className="p-6 sm:p-7">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-tight">Coming up</h2>
            <Link href="/hub/inspections" className="flex items-center gap-1 text-sm font-medium text-muted hover:text-ink">
              All inspections
              <ChevronRight className="size-4" />
            </Link>
          </div>
          <ul className="mt-3 divide-y divide-line">
            {upcoming.map((job) => {
              const status = statusOf(job);
              return (
                <li key={job.id}>
                  <Link href={`/hub/inspections?job=${job.id}`} className="flex items-center gap-4 py-3.5">
                    <div className="w-20 shrink-0">
                      <p className="text-sm font-semibold text-ink">{relativeDay(job.date).replace(/,.*/, "")}</p>
                      <p className="text-xs text-muted">{formatTime(job.start)}</p>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">{contacts.get(job.clientId)?.name}</p>
                      <p className="truncate text-sm text-muted">
                        {job.city} · {job.services.map(serviceLabel).join(" + ")}
                      </p>
                    </div>
                    <StatusChip status={status} label={STATUS_LABEL[status]} />
                  </Link>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card className="p-6 sm:p-7">
          <h2 className="text-lg font-semibold tracking-tight">Top referring agents</h2>
          <p className="text-sm text-muted">Inspections referred, last 90 days.</p>
          <ul className="mt-4 space-y-3">
            {topAgents.map(([agentId, count], index) => {
              const agent = contacts.get(agentId);
              if (!agent) return null;
              return (
                <li key={agentId} className="flex items-center gap-3">
                  <Avatar name={agent.name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{agent.name}</p>
                    <p className="truncate text-xs text-muted">{agent.company}</p>
                  </div>
                  {index === 0 && <Star className="size-4 fill-[#f5a524] text-[#f5a524]" aria-label="Top referrer" />}
                  <span className="text-sm font-semibold tabular-nums text-ink">{count}</span>
                </li>
              );
            })}
          </ul>
          <Link href="/hub/contacts?tab=agent" className={btn("soft", "mt-5 w-full")}>
            Open agent list
          </Link>
        </Card>
      </div>

      {!hub.remote && (
        <p className="mt-6 flex items-center gap-2 text-xs text-subtle">
          <CircleAlert className="size-3.5" />
          Figures are calculated from the sample data in this browser.
        </p>
      )}
    </>
  );
}

function StatTile({
  tint,
  icon: Icon,
  label,
  value,
  unit,
  foot,
  trail,
  meter,
  href,
}: {
  tint: string;
  icon: typeof Inbox;
  label: string;
  value: string;
  unit?: string;
  foot: string;
  trail: string;
  meter?: { value: number; max: number };
  href: string;
}) {
  return (
    <Link href={href} className={cn("group block rounded-3xl p-5 transition hover:shadow-soft sm:p-6", tint)}>
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 text-sm font-semibold text-ink">
          <Icon className="size-4" />
          {label}
        </p>
        <ArrowUpRight className="size-4 text-ink/40 transition group-hover:text-ink" />
      </div>
      <p className="mt-5 flex items-baseline gap-1.5">
        <span className="text-[2.5rem] font-semibold leading-none tracking-tight text-ink">{value}</span>
        {unit && <span className="text-sm font-semibold text-ink/70">{unit}</span>}
      </p>
      <div className="mt-5 flex items-center justify-between gap-3 text-xs text-ink/65">
        <span className="truncate">{foot}</span>
        <span className="shrink-0 tabular-nums">{trail}</span>
      </div>
      {meter ? <Meter className="mt-2" label={foot} {...meter} /> : <div className="mt-2 h-1.5" />}
    </Link>
  );
}
