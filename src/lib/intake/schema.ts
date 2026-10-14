import "server-only";
import { z } from "zod";
import { services } from "@/lib/site/services";
import { notesFromTranscript, plainTranscript } from "@/lib/hub/spectora";
import { FINDING_ACTIONS, LEAD_SOURCES, type FindingAction, type Proposal, type ReportFinding } from "@/lib/hub/types";
import { newId } from "@/lib/utils";

// Shapes accepted by the Plaud webhook and the assistant endpoint.
// Both become the same "waiting for a yes" items the Documents tab reviews.

const SLUGS = new Set(services.map((service) => service.slug));

const FindingInput = z.object({
  area: z.string().trim().min(2).max(80),
  title: z.string().trim().min(2).max(160),
  note: z.string().trim().min(2).max(2000),
  photo: z.string().trim().max(200).optional(),
  at: z.string().trim().max(20).optional(),
  action: z.enum(FINDING_ACTIONS).optional(),
});

const LeadInput = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(40),
  email: z.union([z.literal(""), z.email().max(200)]).default(""),
  source: z.enum(LEAD_SOURCES).default("Phone call"),
  services: z.array(z.string().trim().max(80)).max(12).default([]),
  address: z.string().trim().max(200).default(""),
  city: z.string().trim().max(80).default(""),
  message: z.string().trim().max(4000).default(""),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  agentName: z.string().trim().max(120).optional(),
  notes: z.string().trim().max(4000).default(""),
  stage: z.enum(["new", "contacted", "quoted", "booked", "lost"]).default("new"),
});

const ContactInput = z.object({
  type: z.enum(["client", "agent", "trade"]),
  name: z.string().trim().min(2).max(120),
  company: z.string().trim().max(160).optional(),
  specialty: z.string().trim().max(80).optional(),
  phone: z.string().trim().max(40).default(""),
  email: z.union([z.literal(""), z.email().max(200)]).default(""),
  city: z.string().trim().max(80).default(""),
  notes: z.string().trim().max(2000).default(""),
});

const ScheduleInput = z.object({
  inspectionId: z.string().trim().max(80).optional(),
  address: z.string().trim().max(200).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  start: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  durationMin: z.number().int().min(30).max(480).optional(),
  access: z.string().trim().max(500).optional(),
});

const ReportInput = z.object({
  inspectionId: z.string().trim().max(80).optional(),
  address: z.string().trim().max(200).optional(),
  transcript: z.string().trim().max(80_000).optional(),
  areas: z.array(z.string().trim().min(2).max(80)).max(20).optional(),
  findings: z.array(FindingInput).max(40).optional(),
});

const Item = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("lead"),
    summary: z.string().trim().min(3).max(240),
    lead: LeadInput,
  }),
  z.object({
    kind: z.literal("contact"),
    summary: z.string().trim().min(3).max(240),
    contact: ContactInput,
  }),
  z.object({
    kind: z.literal("schedule"),
    summary: z.string().trim().min(3).max(240),
    schedule: ScheduleInput,
  }),
  z.object({
    kind: z.literal("report"),
    summary: z.string().trim().min(3).max(240),
    report: ReportInput,
  }),
]);

export const AssistantBody = z.object({
  items: z.array(Item).min(1).max(20),
}).superRefine((body, ctx) => {
  body.items.forEach((item, index) => {
    if (item.kind === "schedule") {
      if (!item.schedule.inspectionId && !item.schedule.address) {
        ctx.addIssue({ code: "custom", message: "Include the inspection id or the street address.", path: ["items", index, "schedule"] });
      }
      if (!item.schedule.date && !item.schedule.start && !item.schedule.durationMin && !item.schedule.access) {
        ctx.addIssue({ code: "custom", message: "Include the new date, time, length, or access note.", path: ["items", index, "schedule"] });
      }
    }
    if (item.kind === "report") {
      const hasTranscript = (item.report.transcript?.trim().length ?? 0) >= 20;
      if (!hasTranscript && !item.report.findings?.length) {
        ctx.addIssue({ code: "custom", message: "Include a transcript or at least one finding.", path: ["items", index, "report"] });
      }
    }
  });
});

export const PlaudBody = z.object({
  title: z.string().trim().max(200).optional(),
  transcript: z.string().trim().min(20).max(80_000),
  recordedAt: z.string().trim().max(40).optional(),
  inspectionId: z.string().trim().max(80).optional(),
  address: z.string().trim().max(200).optional(),
});

const cleanFinding = (finding: z.infer<typeof FindingInput>, actionFallback: FindingAction = "repair"): Omit<ReportFinding, "id"> => ({
  area: finding.area,
  title: finding.title,
  note: finding.note,
  photo: finding.photo ?? "",
  at: finding.at,
  action: finding.action ?? actionFallback,
});

const FIELD_LABEL: Record<string, string> = {
  name: "the name",
  phone: "the phone number",
  email: "the email",
  transcript: "the transcript",
  summary: "the summary",
  title: "the title",
  note: "the note",
  address: "the address",
  start: "the time",
  date: "the date",
};

/** Turns a validation failure into a sentence a person can act on. */
export function intakeIssue(error: z.ZodError) {
  const issue = error.issues[0];
  if (!issue) return "That could not be read.";
  if (!/too small|too big|invalid/i.test(issue.message)) return issue.message;
  const key = String(issue.path.at(-1) ?? "");
  const label = FIELD_LABEL[key] ?? "one of the fields";
  return `Check ${label} and try again.`;
}

export function proposalsFromAssistant(items: z.infer<typeof AssistantBody>["items"], source: Proposal["source"] = "assistant"): Proposal[] {
  const now = new Date().toISOString();
  return items.map((item) => {
    const base = { id: newId("ib"), createdAt: now, source, summary: item.summary };
    if (item.kind === "lead") {
      const servicesKept = item.lead.services.filter((slug) => SLUGS.has(slug));
      return { ...base, kind: "lead", lead: { ...item.lead, services: servicesKept } };
    }
    if (item.kind === "contact") return { ...base, kind: "contact", contact: item.contact };
    if (item.kind === "schedule") return { ...base, kind: "schedule", schedule: item.schedule };
    const findings = (item.report.findings ?? []).map((finding) => cleanFinding(finding));
    const transcript = item.report.transcript ? plainTranscript(item.report.transcript) : undefined;
    return {
      ...base,
      kind: "report",
      report: {
        inspectionId: item.report.inspectionId,
        address: item.report.address,
        transcript,
        areas: item.report.areas,
        findings,
      },
    };
  });
}

/** A Plaud export becomes one voice-note item. Findings are suggested; a person still says yes. */
export function proposalFromPlaud(input: z.infer<typeof PlaudBody>): Proposal {
  const transcript = plainTranscript(input.transcript);
  const findings = notesFromTranscript(transcript);
  const where = input.address || input.title;
  return {
    id: newId("ib"),
    createdAt: input.recordedAt && !Number.isNaN(Date.parse(input.recordedAt)) ? new Date(input.recordedAt).toISOString() : new Date().toISOString(),
    source: "plaud",
    kind: "report",
    summary: where ? `Voice note for ${where}` : "Voice note from Plaud",
    report: {
      inspectionId: input.inspectionId,
      address: input.address,
      transcript,
      areas: [...new Set(findings.map((finding) => finding.area))],
      findings,
    },
  };
}
