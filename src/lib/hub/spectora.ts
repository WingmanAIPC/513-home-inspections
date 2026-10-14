import { serviceLabel } from "./derive";
import type { Contact, FindingAction, HubState, Inspection, Proposal, ReportFinding, SpectoraReport } from "./types";
import { addDays, formatTime, fromISODate, todayISO } from "@/lib/utils";

// Report notes that sit beside Spectora. Spectora has no public way to write a
// report, so this builds a clean copy Andy can paste in himself.

/** The systems a full home inspection walks, in the order they usually appear in a report. */
export const REPORT_AREAS = [
  "Roof",
  "Exterior",
  "Structure / foundation",
  "Electrical",
  "Plumbing",
  "Heating",
  "Cooling",
  "Interior",
  "Insulation / attic",
  "Appliances",
  "Garage",
] as const;

const AREA_HINTS: [RegExp, string][] = [
  [/shingle|roof|flashing|gutter|soffit/i, "Roof"],
  [/siding|grading|window well|exterior|downspout/i, "Exterior"],
  [/foundation|basement wall|crawl|structural|girder|joist/i, "Structure / foundation"],
  [/panel|breaker|electrical|gfci|outlet|wiring|conductor/i, "Electrical"],
  [/plumb|water heater|drain|supply line|drip leg|faucet|sump/i, "Plumbing"],
  [/furnace|heat pump|boiler|heating/i, "Heating"],
  [/air condition|cooling|condenser|\ba\/c\b/i, "Cooling"],
  [/attic|insulation/i, "Insulation / attic"],
  [/dishwasher|disposal|range|oven|appliance/i, "Appliances"],
  [/garage/i, "Garage"],
  [/window|door|floor|ceiling|drywall|interior/i, "Interior"],
];

const DEFECT = /crack|leak|curl|granule|double[- ]?tap(?:ped)?|missing|rust|damag|worn|drip leg|recommend|not work|failed|unsafe|exposed|stain|rot|gap|loose|corrod|displac|sediment|evaluat/i;

/** Turns a Plaud export or pasted note into plain lines. WebVTT cues lose their timestamps headers. */
export function plainTranscript(text: string) {
  const trimmed = text.replace(/^\uFEFF/, "").trim();
  if (!trimmed.startsWith("WEBVTT") && !trimmed.includes("-->")) return trimmed;
  return trimmed
    .split(/\n/)
    .map((line) => line.trim())
    .filter((line) => line && line !== "WEBVTT" && !line.includes("-->") && !/^\d+$/.test(line) && !line.startsWith("NOTE"))
    .join("\n");
}

/** Pulls likely findings out of a walkthrough transcript. A person still reviews them. */
export function notesFromTranscript(text: string): Omit<ReportFinding, "id">[] {
  const findings: Omit<ReportFinding, "id">[] = [];
  for (const raw of plainTranscript(text).split(/\n+/)) {
    const line = raw.trim();
    if (!line || !DEFECT.test(line)) continue;
    const stamp = line.match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s+/)?.[1];
    const body = line.replace(/^\d{1,2}:\d{2}(?::\d{2})?\s+/, "").trim();
    if (!body || /looks good|no notes|all trip|filter is clean|gutters are clear/i.test(body)) continue;
    const area = AREA_HINTS.find(([pattern]) => pattern.test(body))?.[1] ?? "General";
    const title = body.split(/[.!?]/)[0]!.trim().slice(0, 90);
    const action: FindingAction = /unsafe|shock|gas leak|carbon|double[- ]?tap(?:ped)?|exposed wire/i.test(body) ? "safety" : "repair";
    if (findings.some((item) => item.title.toLowerCase() === title.toLowerCase())) continue;
    findings.push({ area, title, note: body, photo: "", at: stamp, action });
    if (findings.length >= 12) break;
  }
  return findings;
}

export function blankReport(inspectionId: string): SpectoraReport {
  return { inspectionId, areas: [], findings: [], transcript: "", updatedAt: new Date().toISOString() };
}

/** Points a loose address or id at an inspection already on the books. */
export function matchInspection(jobs: Inspection[], hint?: { inspectionId?: string; address?: string }) {
  if (!hint) return undefined;
  if (hint.inspectionId && jobs.some((job) => job.id === hint.inspectionId)) return hint.inspectionId;
  const address = hint.address?.trim().toLowerCase();
  if (!address) return undefined;
  const street = address.split(",")[0]!.trim();
  return jobs.find((job) => {
    const own = job.address.toLowerCase();
    return address.includes(own) || own.includes(street);
  })?.id;
}

/** Jobs worth showing in the Spectora tool: this stretch of the calendar, plus anything with notes. */
export function spectoraJobs(state: Pick<HubState, "inspections" | "reports" | "proposals">) {
  const today = todayISO();
  const from = addDays(today, -3);
  const to = addDays(today, 14);
  const mentioned = new Set(
    state.proposals.flatMap((item) => {
      if (item.kind === "report") return [item.report.inspectionId];
      if (item.kind === "schedule") return [item.schedule.inspectionId];
      return [];
    }),
  );
  return state.inspections
    .filter(
      (job) =>
        (job.date >= from && job.date <= to && !job.reportSent) ||
        (job.inspected && !job.reportSent) ||
        state.reports.some((report) => report.inspectionId === job.id && report.findings.length > 0) ||
        mentioned.has(job.id),
    )
    .sort((a, b) => (a.date === b.date ? a.start.localeCompare(b.start) : a.date.localeCompare(b.date)));
}

const clock = (isoDate: string, hhmm: string) =>
  `${fromISODate(isoDate).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })} at ${formatTime(hhmm)}`;

/**
 * The text Andy pastes into the inspection in Spectora.
 * People and property come from the inspection; findings come from the report notes.
 */
export function spectoraExport(
  job: Inspection,
  people: { client?: Contact; agent?: Contact; listingAgent?: Contact },
  report: SpectoraReport,
) {
  const property = [
    job.propertyType,
    job.yearBuilt ? `built ${job.yearBuilt}` : "",
    job.sqft ? `${job.sqft.toLocaleString("en-US")} sq ft` : "",
    `${job.foundation.toLowerCase()} foundation`,
  ].filter(Boolean);
  const lines: string[] = [
    "SPECTORA REPORT NOTES",
    "513 Home Inspections",
    "",
    "PROPERTY",
    `${job.address}, ${job.city}, OH ${job.zip}`.replace(/OH OH/, "OH"),
    property.join(" · "),
    `${job.occupied ? "Occupied" : "Vacant"} · utilities ${job.utilitiesOn ? "on" : "off"}`,
    job.access ? `Access: ${job.access}` : "",
    `Inspection: ${clock(job.date, job.start)}`,
    `Services: ${job.services.map(serviceLabel).join(", ")}`,
  ];

  const person = (label: string, contact?: Contact, extra?: string) => {
    if (!contact) return;
    lines.push("", label, [contact.name, contact.company, contact.phone, contact.email].filter(Boolean).join(" · "));
    if (extra) lines.push(extra);
  };
  person("CLIENT", people.client);
  person(
    "BUYER'S AGENT",
    people.agent,
    people.agent ? (job.shareWithAgent ? "Client said this agent may receive the report." : "Do not send the report to this agent unless the client says yes.") : undefined,
  );
  person("LISTING AGENT", people.listingAgent);

  if (report.areas.length) {
    lines.push("", "AREAS WALKED", report.areas.join(", "));
  }
  if (job.notes) lines.push("", "CLIENT CONCERN", job.notes);

  lines.push("", report.findings.length ? "FINDINGS" : "FINDINGS", report.findings.length ? "" : "None recorded yet.");
  report.findings.forEach((finding, index) => {
    const action = finding.action === "safety" ? "Safety" : finding.action === "watch" ? "Keep an eye on it" : "Needs repair";
    lines.push(`${index + 1}. ${finding.area} — ${finding.title} (${action})`);
    lines.push(finding.note);
    if (finding.photo) lines.push(`Photo: ${finding.photo}`);
    if (finding.at) lines.push(`Voice note at ${finding.at}`);
    lines.push("");
  });

  if (report.transcript.trim()) {
    lines.push("VOICE NOTE", report.transcript.trim(), "");
  }

  lines.push("Paste this into the matching inspection in Spectora. This hub cannot write into Spectora.");
  return lines.filter((line, index, all) => line !== "" || all[index - 1] !== "").join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

export function proposalTarget(item: Proposal) {
  if (item.kind === "report") return { inspectionId: item.report.inspectionId, address: item.report.address };
  if (item.kind === "schedule") return { inspectionId: item.schedule.inspectionId, address: item.schedule.address };
  return undefined;
}

export const PROPOSAL_LABEL: Record<Proposal["kind"], string> = {
  lead: "New lead",
  contact: "New contact",
  schedule: "Schedule change",
  report: "Voice note",
};
