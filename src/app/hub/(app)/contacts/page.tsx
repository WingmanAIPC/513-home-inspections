"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Handshake, KeyRound, Mail, Phone, Plus, Search, Star } from "lucide-react";
import { Suspense, useMemo, useState, type FormEvent } from "react";
import { DraftPanel } from "@/components/hub/ai-draft";
import { useHubState } from "@/components/hub/shell";
import { Avatar, btn, Button, Card, Chip, DetailRow, Drawer, Empty, Field, input, PageHeader, Segmented } from "@/components/hub/ui";
import { agentStats, serviceLabels, TIER_LABEL, type AgentStats, type AgentTier } from "@/lib/hub/derive";
import { hub } from "@/lib/hub/store";
import type { Contact, ContactType, Inspection } from "@/lib/hub/types";
import { addDays, cn, compactMoney, formatDay, money, todayISO } from "@/lib/utils";

const TABS: { value: ContactType; label: string; blurb: string }[] = [
  { value: "client", label: "Clients", blurb: "Everyone you have inspected for, with their history." },
  { value: "agent", label: "Agents", blurb: "The real estate agents behind your referrals, and how each relationship is doing." },
  { value: "trade", label: "Trade partners", blurb: "Pros you recommend when a client asks who can fix what Andy found." },
];
const PAGE = 24;

const tierStyle: Record<AgentTier, string> = {
  top: "bg-navy text-white",
  active: "bg-tint-mint text-[#11603f]",
  new: "bg-tint-blue text-navy",
  quiet: "bg-tint-peach text-[#8a4b12]",
  none: "bg-tint-sand text-muted",
};

const sinceLabel = (days?: number) =>
  days === undefined ? "No referrals yet" : days === 0 ? "Referred a job this week" : days < 8 ? "Last referral this week" : `Last referral ${days} days ago`;

export default function ContactsPage() {
  return (
    <Suspense>
      <Contacts />
    </Suspense>
  );
}

function Contacts() {
  const state = useHubState();
  const router = useRouter();
  const params = useSearchParams();
  const tab = (TABS.find((t) => t.value === params.get("tab"))?.value ?? "client") as ContactType;
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  // Jobs per client, newest first.
  const jobsBy = useMemo(() => {
    const map = new Map<string, Inspection[]>();
    for (const job of [...state.inspections].sort((a, b) => b.date.localeCompare(a.date))) {
      map.set(job.clientId, [...(map.get(job.clientId) ?? []), job]);
    }
    return map;
  }, [state.inspections]);
  const agents = useMemo(() => agentStats(state), [state]);
  const statsFor = (id: string) => agents.find((row) => row.agent.id === id);

  const q = query.trim().toLowerCase();
  const matches = (c: Contact) => !q || [c.name, c.company, c.city, c.specialty, c.phone].some((v) => v?.toLowerCase().includes(q));
  const list = state.contacts
    .filter((c) => c.type === tab && matches(c))
    .sort((a, b) =>
      tab === "client"
        ? (jobsBy.get(b.id)?.[0]?.date ?? "").localeCompare(jobsBy.get(a.id)?.[0]?.date ?? "")
        : a.name.localeCompare(b.name),
    );
  const agentRows = agents.filter((row) => matches(row.agent));
  const active = state.contacts.find((c) => c.id === openId) ?? null;
  const count = (type: ContactType) => state.contacts.filter((c) => c.type === type).length;

  return (
    <>
      <PageHeader title="Your" accent="people" lead={TABS.find((t) => t.value === tab)!.blurb}>
        <Button data-tour="contacts-add" onClick={() => setAdding(true)}>
          <Plus className="size-4" />
          Add contact
        </Button>
      </PageHeader>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Segmented
          data-tour="contacts-tabs"
          value={tab}
          onChange={(next) => {
            setLimit(PAGE);
            router.replace(`/hub/contacts?tab=${next}`, { scroll: false });
          }}
          options={TABS.map((t) => ({ value: t.value, label: t.label, count: count(t.value) }))}
        />
        <label className="relative block sm:w-72">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-subtle" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, company or city"
            aria-label="Search contacts"
            className={cn(input, "rounded-full pl-11")}
          />
        </label>
      </div>

      {tab === "agent" ? (
        <AgentBoard rows={agentRows} all={agents} inspections={state.inspections} onOpen={setOpenId} />
      ) : list.length === 0 ? (
        <div className="mt-3">
          <Empty title="No contacts found" body="Try a different search, or add one." />
        </div>
      ) : (
        <ul className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {list.slice(0, limit).map((contact, index) => {
            const jobs = jobsBy.get(contact.id) ?? [];
            return (
              <li key={contact.id} data-tour={index === 0 ? "contact-card" : undefined}>
                <button
                  type="button"
                  onClick={() => setOpenId(contact.id)}
                  className="flex h-full w-full items-start gap-3 rounded-3xl border border-line bg-white p-4 text-left transition hover:border-ink/20 hover:shadow-soft"
                >
                  <Avatar name={contact.name} className="size-11 text-sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-ink">{contact.name}</span>
                    <span className="block truncate text-sm text-muted">
                      {contact.type === "client" ? contact.city : contact.company}
                    </span>
                    <span className="mt-2.5 flex flex-wrap gap-1.5">
                      {contact.type === "trade" && <Chip className="bg-tint-peach text-[#8a4b12]">{contact.specialty}</Chip>}
                      {contact.type === "client" && jobs[0] && (
                        <Chip className="bg-tint-sand text-ink/80">{formatDay(jobs[0].date, { month: "short", day: "numeric", year: "numeric" })}</Chip>
                      )}
                      {contact.type === "client" && jobs.length > 1 && <Chip className="bg-tint-mint text-[#11603f]">Repeat client</Chip>}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {tab !== "agent" && list.length > limit && (
        <div className="mt-4 flex justify-center">
          <Button variant="soft" onClick={() => setLimit((n) => n + PAGE)}>
            Show more ({list.length - limit} left)
          </Button>
        </div>
      )}

      <ContactDrawer
        contact={active}
        jobs={active ? (jobsBy.get(active.id) ?? []) : []}
        stats={active ? statsFor(active.id) : undefined}
        onClose={() => setOpenId(null)}
      />
      <AddContactDrawer open={adding} type={tab} onClose={() => setAdding(false)} />
    </>
  );
}

/** The Agents tab: relationship health first, then every agent ranked by recent referrals. */
function AgentBoard({
  rows,
  all,
  inspections,
  onOpen,
}: {
  rows: AgentStats[];
  all: AgentStats[];
  inspections: Inspection[];
  onOpen: (id: string) => void;
}) {
  const since = addDays(todayISO(), -90);
  const recent = inspections.filter((job) => job.date >= since);
  const viaAgents = recent.filter((job) => job.agentId).length;
  const share = recent.length ? Math.round((viaAgents / recent.length) * 100) : 0;
  const quiet = all.filter((row) => row.tier === "quiet").length;
  const sending = all.filter((row) => row.last90 > 0).length;
  const max = Math.max(...all.map((row) => row.last90), 1);

  return (
    <>
      <div className="blueprint relative mt-3 overflow-hidden rounded-3xl bg-navy p-6 text-white sm:p-7">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-32 size-80 rounded-full bg-[radial-gradient(closest-side,rgb(200_55_45/0.45),transparent)]"
        />
        <div className="relative grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              Agents are your <span className="text-brand-300">referral engine.</span>
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li className="flex gap-3">
                <Handshake className="mt-0.5 size-4 shrink-0 text-white" />
                <span>
                  <strong className="font-semibold text-white">Buyer&apos;s agent:</strong> recommends you to the client and
                  usually receives the report.
                </span>
              </li>
              <li className="flex gap-3">
                <KeyRound className="mt-0.5 size-4 shrink-0 text-white" />
                <span>
                  <strong className="font-semibold text-white">Listing agent:</strong> represents the seller and arranges
                  access to the home.
                </span>
              </li>
            </ul>
          </div>
          <dl className="grid grid-cols-3 gap-2">
            {[
              [`${share}%`, "of jobs came through agents (90 days)"],
              [String(sending), "agents sent work in the last 90 days"],
              [String(quiet), quiet === 1 ? "agent has gone quiet" : "agents have gone quiet"],
            ].map(([value, label]) => (
              <div key={label} className="rounded-2xl bg-white/[0.08] p-4">
                <dd className="text-3xl font-semibold tracking-tight">{value}</dd>
                <dt className="mt-1 text-xs leading-snug text-white/65">{label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="mt-3">
          <Empty title="No agents found" body="Try a different search, or add one." />
        </div>
      ) : (
        <ul className="mt-3 grid gap-2 lg:grid-cols-2">
          {rows.map((row, index) => (
            <li key={row.agent.id} data-tour={index === 0 ? "contact-card" : undefined}>
              <button
                type="button"
                onClick={() => onOpen(row.agent.id)}
                className="block h-full w-full rounded-3xl border border-line bg-white p-5 text-left transition hover:border-ink/20 hover:shadow-soft"
              >
                <div className="flex items-start gap-3">
                  <Avatar name={row.agent.name} className="size-11 text-sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink">{row.agent.name}</p>
                    <p className="truncate text-sm text-muted">{row.agent.company}</p>
                  </div>
                  <Chip className={tierStyle[row.tier]}>
                    {row.tier === "top" && <Star className="size-3 fill-current" />}
                    {TIER_LABEL[row.tier]}
                  </Chip>
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-muted">
                    <span className="text-xl font-semibold tabular-nums text-ink">{row.last90}</span> in 90 days
                  </span>
                  <span className="tabular-nums text-muted">{compactMoney(row.revenue90)} referred</span>
                </div>
                <div className="mt-2 h-2">
                  <div className="h-full min-w-1 rounded-r-[4px] bg-chart" style={{ width: `${(row.last90 / max) * 100}%` }} />
                </div>
                <p className="mt-3 text-xs text-subtle">
                  {sinceLabel(row.daysSince)}
                  {row.listed.length > 0 && ` · listing agent on ${row.listed.length}`}
                </p>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function ContactDrawer({
  contact,
  jobs,
  stats,
  onClose,
}: {
  contact: Contact | null;
  jobs: Inspection[];
  stats?: AgentStats;
  onClose: () => void;
}) {
  if (!contact) return <Drawer open={false} onClose={onClose} title="Contact">{null}</Drawer>;
  const typeLabel = contact.type === "client" ? "Client" : contact.type === "agent" ? "Agent" : "Trade partner";
  const latest = stats?.referred[0];
  const thankable = latest && stats!.daysSince !== undefined && stats!.daysSince <= 14;

  // For an agent, list referred and listed jobs together, each tagged with the role they played.
  const history: { job: Inspection; role?: string }[] = stats
    ? [
        ...stats.referred.map((job) => ({ job, role: "Buyer's agent" })),
        ...stats.listed.map((job) => ({ job, role: "Listing agent" })),
      ].sort((a, b) => b.job.date.localeCompare(a.job.date))
    : jobs.map((job) => ({ job }));

  return (
    <Drawer
      open
      onClose={onClose}
      title={contact.name}
      subtitle={
        <span className="flex flex-wrap items-center gap-2">
          {stats && <Chip className={tierStyle[stats.tier]}>{TIER_LABEL[stats.tier]}</Chip>}
          {[typeLabel, contact.company, contact.specialty].filter(Boolean).join(" · ")}
        </span>
      }
    >
      <div className="grid grid-cols-2 gap-2">
        <a href={`tel:${contact.phone.replace(/\D/g, "")}`} className={btn("outline")}>
          <Phone className="size-4" />
          Call
        </a>
        <a href={contact.email ? `mailto:${contact.email}` : undefined} className={btn("outline", !contact.email ? "pointer-events-none opacity-50" : undefined)}>
          <Mail className="size-4" />
          Email
        </a>
      </div>

      {stats && (
        <dl className="grid grid-cols-2 gap-2">
          {[
            [String(stats.referred.length), "jobs referred, all time"],
            [String(stats.last90), "in the last 90 days"],
            [money(stats.revenueAll), "in fees from their referrals"],
            [String(stats.listed.length), "jobs as the listing agent"],
          ].map(([value, label]) => (
            <div key={label} className="rounded-2xl border border-line bg-white p-4">
              <dd className="text-2xl font-semibold tracking-tight text-ink">{value}</dd>
              <dt className="mt-0.5 text-xs text-muted">{label}</dt>
            </div>
          ))}
        </dl>
      )}

      {stats && stats.referred.length > 0 && (
        <DraftPanel
          key={`${contact.id}-${thankable ? "thanks" : "checkin"}`}
          kind={thankable ? "agent-thanks" : "agent-check-in"}
          label={thankable ? "Thank them for the latest referral" : "Send a friendly check-in"}
          phone={contact.phone}
          email={contact.email}
          details={{
            name: contact.name,
            brokerage: contact.company ?? "",
            "how they like to work": contact.notes,
            ...(thankable
              ? { status: latest.reportSent ? "Their client's inspection is complete and the report has been delivered" : "Their client's inspection is on the schedule" }
              : { "last referral": sinceLabel(stats.daysSince), "jobs referred so far": String(stats.referred.length) }),
          }}
        />
      )}

      <Card className="px-5 py-2">
        <dl className="divide-y divide-line">
          <DetailRow label="Phone">{contact.phone || "–"}</DetailRow>
          <DetailRow label="Email">{contact.email || "–"}</DetailRow>
          <DetailRow label="City">{contact.city || "–"}</DetailRow>
          {contact.type === "client" && (
            <DetailRow label="Inspections">
              {jobs.length} · {money(jobs.reduce((sum, job) => sum + job.fee, 0))}
            </DetailRow>
          )}
          {stats && <DetailRow label="Last referral">{stats.lastDate ? formatDay(stats.lastDate, { month: "short", day: "numeric", year: "numeric" }) : "–"}</DetailRow>}
        </dl>
      </Card>

      <Field label={contact.type === "agent" ? "How they like to work" : "Notes"}>
        <textarea
          key={contact.id}
          defaultValue={contact.notes}
          onBlur={(event) => hub.updateContact(contact.id, { notes: event.target.value })}
          rows={3}
          placeholder={
            contact.type === "agent"
              ? "Text or call, add-ons they expect, who gets the report"
              : "How they like to be contacted, what they care about"
          }
          className={cn(input, "h-auto py-3")}
        />
      </Field>

      {contact.type !== "trade" && (
        <div>
          <p className="text-[13px] font-semibold text-ink">{contact.type === "agent" ? "Jobs with this agent" : "History"}</p>
          {history.length === 0 ? (
            <p className="mt-2 text-sm text-muted">No inspections yet.</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {history.slice(0, 8).map(({ job, role }) => (
                <li key={`${job.id}-${role}`}>
                  <Link href={`/hub/inspections?job=${job.id}`} className="block rounded-2xl border border-line bg-white p-3.5 transition hover:border-ink/20">
                    <span className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="font-semibold text-ink">
                        {job.address}, {job.city}
                      </span>
                      <span className="shrink-0 text-muted">{formatDay(job.date, { month: "short", day: "numeric" })}</span>
                    </span>
                    <span className="mt-0.5 block text-sm text-muted">
                      {role ? `${role} · ` : ""}
                      {serviceLabels(job.services)}
                    </span>
                  </Link>
                </li>
              ))}
              {history.length > 8 && <li className="text-sm text-muted">and {history.length - 8} earlier</li>}
            </ul>
          )}
        </div>
      )}
    </Drawer>
  );
}

function AddContactDrawer({ open, type, onClose }: { open: boolean; type: ContactType; onClose: () => void }) {
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    hub.addContact({
      type: text("type") as ContactType,
      name: text("name"),
      company: text("company") || undefined,
      specialty: text("specialty") || undefined,
      phone: text("phone"),
      email: text("email"),
      city: text("city"),
      notes: text("notes"),
    });
    onClose();
  }

  return (
    <Drawer open={open} onClose={onClose} title="Add a contact">
      <form key={type} onSubmit={onSubmit} className="grid gap-4">
        <Field label="Type">
          <select name="type" defaultValue={type} className={input}>
            <option value="client">Client</option>
            <option value="agent">Agent</option>
            <option value="trade">Trade partner</option>
          </select>
        </Field>
        <Field label="Name">
          <input name="name" required className={input} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Company or brokerage">
            <input name="company" className={input} placeholder="Optional" />
          </Field>
          <Field label="Trade" hint="Trade partners only">
            <input name="specialty" className={input} placeholder="Roofing, HVAC…" />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Phone">
            <input name="phone" type="tel" inputMode="tel" className={input} />
          </Field>
          <Field label="City">
            <input name="city" className={input} />
          </Field>
        </div>
        <Field label="Email">
          <input name="email" type="email" className={input} />
        </Field>
        <Field label="Notes">
          <textarea name="notes" rows={3} className={cn(input, "h-auto py-3")} />
        </Field>
        <Button type="submit" className="h-12">
          Save contact
        </Button>
      </form>
    </Drawer>
  );
}
