import type { Doc, Template } from "./documents";

export const LEAD_SOURCES = [
  "Website",
  "Phone call",
  "Agent referral",
  "Google Business",
  "Angi",
  "Repeat client",
] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

export const LEAD_STAGES = ["new", "contacted", "quoted", "booked", "lost"] as const;
export type LeadStage = (typeof LEAD_STAGES)[number];

export const STAGE_LABEL: Record<LeadStage, string> = {
  new: "New",
  contacted: "Contacted",
  quoted: "Quoted",
  booked: "Booked",
  lost: "Lost",
};

export type Lead = {
  id: string;
  name: string;
  phone: string;
  email: string;
  source: LeadSource;
  /** Service slugs from src/lib/site/services.ts */
  services: string[];
  address: string;
  city: string;
  message: string;
  stage: LeadStage;
  createdAt: string; // ISO datetime
  preferredDate?: string; // YYYY-MM-DD
  agentName?: string;
  notes: string;
};

export type ContactType = "client" | "agent" | "trade";

export type Contact = {
  id: string;
  type: ContactType;
  name: string;
  /** Brokerage for agents, company for trade partners. */
  company?: string;
  /** Trade partners only: Roofing, HVAC, Radon mitigation… */
  specialty?: string;
  phone: string;
  email: string;
  city: string;
  notes: string;
  createdAt: string;
};

export const PROPERTY_TYPES = ["Single family", "Condo / townhome", "Multi-family", "New construction"] as const;
export const FOUNDATIONS = ["Basement", "Crawl space", "Slab", "Unknown"] as const;

export type Inspection = {
  id: string;
  clientId: string;
  /** Buyer's agent (or the seller's own agent on a pre-listing job): usually who referred the work. */
  agentId?: string;
  /** Listing agent on a purchase: represents the seller and controls access to the home. */
  listingAgentId?: string;
  /** The client agreed that their agent may receive the report. */
  shareWithAgent: boolean;
  address: string;
  city: string;
  zip: string;
  propertyType: (typeof PROPERTY_TYPES)[number];
  yearBuilt?: number;
  sqft?: number;
  foundation: (typeof FOUNDATIONS)[number];
  occupied: boolean;
  utilitiesOn: boolean;
  access: string;
  services: string[];
  fee: number;
  date: string; // YYYY-MM-DD
  start: string; // HH:MM
  durationMin: number;
  source: LeadSource;
  notes: string;
  createdAt: string;
  // Job checklist, in the order the work happens.
  agreementSigned: boolean;
  paid: boolean;
  inspected: boolean;
  reportSent: boolean;
  reviewRequested: boolean;
};

export type InspectionStatus = "scheduled" | "confirmed" | "inspected" | "delivered";

export const STATUS_LABEL: Record<InspectionStatus, string> = {
  scheduled: "Scheduled",
  confirmed: "Confirmed",
  inspected: "Report due",
  delivered: "Report sent",
};

export const statusOf = (job: Inspection): InspectionStatus =>
  job.reportSent ? "delivered" : job.inspected ? "inspected" : job.agreementSigned ? "confirmed" : "scheduled";

export type HubState = {
  version: number;
  leads: Lead[];
  contacts: Contact[];
  inspections: Inspection[];
  /** Service slug → fee in dollars. Sample values until the owners set their own. */
  fees: Record<string, number>;
  lessonsDone: string[];
  /** Guided tours this person has finished or skipped, by tour id (see src/lib/hub/tours.ts). */
  toursSeen: string[];
  /** Newest first. A plain record of anything that left this device. */
  activity: Activity[];
  /** Agreement templates the owners have edited or added. Untouched starters are not stored. */
  templates: Template[];
  /** Agreements created for inspections, newest first. */
  documents: Doc[];
  /** The inspector's drawn signature (PNG data URL), applied to every new agreement. Empty until set. */
  inspectorSignature: string;
};

export type ActivityKind = "ai" | "export" | "copy" | "import";

export type Activity = { id: string; at: string; kind: ActivityKind; detail: string };

/** What the intake form collects; also the shape the AI extractor returns. */
export type IntakeDraft = {
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  agentName: string;
  agentCompany: string;
  agentPhone: string;
  listingAgentName: string;
  listingAgentCompany: string;
  listingAgentPhone: string;
  shareWithAgent: boolean;
  address: string;
  city: string;
  zip: string;
  propertyType: string;
  yearBuilt: string;
  sqft: string;
  foundation: string;
  occupied: boolean;
  utilitiesOn: boolean;
  access: string;
  services: string[];
  date: string;
  start: string;
  notes: string;
};
