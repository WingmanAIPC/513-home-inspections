import { contextFor, mergeTemplates, buildDoc, type Doc, type Template, type TemplateSection } from "./documents";
import type { Contact, HubState, Inspection } from "./types";

// A "packet" is every document created for one inspection. The client gets a
// single link for the whole packet and signs once.

export type PacketStatus = "draft" | "sent" | "viewed" | "signed" | "void";

export type Packet = {
  job: Inspection;
  client?: Contact;
  /** Every document for the inspection, cancelled ones included. */
  docs: Doc[];
  /** Documents still in play (not cancelled). */
  live: Doc[];
  waiting: Doc[];
  status: PacketStatus;
  /** Most recent activity, for sorting. */
  touchedAt: string;
};

export const PACKET_LABEL: Record<PacketStatus, string> = {
  draft: "Not sent yet",
  sent: "Waiting for signature",
  viewed: "Opened, not signed",
  signed: "Signed",
  void: "Cancelled",
};

function statusOf(live: Doc[]): PacketStatus {
  if (live.length === 0) return "void";
  if (live.every((doc) => doc.status === "signed")) return "signed";
  if (live.some((doc) => doc.status === "viewed")) return "viewed";
  if (live.some((doc) => doc.status === "sent" || doc.status === "signed")) return "sent";
  return "draft";
}

const order = (a: Doc, b: Doc) => (a.kind === b.kind ? a.title.localeCompare(b.title) : a.kind === "agreement" ? -1 : 1);

export function packetFor(state: HubState, jobId: string): Packet | null {
  const job = state.inspections.find((item) => item.id === jobId);
  if (!job) return null;
  const docs = state.documents.filter((doc) => doc.inspectionId === jobId).sort(order);
  const live = docs.filter((doc) => doc.status !== "void");
  const stamps = docs.flatMap((doc) => [doc.createdAt, doc.sentAt, doc.viewedAt, doc.signature?.signedAt]).filter(Boolean) as string[];
  return {
    job,
    client: state.contacts.find((contact) => contact.id === job.clientId),
    docs,
    live,
    waiting: live.filter((doc) => doc.status !== "signed"),
    status: statusOf(live),
    touchedAt: stamps.sort().at(-1) ?? "",
  };
}

/** One packet per inspection that has documents, most recently touched first. */
export function allPackets(state: HubState): Packet[] {
  const ids = [...new Set(state.documents.map((doc) => doc.inspectionId))];
  return ids
    .map((id) => packetFor(state, id))
    .filter((packet): packet is Packet => packet !== null)
    .sort((a, b) => b.touchedAt.localeCompare(a.touchedAt));
}

function peopleFor(state: HubState, job: Inspection) {
  const find = (id?: string) => (id ? state.contacts.find((contact) => contact.id === id) : undefined);
  return { client: find(job.clientId), agent: find(job.agentId), listingAgent: find(job.listingAgentId) };
}

/**
 * Builds documents for a job from the chosen templates. They share one signing
 * key with any documents already waiting for that job, so the client still
 * has a single link.
 */
export function createDocs(state: HubState, job: Inspection, templates: Template[]): Doc[] {
  const context = contextFor(job, peopleFor(state, job), state.fees);
  const existing = state.documents.find((doc) => doc.inspectionId === job.id && doc.status !== "void" && doc.status !== "signed");
  const docs = templates.map((template) => buildDoc(template, job, context, state.inspectorSignature || undefined));
  const token = existing?.token ?? docs[0]?.token ?? "";
  return docs.map((doc) => ({ ...doc, token }));
}

/** Re-fills an unsigned document from its template and the job as it stands now. */
export function refreshDoc(state: HubState, doc: Doc): Doc {
  const job = state.inspections.find((item) => item.id === doc.inspectionId);
  const template = mergeTemplates(state.templates).find((item) => item.id === doc.templateId);
  if (!job || !template || doc.status === "signed" || doc.status === "void") return doc;
  const fresh = buildDoc(template, job, contextFor(job, peopleFor(state, job), state.fees), state.inspectorSignature || undefined);
  return { ...doc, title: fresh.title, sections: fresh.sections, meta: fresh.meta, inspector: fresh.inspector };
}

/**
 * Turns pasted agreement text into sections. A short line on its own (or one
 * that starts with a number) is treated as a heading; what follows is its body.
 */
export function sectionsFromText(text: string): TemplateSection[] {
  const chunks = text
    .replace(/\r/g, "")
    .split(/\n{2,}/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);
  const isHeading = (chunk: string) =>
    !chunk.includes("\n") && chunk.length <= 90 && (/^(\d+[.)]|[IVXLC]+\.|section\s+\d+|article\s+\d+)/i.test(chunk) || !/[.;,]$/.test(chunk));

  const sections: TemplateSection[] = [];
  for (const chunk of chunks) {
    if (isHeading(chunk)) {
      sections.push({ id: `s${sections.length + 1}${Math.random().toString(36).slice(2, 6)}`, heading: chunk.replace(/^(\d+[.)]|[IVXLC]+\.)\s*/, "").replace(/:$/, ""), body: "" });
    } else {
      if (sections.length === 0) sections.push({ id: `s1${Math.random().toString(36).slice(2, 6)}`, heading: "Agreement", body: "" });
      const current = sections.at(-1)!;
      current.body = current.body ? `${current.body}\n\n${chunk}` : chunk;
    }
  }
  return sections;
}
