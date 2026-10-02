"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, Phone, Plus, Search } from "lucide-react";
import { Suspense, useMemo, useState, type FormEvent } from "react";
import { useHubState } from "@/components/hub/shell";
import { Avatar, btn, Button, Card, Chip, DetailRow, Drawer, Empty, Field, input, PageHeader, Segmented } from "@/components/hub/ui";
import { serviceLabels } from "@/lib/hub/derive";
import { hub } from "@/lib/hub/store";
import type { Contact, ContactType, Inspection } from "@/lib/hub/types";
import { cn, formatDay, money } from "@/lib/utils";

const TABS: { value: ContactType; label: string; blurb: string }[] = [
  { value: "client", label: "Clients", blurb: "Everyone you have inspected for, with their history." },
  { value: "agent", label: "Agents", blurb: "The real estate agents who send you work. Look after the top of this list." },
  { value: "trade", label: "Trade partners", blurb: "Pros you recommend when a client asks who can fix what Andy found." },
];
const PAGE = 24;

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

  // Jobs per contact, newest first, for both clients and referring agents.
  const jobsBy = useMemo(() => {
    const map = new Map<string, Inspection[]>();
    for (const job of [...state.inspections].sort((a, b) => b.date.localeCompare(a.date))) {
      for (const id of [job.clientId, job.agentId]) {
        if (id) map.set(id, [...(map.get(id) ?? []), job]);
      }
    }
    return map;
  }, [state.inspections]);

  const q = query.trim().toLowerCase();
  const list = state.contacts
    .filter((c) => c.type === tab)
    .filter((c) => !q || [c.name, c.company, c.city, c.specialty, c.phone].some((v) => v?.toLowerCase().includes(q)))
    .sort((a, b) =>
      tab === "agent"
        ? (jobsBy.get(b.id)?.length ?? 0) - (jobsBy.get(a.id)?.length ?? 0)
        : tab === "client"
          ? (jobsBy.get(b.id)?.[0]?.date ?? "").localeCompare(jobsBy.get(a.id)?.[0]?.date ?? "")
          : a.name.localeCompare(b.name),
    );
  const active = state.contacts.find((c) => c.id === openId) ?? null;
  const count = (type: ContactType) => state.contacts.filter((c) => c.type === type).length;

  return (
    <>
      <PageHeader title="Contacts" lead={TABS.find((t) => t.value === tab)!.blurb}>
        <Button onClick={() => setAdding(true)}>
          <Plus className="size-4" />
          Add contact
        </Button>
      </PageHeader>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Segmented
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

      {list.length === 0 ? (
        <div className="mt-3">
          <Empty title="No contacts found" body="Try a different search, or add one." />
        </div>
      ) : (
        <ul className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {list.slice(0, limit).map((contact) => {
            const jobs = jobsBy.get(contact.id) ?? [];
            return (
              <li key={contact.id}>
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
                      {contact.type === "agent" && (
                        <Chip className="bg-tint-blue text-navy">
                          {jobs.length} {jobs.length === 1 ? "referral" : "referrals"}
                        </Chip>
                      )}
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
      {list.length > limit && (
        <div className="mt-4 flex justify-center">
          <Button variant="soft" onClick={() => setLimit((n) => n + PAGE)}>
            Show more ({list.length - limit} left)
          </Button>
        </div>
      )}

      <ContactDrawer contact={active} jobs={active ? (jobsBy.get(active.id) ?? []) : []} onClose={() => setOpenId(null)} />
      <AddContactDrawer open={adding} type={tab} onClose={() => setAdding(false)} />
    </>
  );
}

function ContactDrawer({ contact, jobs, onClose }: { contact: Contact | null; jobs: Inspection[]; onClose: () => void }) {
  if (!contact) return <Drawer open={false} onClose={onClose} title="Contact">{null}</Drawer>;
  const total = jobs.reduce((sum, job) => sum + job.fee, 0);
  const typeLabel = contact.type === "client" ? "Client" : contact.type === "agent" ? "Agent" : "Trade partner";

  return (
    <Drawer open onClose={onClose} title={contact.name} subtitle={[typeLabel, contact.company, contact.specialty].filter(Boolean).join(" · ")}>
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

      <Card className="px-5 py-2">
        <dl className="divide-y divide-line">
          <DetailRow label="Phone">{contact.phone || "–"}</DetailRow>
          <DetailRow label="Email">{contact.email || "–"}</DetailRow>
          <DetailRow label="City">{contact.city || "–"}</DetailRow>
          {contact.type !== "trade" && (
            <DetailRow label={contact.type === "agent" ? "Referred" : "Inspections"}>
              {jobs.length} · {money(total)}
            </DetailRow>
          )}
        </dl>
      </Card>

      <Field label="Notes">
        <textarea
          key={contact.id}
          defaultValue={contact.notes}
          onBlur={(event) => hub.updateContact(contact.id, { notes: event.target.value })}
          rows={3}
          placeholder="How they like to be contacted, what they care about"
          className={cn(input, "h-auto py-3")}
        />
      </Field>

      {contact.type !== "trade" && (
        <div>
          <p className="text-[13px] font-semibold text-ink">{contact.type === "agent" ? "Referred inspections" : "History"}</p>
          {jobs.length === 0 ? (
            <p className="mt-2 text-sm text-muted">No inspections yet.</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {jobs.slice(0, 8).map((job) => (
                <li key={job.id}>
                  <Link href={`/hub/inspections?job=${job.id}`} className="block rounded-2xl border border-line bg-white p-3.5 transition hover:border-ink/20">
                    <span className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="font-semibold text-ink">
                        {job.address}, {job.city}
                      </span>
                      <span className="shrink-0 text-muted">{formatDay(job.date, { month: "short", day: "numeric" })}</span>
                    </span>
                    <span className="mt-0.5 block text-sm text-muted">{serviceLabels(job.services)}</span>
                  </Link>
                </li>
              ))}
              {jobs.length > 8 && <li className="text-sm text-muted">and {jobs.length - 8} earlier</li>}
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
