import { business } from "@/lib/site/business";
import { serviceLabel } from "./derive";
import type { Contact, Inspection } from "./types";

// Agreements and other documents the hub can prepare and get signed.
//
// A *template* is reusable wording with merge fields such as {{client_name}}.
// A *document* is one agreement for one inspection: the template's wording
// with the fields filled in, frozen at the moment it was created so that what
// the client signs can never change underneath them.

/* ---------- Types ---------- */

export type TemplateSection = { id: string; heading: string; body: string };

export type TemplateKind = "agreement" | "addendum";

export type Template = {
  id: string;
  name: string;
  description: string;
  kind: TemplateKind;
  /** Service slugs that bring this document in automatically. */
  appliesTo: string[];
  sections: TemplateSection[];
  /**
   * The owners have confirmed this wording is theirs to use. Starter wording
   * ships unapproved, and an unapproved template cannot be sent for signature.
   */
  approved: boolean;
  updatedAt: string;
};

export type DocStatus = "draft" | "sent" | "viewed" | "signed" | "void";

export type DocSignature = {
  name: string;
  /** PNG data URL of the drawn signature. */
  image: string;
  signedAt: string;
  method: "link" | "in-person";
  ip?: string;
  userAgent?: string;
  /** SHA-256 of the wording that was signed, so later tampering would show. */
  hash: string;
};

export type Doc = {
  id: string;
  templateId: string;
  kind: TemplateKind;
  inspectionId: string;
  title: string;
  sections: { heading: string; body: string }[];
  /** The facts the document was built from, kept for the contract checklist. */
  meta: {
    clientName: string;
    clientPhone: string;
    clientEmail: string;
    address: string;
    inspectionDate: string;
    fee: number;
    services: string;
    recipients: string;
  };
  /** Unguessable key that lets the client open their signing link. Never shown publicly. */
  token: string;
  status: DocStatus;
  createdAt: string;
  sentAt?: string;
  viewedAt?: string;
  /** The inspector's signature, applied when the document is created. */
  inspector: { name: string; license: string; image?: string; signedAt: string };
  signature?: DocSignature;
};

export const DOC_STATUS_LABEL: Record<DocStatus, string> = {
  draft: "Not sent",
  sent: "Sent",
  viewed: "Opened",
  signed: "Signed",
  void: "Cancelled",
};

/* ---------- Merge fields ---------- */

export const MERGE_FIELDS = [
  { key: "client_name", label: "Client name", sample: "Megan Hartley" },
  { key: "client_phone", label: "Client phone", sample: "(513) 555-0147" },
  { key: "client_email", label: "Client email", sample: "megan@example.com" },
  { key: "property_address", label: "Property address", sample: "5821 Winton Ridge Ln, Fairfield, OH 45014" },
  { key: "inspection_date", label: "Inspection date", sample: "Tuesday, October 6, 2026" },
  { key: "inspection_time", label: "Inspection time", sample: "9:00 am" },
  { key: "services", label: "Services", sample: "Residential, Radon, WDI / Termite" },
  { key: "fee_lines", label: "Services with prices", sample: "Residential $425, Radon $175, WDI / Termite $95" },
  { key: "fee", label: "Total fee", sample: "$695" },
  { key: "report_recipients", label: "Who gets the report", sample: "Megan Hartley; Dana Whitlock (buyer's agent)" },
  { key: "agent_name", label: "Buyer's agent", sample: "Dana Whitlock" },
  { key: "listing_agent", label: "Listing agent", sample: "Nate Abernathy" },
  { key: "company_name", label: "Company name", sample: business.legalName },
  { key: "company_phone", label: "Company phone", sample: business.phone },
  { key: "company_email", label: "Company email", sample: business.email },
  { key: "inspector_name", label: "Inspector name", sample: business.owner },
  { key: "inspector_license", label: "Inspector license", sample: "OHI.2026000031" },
  { key: "radon_license", label: "Radon license", sample: "RT2127" },
  { key: "termite_license", label: "Termite license", sample: "174447" },
  { key: "today", label: "Today's date", sample: "October 3, 2026" },
] as const;

export type MergeKey = (typeof MERGE_FIELDS)[number]["key"];
export type MergeContext = Record<MergeKey, string>;

const license = (label: string) => business.licenses.find((l) => l.label === label)?.value ?? "";
const longDate = (date: Date) => date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
const dollars = (value: number) => `$${value.toLocaleString("en-US")}`;
const clock = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return `${((h! + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h! >= 12 ? "pm" : "am"}`;
};

export const sampleContext = Object.fromEntries(MERGE_FIELDS.map((field) => [field.key, field.sample])) as MergeContext;

/** The values for one inspection, ready to drop into a template. */
export function contextFor(
  job: Inspection,
  people: { client?: Contact; agent?: Contact; listingAgent?: Contact },
  fees: Record<string, number>,
): MergeContext {
  const { client, agent, listingAgent } = people;
  const [y, mo, d] = job.date.split("-").map(Number);
  const recipients = [client?.name, job.shareWithAgent && agent ? `${agent.name} (buyer's agent)` : ""].filter(Boolean).join("; ");
  return {
    client_name: client?.name ?? "",
    client_phone: client?.phone ?? "",
    client_email: client?.email ?? "",
    property_address: [job.address, job.city, `OH ${job.zip}`.trim()].filter(Boolean).join(", "),
    inspection_date: longDate(new Date(y!, mo! - 1, d!)),
    inspection_time: clock(job.start),
    services: job.services.map(serviceLabel).join(", "),
    fee_lines: job.services.map((slug) => `${serviceLabel(slug)} ${dollars(fees[slug] ?? 0)}`).join(", "),
    fee: dollars(job.fee),
    report_recipients: recipients,
    agent_name: agent?.name ?? "",
    listing_agent: listingAgent?.name ?? "",
    company_name: business.legalName,
    company_phone: business.phone,
    company_email: business.email,
    inspector_name: business.owner,
    inspector_license: license("Ohio Home Inspector"),
    radon_license: license("Ohio Radon Tester"),
    termite_license: license("Ohio Termite"),
    today: new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
  };
}

export type Token = { text: string; field?: MergeKey; missing?: boolean };

const FIELD = /\{\{\s*([a-z_]+)\s*\}\}/g;
const isMergeKey = (key: string): key is MergeKey => MERGE_FIELDS.some((field) => field.key === key);

/** Splits wording into plain text and filled-in fields, so previews can highlight what is automatic. */
export function tokenize(text: string, context: MergeContext): Token[] {
  const tokens: Token[] = [];
  let last = 0;
  for (const match of text.matchAll(FIELD)) {
    if (match.index > last) tokens.push({ text: text.slice(last, match.index) });
    const key = match[1]!;
    if (isMergeKey(key)) {
      const value = context[key];
      tokens.push(value ? { text: value, field: key } : { text: `[${MERGE_FIELDS.find((f) => f.key === key)!.label} not provided]`, field: key, missing: true });
    } else tokens.push({ text: match[0] });
    last = match.index + match[0].length;
  }
  if (last < text.length) tokens.push({ text: text.slice(last) });
  return tokens;
}

export const fill = (text: string, context: MergeContext) => tokenize(text, context).map((token) => token.text).join("");

/** Breaks a section body into paragraphs and bullet lists for display. */
export function blocks(body: string): ({ type: "p"; text: string } | { type: "ul"; items: string[] })[] {
  return body
    .split(/\n{2,}/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) =>
      /^[-•] /.test(chunk)
        ? { type: "ul" as const, items: chunk.split("\n").map((line) => line.replace(/^[-•] /, "").trim()).filter(Boolean) }
        : { type: "p" as const, text: chunk.replace(/\n/g, " ") },
    );
}

/* ---------- Building documents ---------- */

const randomHex = (bytes: number) => [...crypto.getRandomValues(new Uint8Array(bytes))].map((b) => b.toString(16).padStart(2, "0")).join("");

/** Templates that match the services on a job: one main agreement, plus an addendum per add-on. */
export function suggestTemplates(templates: Template[], services: string[]): Template[] {
  const matches = templates.filter((template) => template.appliesTo.some((slug) => services.includes(slug)));
  const agreements = matches.filter((template) => template.kind === "agreement");
  // A full home inspection agreement outranks a limited-scope one when a job has both.
  const main = agreements.find((template) => template.id === "home-inspection") ?? agreements[0];
  return [...(main ? [main] : []), ...matches.filter((template) => template.kind === "addendum")];
}

export function buildDoc(
  template: Template,
  job: Inspection,
  context: MergeContext,
  inspectorSignature: string | undefined,
): Doc {
  const now = new Date().toISOString();
  return {
    id: `d${Date.now().toString(36)}${randomHex(3)}`,
    templateId: template.id,
    kind: template.kind,
    inspectionId: job.id,
    title: template.name,
    sections: template.sections.map((section) => ({ heading: fill(section.heading, context), body: fill(section.body, context) })),
    meta: {
      clientName: context.client_name,
      clientPhone: context.client_phone,
      clientEmail: context.client_email,
      address: context.property_address,
      inspectionDate: context.inspection_date,
      fee: job.fee,
      services: context.services,
      recipients: context.report_recipients,
    },
    token: randomHex(24),
    status: "draft",
    createdAt: now,
    inspector: { name: context.inspector_name, license: context.inspector_license, image: inspectorSignature, signedAt: now },
  };
}

/** The exact wording a signature covers, in a stable form for hashing. */
export const signedContent = (doc: Pick<Doc, "title" | "sections">) =>
  JSON.stringify({ title: doc.title, sections: doc.sections.map((s) => [s.heading, s.body]) });

export async function sha256(text: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/* ---------- Ohio contract checklist ---------- */

export type CheckItem = { label: string; ok: boolean; hint: string };

/**
 * What Ohio's rule for home inspectors says a home inspection contract must
 * contain (Ohio Administrative Code 1301:17-1-16(D)(2), effective June 2024).
 * This is a convenience check on the document's contents, not legal advice.
 */
export function ohioChecklist(doc: Doc): CheckItem[] {
  const text = doc.sections.map((s) => `${s.heading}\n${s.body}`).join("\n");
  return [
    { label: "Client's name", ok: Boolean(doc.meta.clientName), hint: "Add the client to the inspection." },
    { label: "Property address", ok: Boolean(doc.meta.address), hint: "Add the address to the inspection." },
    { label: "Date of the inspection", ok: Boolean(doc.meta.inspectionDate), hint: "Set the inspection date." },
    { label: "Inspection fee", ok: doc.meta.fee > 0 && /\$\s?\d/.test(text), hint: "Set a fee and keep the Total fee field in the wording." },
    { label: "Who is authorized to receive the report", ok: Boolean(doc.meta.recipients) && text.includes(doc.meta.recipients), hint: "Keep the Who gets the report field in the wording." },
    { label: "States the work is a home inspection as defined in ORC 4764.01(C)", ok: /4764\.01/.test(text), hint: "The wording must refer to section 4764.01 of the Revised Code." },
    { label: "States the report follows ORC Chapter 4764 and its rules", ok: /chapter\s+4764/i.test(text), hint: "The wording must refer to Chapter 4764 of the Revised Code." },
    { label: "Signed and dated by the inspector", ok: Boolean(doc.inspector.name && doc.inspector.signedAt), hint: "Add the inspector's signature under Templates." },
    { label: "Signed and dated by the client", ok: doc.status === "signed", hint: "Waiting for the client to sign." },
  ];
}

/* ---------- Starter templates ---------- */

// Plain-language starting points written for this hub. They are NOT a
// substitute for wording reviewed by the owners' attorney or the agreement
// supplied by their association, which is why each one starts unapproved.

const section = (id: string, heading: string, body: string): TemplateSection => ({ id, heading, body });
const STARTER_DATE = "2026-10-03T00:00:00.000Z";

export const starterTemplates: Template[] = [
  {
    id: "home-inspection",
    name: "Home Inspection Agreement",
    description: "The main contract for a full home inspection. Covers what Ohio requires a home inspection contract to state.",
    kind: "agreement",
    appliesTo: ["residential-home-inspection", "pre-listing", "11-month-warranty"],
    approved: false,
    updatedAt: STARTER_DATE,
    sections: [
      section(
        "parties",
        "Who this agreement is between",
        "This agreement is between {{company_name}} (\"the Inspector\"), acting through {{inspector_name}}, Ohio Home Inspector License {{inspector_license}}, and {{client_name}} (\"the Client\").\n\nIt covers the property at {{property_address}}.",
      ),
      section(
        "work",
        "The inspection",
        "The work to be performed is a home inspection as defined in division (C) of section 4764.01 of the Ohio Revised Code.\n\nThe inspection is scheduled for {{inspection_date}} at {{inspection_time}}.",
      ),
      section(
        "fee",
        "Services and fee",
        "Services ordered: {{fee_lines}}.\n\nThe total inspection fee is {{fee}}. Payment is due at or before the time of the inspection unless both parties agree otherwise in writing.",
      ),
      section(
        "standards",
        "Standards the inspection follows",
        "The inspection will be performed, and the written report will be prepared, in accordance with Chapter 4764 of the Ohio Revised Code and the rules adopted thereunder, including the Ohio Standards of Practice for home inspectors.\n\nA home inspection is a visual, non-invasive examination of the readily accessible systems and components of the home, as they are on the day of the inspection. The Inspector does not move furniture or stored items, open walls, or dismantle equipment.",
      ),
      section(
        "limits",
        "What a home inspection is not",
        "The inspection and report are not:\n\n- A guarantee or warranty of the home or any part of it, or a prediction of how long anything will last\n- A check for compliance with building codes, zoning or manufacturer installation instructions\n- An inspection for conditions that are hidden, buried or behind finished surfaces\n- Testing for radon, mold, asbestos, lead, or other environmental hazards, an inspection for wood-destroying insects, a sewer line camera inspection, or a pool or spa inspection, unless that service is listed above and covered by its own addendum\n- An appraisal, a survey, or an estimate of repair costs",
      ),
      section(
        "report",
        "The report",
        "The Inspector will deliver a written report to the Client after the inspection.\n\nAuthorized recipients of the report: {{report_recipients}}. The Inspector will not release the report to anyone else without the Client's permission.\n\nThe report describes the condition of the home on the day of the inspection and is prepared for the Client's use in this transaction.",
      ),
      section(
        "client",
        "The Client's part",
        "The Client is encouraged to attend the end of the inspection for a walkthrough of the findings, and to read the whole report.\n\nThe Client, or the Client's agent, will arrange access to the home and make sure utilities are on. If a system cannot be inspected because it was inaccessible or shut off, the report will say so.",
      ),
      section(
        "concerns",
        "If there is a concern after the inspection",
        "If the Client believes something was missed, the Client agrees to tell the Inspector in writing as soon as possible and to give the Inspector a reasonable chance to look at the item again before it is repaired or replaced, except in an emergency.\n\n[ATTORNEY REVIEW NEEDED: add your limitation of liability, dispute resolution and time-limit wording here, or delete this paragraph. Do not send this agreement until this paragraph has been replaced.]",
      ),
      section(
        "signing",
        "Signing",
        "Both parties agree that this agreement may be signed electronically and that an electronic signature has the same effect as a handwritten one.\n\nThis agreement, together with any addendum signed for this inspection, is the whole agreement between the Inspector and the Client about this inspection.",
      ),
    ],
  },
  {
    id: "limited-scope",
    name: "Limited-Scope Inspection Agreement",
    description: "For the Investor 5-Point inspection. States the reduced scope clearly, as Ohio requires for a limited inspection.",
    kind: "agreement",
    appliesTo: ["investor-5-point"],
    approved: false,
    updatedAt: STARTER_DATE,
    sections: [
      section(
        "parties",
        "Who this agreement is between",
        "This agreement is between {{company_name}} (\"the Inspector\"), acting through {{inspector_name}}, Ohio Home Inspector License {{inspector_license}}, and {{client_name}} (\"the Client\").\n\nIt covers the property at {{property_address}}.",
      ),
      section(
        "scope",
        "A limited-scope inspection",
        "At the Client's request, the work to be performed is a limited-scope home inspection. A home inspection is defined in division (C) of section 4764.01 of the Ohio Revised Code; this inspection covers only part of what a full home inspection would.\n\nThe inspection is limited to these five systems:\n\n- Roof covering and visible roof structure\n- Electrical service, panel and visible wiring\n- Plumbing supply and drain systems, and the water heater\n- Heating and cooling equipment\n- Foundation and visible structural components\n\nNothing else is inspected or reported on. Items outside this list, including interior finishes, appliances, windows, doors, insulation, exterior siding and grading, are not part of this inspection.",
      ),
      section(
        "when",
        "Date, services and fee",
        "The inspection is scheduled for {{inspection_date}} at {{inspection_time}}.\n\nServices ordered: {{fee_lines}}. The total inspection fee is {{fee}}, due at or before the time of the inspection unless both parties agree otherwise in writing.",
      ),
      section(
        "standards",
        "Standards and report",
        "Within the limited scope stated above, the inspection will be performed and the written report prepared in accordance with Chapter 4764 of the Ohio Revised Code and the rules adopted thereunder. The report will state that the inspection was limited in scope.\n\nAuthorized recipients of the report: {{report_recipients}}.\n\nThe Client understands that a limited-scope inspection will not find problems in areas that were not inspected, and that a full home inspection is available instead.",
      ),
      section(
        "concerns",
        "If there is a concern after the inspection",
        "If the Client believes something within the scope was missed, the Client agrees to tell the Inspector in writing as soon as possible and to give the Inspector a reasonable chance to look at the item again before it is repaired or replaced, except in an emergency.\n\n[ATTORNEY REVIEW NEEDED: add your limitation of liability, dispute resolution and time-limit wording here, or delete this paragraph. Do not send this agreement until this paragraph has been replaced.]",
      ),
      section(
        "signing",
        "Signing",
        "Both parties agree that this agreement may be signed electronically and that an electronic signature has the same effect as a handwritten one.",
      ),
    ],
  },
  {
    id: "radon",
    name: "Radon Testing Addendum",
    description: "Adds radon testing to an inspection: how the test runs and what the Client must keep in place.",
    kind: "addendum",
    appliesTo: ["radon-testing"],
    approved: false,
    updatedAt: STARTER_DATE,
    sections: [
      section(
        "what",
        "The test",
        "This addendum adds radon testing at {{property_address}} to the agreement between {{company_name}} and {{client_name}}.\n\nThe test is performed by {{inspector_name}}, Ohio Radon Tester License {{radon_license}}, using a continuous electronic radon monitor placed in the lowest livable level of the home for at least 48 hours.",
      ),
      section(
        "conditions",
        "Closed-house conditions",
        "For the result to be valid, the home must be kept under closed-house conditions from 12 hours before the test starts until the monitor is collected:\n\n- Windows stay closed on every level\n- Outside doors are used only for normal coming and going\n- The monitor is not moved, covered or unplugged\n- Whole-house fans and fireplaces are not used\n\nThe Client understands that the Inspector does not control the home during the test. If the monitor shows the conditions were disturbed, the report will say so and a new test may be needed at an additional fee.",
      ),
      section(
        "result",
        "The result",
        "The report will state the average radon level measured during the test. The U.S. Environmental Protection Agency recommends reducing radon when the level is 4 picocuries per liter or higher.\n\nRadon levels change with the weather, the season and how the home is used. The result describes the test period only and is not a guarantee of future levels. Radon mitigation is not part of this service.",
      ),
    ],
  },
  {
    id: "wdi",
    name: "Wood-Destroying Insect Inspection Addendum",
    description: "Adds a termite and wood-destroying insect inspection, with its limits.",
    kind: "addendum",
    appliesTo: ["wdi-termite"],
    approved: false,
    updatedAt: STARTER_DATE,
    sections: [
      section(
        "what",
        "The inspection",
        "This addendum adds a wood-destroying insect inspection at {{property_address}} to the agreement between {{company_name}} and {{client_name}}.\n\nThe Inspector, Ohio Termite License {{termite_license}}, will look at the readily accessible areas of the home for visible evidence of termites, carpenter ants, carpenter bees and wood-boring beetles, and for visible damage from them. The findings will be reported on the form used for the Client's transaction.",
      ),
      section(
        "limits",
        "Limits",
        "This is a visual inspection of areas that can be reached and seen on the day of the inspection. It does not include areas behind walls, under floor coverings, inside insulation or blocked by stored items.\n\nThe absence of visible evidence is not a guarantee that the home is free of wood-destroying insects or damage. Treatment and repair are not part of this service.",
      ),
    ],
  },
  {
    id: "sewer",
    name: "Sewer Scope Addendum",
    description: "Adds a camera inspection of the main sewer line, with its limits.",
    kind: "addendum",
    appliesTo: ["sewer-scope"],
    approved: false,
    updatedAt: STARTER_DATE,
    sections: [
      section(
        "what",
        "The sewer scope",
        "This addendum adds a sewer scope at {{property_address}} to the agreement between {{company_name}} and {{client_name}}.\n\nThe Inspector will run a camera through the main sewer line from an accessible cleanout toward the public sewer or septic connection, and will give the Client a video recording and written findings.",
      ),
      section(
        "limits",
        "Limits",
        "The camera can only go where there is safe access. If there is no usable cleanout, or if a blockage, a collapsed section or standing water stops the camera, the Inspector will report how far the camera reached and what stopped it. The fee is still due.\n\nThe sewer scope shows the visible inside of the pipe on the day of the inspection. It is not a pressure or leak test, does not locate pipes underground, and is not a guarantee of the line's future condition. Cleaning and repair are not part of this service.",
      ),
    ],
  },
  {
    id: "mold",
    name: "Mold Sampling Addendum",
    description: "Adds air or surface mold sampling with laboratory analysis.",
    kind: "addendum",
    appliesTo: ["mold-testing"],
    approved: false,
    updatedAt: STARTER_DATE,
    sections: [
      section(
        "what",
        "The sampling",
        "This addendum adds mold sampling at {{property_address}} to the agreement between {{company_name}} and {{client_name}}.\n\nThe Inspector will collect air samples, surface samples or both, at locations chosen by the Inspector based on conditions in the home, and send them to an independent laboratory. The laboratory's results will be given to the Client when they are received, usually within a few business days.",
      ),
      section(
        "limits",
        "Limits",
        "Sampling shows what was present at the sampled locations at the time of sampling. It cannot show that mold is absent elsewhere in the home, and results can change with weather, moisture and how the home is used.\n\nThe Inspector is not a medical professional and does not give health advice. Mold removal and moisture repairs are not part of this service.",
      ),
    ],
  },
  {
    id: "pool",
    name: "Pool and Spa Inspection Addendum",
    description: "Adds a visual inspection of pool and spa structure, equipment and safety features.",
    kind: "addendum",
    appliesTo: ["pool-spa"],
    approved: false,
    updatedAt: STARTER_DATE,
    sections: [
      section(
        "what",
        "The inspection",
        "This addendum adds a pool and spa inspection at {{property_address}} to the agreement between {{company_name}} and {{client_name}}.\n\nThe Inspector will look at the visible and accessible parts of the pool or spa: the shell or liner, coping and decking, pump, filter, heater, visible plumbing, electrical protection, and safety barriers such as fencing and gates. Equipment will be operated using its normal controls where it is safe to do so.",
      ),
      section(
        "limits",
        "Limits",
        "A pool or spa that is closed, covered, drained or winterized cannot be fully inspected, and the report will say what could not be evaluated.\n\nThe inspection does not include leak detection, water chemistry, underground plumbing, or checking compliance with local barrier and safety codes. It is not a guarantee of the equipment's future performance.",
      ),
    ],
  },
];

/** Starters with the owners' saved versions laid over the top. */
export function mergeTemplates(saved: Template[]): Template[] {
  const savedIds = new Set(saved.map((template) => template.id));
  return [...starterTemplates.filter((template) => !savedIds.has(template.id)), ...saved].sort(
    (a, b) => (a.kind === b.kind ? a.name.localeCompare(b.name) : a.kind === "agreement" ? -1 : 1),
  );
}

export const isStarter = (id: string) => starterTemplates.some((template) => template.id === id);

/** True while the wording still contains a bracketed note that must be replaced before sending. */
export const needsReview = (template: Pick<Template, "sections">) =>
  template.sections.some((s) => /\[ATTORNEY REVIEW NEEDED/i.test(s.body));
