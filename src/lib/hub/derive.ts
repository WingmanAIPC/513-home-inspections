import { services } from "@/lib/site/services";
import { addDays, fromISODate, startOfWeek, todayISO } from "@/lib/utils";
import type { Contact, HubState, Inspection, IntakeDraft } from "./types";

const serviceBySlug = new Map(services.map((s) => [s.slug, s]));

export const serviceLabel = (slug: string) => serviceBySlug.get(slug)?.shortName ?? slug;
export const serviceLabels = (slugs: string[]) => slugs.map(serviceLabel).join(" + ");

export const byDateTime = (a: Inspection, b: Inspection) =>
  a.date === b.date ? a.start.localeCompare(b.start) : a.date.localeCompare(b.date);

export type Attention = { id: string; tone: "red" | "amber" | "blue" | "green"; title: string; detail: string; href: string };

/** The short list of things that will bite if nobody looks at them today. */
export function attentionItems(state: HubState, clients: Map<string, Contact>): Attention[] {
  const today = todayISO();
  const soon = addDays(today, 3);
  const items: Attention[] = [];
  const name = (job: Inspection) => clients.get(job.clientId)?.name ?? "Client";

  const fresh = state.leads.filter((lead) => lead.stage === "new");
  if (fresh.length) {
    items.push({
      id: "leads",
      tone: "red",
      title: `${fresh.length} new ${fresh.length === 1 ? "lead" : "leads"} waiting for a reply`,
      detail: fresh.map((lead) => lead.name).join(", "),
      href: "/hub/leads",
    });
  }
  for (const job of state.inspections) {
    if (job.inspected && !job.reportSent) {
      items.push({ id: `rep-${job.id}`, tone: "red", title: `Report due: ${name(job)}`, detail: `${job.address}, ${job.city}`, href: `/hub/inspections?job=${job.id}` });
    } else if (!job.inspected && job.date >= today && job.date <= soon && !job.agreementSigned) {
      items.push({ id: `agr-${job.id}`, tone: "amber", title: `Agreement not signed: ${name(job)}`, detail: `${job.address}, ${job.city}`, href: `/hub/inspections?job=${job.id}` });
    } else if (!job.inspected && job.date >= today && job.date <= addDays(today, 1) && !job.paid) {
      items.push({ id: `pay-${job.id}`, tone: "amber", title: `Payment pending: ${name(job)}`, detail: `${job.address}, ${job.city}`, href: `/hub/inspections?job=${job.id}` });
    }
  }
  const reviews = state.inspections.filter((job) => job.reportSent && !job.reviewRequested && job.date >= addDays(today, -10));
  if (reviews.length) {
    items.push({
      id: "reviews",
      tone: "blue",
      title: `${reviews.length} recent ${reviews.length === 1 ? "client has" : "clients have"} not been asked for a review`,
      detail: reviews.slice(0, 3).map(name).join(", ") + (reviews.length > 3 ? ` and ${reviews.length - 3} more` : ""),
      href: "/hub/inspections?filter=review",
    });
  }
  return items;
}

/** Inspection counts for the last `count` calendar months, oldest first. */
export function monthlyCounts(inspections: Inspection[], count = 6) {
  const now = fromISODate(todayISO());
  return Array.from({ length: count }, (_, i) => {
    const month = new Date(now.getFullYear(), now.getMonth() - (count - 1 - i), 1);
    const key = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`;
    const jobs = inspections.filter((job) => job.date.startsWith(key));
    return {
      key,
      label: month.toLocaleDateString("en-US", { month: "short" }),
      count: jobs.length,
      revenue: jobs.reduce((sum, job) => sum + job.fee, 0),
    };
  });
}

export function sourceCounts(inspections: Inspection[], sinceDays = 90) {
  const since = addDays(todayISO(), -sinceDays);
  const counts = new Map<string, number>();
  for (const job of inspections) {
    if (job.date >= since) counts.set(job.source, (counts.get(job.source) ?? 0) + 1);
  }
  return [...counts].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
}

export function weekRange(anchor = todayISO()) {
  const start = startOfWeek(anchor);
  return { start, end: addDays(start, 6), days: Array.from({ length: 7 }, (_, i) => addDays(start, i)) };
}

export const emptyIntake = (): IntakeDraft => ({
  clientName: "",
  clientPhone: "",
  clientEmail: "",
  agentName: "",
  agentCompany: "",
  agentPhone: "",
  address: "",
  city: "",
  zip: "",
  propertyType: "Single family",
  yearBuilt: "",
  sqft: "",
  foundation: "Unknown",
  occupied: true,
  utilitiesOn: true,
  access: "",
  services: ["residential-home-inspection"],
  date: "",
  start: "09:00",
  notes: "",
});

/** Plain-text job summary formatted for pasting into Spectora (or a text to Andy). */
export function handoffText(job: Inspection, client?: Contact, agent?: Contact) {
  const property = [
    job.propertyType,
    job.yearBuilt ? `built ${job.yearBuilt}` : "",
    job.sqft ? `${job.sqft.toLocaleString()} sq ft` : "",
    `${job.foundation.toLowerCase()} foundation`,
  ];
  const when = fromISODate(job.date).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  const sections: string[][] = [
    ["INSPECTION ORDER", `Date: ${when} at ${job.start}`, `Services: ${job.services.map(serviceLabel).join(", ")}`, `Fee: $${job.fee}`],
    [
      "PROPERTY",
      `${job.address}, ${job.city}, OH ${job.zip}`.trim(),
      property.filter(Boolean).join(" · "),
      `${job.occupied ? "Occupied" : "Vacant"} · utilities ${job.utilitiesOn ? "on" : "OFF"}`,
      job.access ? `Access: ${job.access}` : "",
    ],
    client ? ["CLIENT", [client.name, client.phone, client.email].filter(Boolean).join(" · ")] : [],
    agent ? ["AGENT", [agent.name, agent.company, agent.phone].filter(Boolean).join(" · ")] : [],
    job.notes ? ["NOTES", job.notes] : [],
  ];
  return sections
    .filter((section) => section.length)
    .map((section) => section.filter(Boolean).join("\n"))
    .join("\n\n");
}

/**
 * A plain-text snapshot of the week for pasting into Grok, Claude or ChatGPT.
 * It deliberately leaves out surnames, phone numbers, emails, street addresses
 * and free-text messages, so nothing identifying leaves the hub by accident.
 */
export function weeklyBrief(state: HubState, contacts: Map<string, Contact>) {
  const today = todayISO();
  const week = weekRange(today);
  const jobs = state.inspections.filter((job) => job.date >= week.start && job.date <= week.end).sort(byDateTime);
  const months = monthlyCounts(state.inspections, 3);
  const open = state.leads.filter((lead) => lead.stage !== "booked" && lead.stage !== "lost");
  const first = (id: string) => contacts.get(id)?.name.split(" ")[0] ?? "Client";

  return [
    `513 HOME INSPECTIONS: WEEKLY BRIEF (${week.start} to ${week.end})`,
    ``,
    `This week's inspections (${jobs.length}):`,
    ...jobs.map((job) => `- ${job.date} ${job.start}, ${job.city}: ${serviceLabels(job.services)} for ${first(job.clientId)} ($${job.fee}, source: ${job.source}${job.agreementSigned ? "" : ", agreement NOT signed"}${job.paid ? "" : ", unpaid"})`),
    ``,
    `Open leads (${open.length}):`,
    ...open.map((lead) => `- ${lead.name.split(" ")[0]} in ${lead.city || "unknown city"}, stage ${lead.stage}, via ${lead.source}: wants ${serviceLabels(lead.services) || "unspecified"}`),
    ``,
    `Last three months:`,
    ...months.map((month) => `- ${month.label}: ${month.count} inspections, $${month.revenue}`),
    ``,
    `Jobs by source, last 90 days:`,
    ...sourceCounts(state.inspections).map((source) => `- ${source.label}: ${source.value}`),
  ].join("\n");
}
