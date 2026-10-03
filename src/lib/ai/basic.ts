import { cities } from "@/lib/site/cities";
import type { DraftKind, IntakeFields, SortResult } from "./openrouter";

// No-AI fallbacks used when no OpenRouter key is configured. The parser is plain
// pattern matching: good at phone numbers, emails and addresses, blind to
// anything that needs understanding. The hub labels results accordingly.

const SERVICE_KEYWORDS: [string, RegExp][] = [
  ["radon-testing", /\bradon\b/i],
  ["sewer-scope", /\bsewer\b|\bscope\b/i],
  ["wdi-termite", /\btermite|\bwdi\b|wood[- ]destroying/i],
  ["mold-testing", /\bmold\b|\bmusty\b/i],
  ["pool-spa", /\bpool\b|\bspa\b|hot tub/i],
  ["new-construction-pre-drywall", /pre[- ]?drywall|new construction|new build/i],
  ["11-month-warranty", /11[- ]month|warranty inspection|builder'?s? warranty/i],
  ["investor-5-point", /5[- ]point|five[- ]point|investor/i],
  ["pre-listing", /pre[- ]?listing|before (we|i) list/i],
];

const STREET = /\b(\d{1,6}\s+(?:[A-Z][\w'.]*\s+){1,4}(?:St|Street|Dr|Drive|Rd|Road|Ln|Lane|Ave|Avenue|Ct|Court|Blvd|Boulevard|Way|Pl|Place|Trl|Trail|Cir|Circle|Pike|Bend|Run|Ter|Terrace)\b\.?)/;

export function extractBasic(text: string): IntakeFields {
  const phones = text.match(/\(?\b\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g) ?? [];
  const emails = text.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) ?? [];
  const city = cities.find((c) => new RegExp(`\\b${c.name.replace(".", "\\.")}\\b`, "i").test(text));
  // Find the cue case-insensitively, then require a capitalised name right after it.
  const afterCue = (cue: RegExp) => {
    const match = cue.exec(text);
    return match ? (/^\s+([A-Z][a-z]+(?:\s+[A-Z][a-z'-]+)?)/.exec(text.slice(match.index + match[0].length))?.[1] ?? "") : "";
  };
  const name = afterCue(/my name is|this is|call with|spoke (?:with|to)|talked (?:with|to)|client(?: name)?:?|buyer:?|name:/i);
  const agent = /(?<![Ll]isting |[Ss]eller's |[Ss]ellers )(?:agent|realtor)(?: is|:)?\s+([A-Z][a-z]+\s+[A-Z][a-z'-]+)/.exec(text)?.[1] ?? "";
  const year = /\b(?:built|from)\s+(?:in\s+)?((?:18|19|20)\d{2})\b/i.exec(text)?.[1] ?? "";
  const sqft = /\b(\d{1,2},?\d{3})\s*(?:sq\.?\s*f(?:ee)?t|square f(?:ee|oo)t|sf)\b/i.exec(text)?.[1]?.replace(",", "") ?? "";

  const picked = SERVICE_KEYWORDS.filter(([, pattern]) => pattern.test(text)).map(([slug]) => slug);
  const standalone = ["investor-5-point", "new-construction-pre-drywall", "11-month-warranty", "pre-listing"];
  const services = picked.some((slug) => standalone.includes(slug)) ? picked : ["residential-home-inspection", ...picked];

  return {
    clientName: name,
    clientPhone: phones[0] ?? "",
    clientEmail: emails[0] ?? "",
    agentName: agent,
    agentCompany: "",
    agentPhone: agent ? (phones[1] ?? "") : "",
    listingAgentName: afterCue(/listing agent(?: is|:)?|seller'?s agent(?: is|:)?/i),
    listingAgentCompany: "",
    listingAgentPhone: "",
    address: STREET.exec(text)?.[1]?.trim() ?? "",
    city: city?.name ?? "",
    zip: /\b(4[35]\d{3})\b/.exec(text)?.[1] ?? "",
    propertyType: /new construction|new build|pre[- ]?drywall/i.test(text)
      ? "New construction"
      : /condo|townho/i.test(text)
        ? "Condo / townhome"
        : /duplex|triplex|multi[- ]family/i.test(text)
          ? "Multi-family"
          : "Single family",
    yearBuilt: year,
    sqft,
    foundation: /crawl ?space/i.test(text) ? "Crawl space" : /\bslab\b/i.test(text) ? "Slab" : /basement/i.test(text) ? "Basement" : "Unknown",
    occupied: !/\bvacant\b|unoccupied/i.test(text),
    utilitiesOn: !/utilities (are )?off|no (power|water|gas)/i.test(text),
    access: /(?:lockbox|lock box|code)[^.\n]*/i.exec(text)?.[0]?.trim() ?? "",
    services,
    date: "",
    start: "",
    notes: "",
  };
}

export function draftBasic(kind: DraftKind, details: Record<string, string>): string {
  const first = (details.name ?? "").split(" ")[0] || "there";
  const where = details.city ? ` in ${details.city}` : "";
  const what = details.services ? ` (${details.services})` : "";
  const sign = "\n\nCheryl, 513 Home Inspections\n(513) 638-6893";

  switch (kind) {
    case "lead-reply":
      return `Hi ${first}, this is Cheryl with 513 Home Inspections. Thanks for reaching out about an inspection${where}${what}. We would be glad to help. You can pick a time at 513homeinspections.com/book, or reply with the property address and your closing date and I will get you on Andy's schedule.${sign}`;
    case "lead-follow-up":
      return `Hi ${first}, Cheryl with 513 Home Inspections checking in. Do you have any questions about the inspection${where}? Happy to help whenever you are ready, and booking takes just a couple of minutes at 513homeinspections.com/book.${sign}`;
    case "review-request":
      return `Hi ${first}, thank you for trusting Andy with your inspection${where}. If the report and walkthrough were helpful, would you share a quick Google review? It means a lot to a small family business like ours.${sign}`;
    case "agent-check-in":
      return `Hi ${first}, Cheryl with 513 Home Inspections. It has been a little while, so I wanted to say hello and thank you again for the clients you have sent our way. If anyone you are working with needs an inspection, we would be glad to take good care of them.${sign}`;
    case "agent-thanks":
      return `Hi ${first}, thank you for sending ${details.client || "your client"} our way. ${details.status || "They are on Andy's schedule"}, and we will take good care of them.${sign}`;
  }
}

/** Rule-of-thumb sorter used when no AI key is set. */
export function sortBasic(text: string): SortResult {
  const fields = extractBasic(text);
  const wantsInspection = /inspect|radon|sewer|termite|mold|quote|price|how much|available|schedule|book/i.test(text);
  const booked = Boolean(fields.address) && /under contract|closing|inspection (on|for)|booked|scheduled|lockbox|next (mon|tues|wednes|thurs|fri|satur)/i.test(text);
  const trade = /roof|plumb|electric|hvac|foundation|mitigat|contractor/i.test(text);
  const agentish = /realtor|real estate|brokerage|realty|\bagent\b/i.test(text);

  const kind: SortResult["kind"] = booked
    ? "inspection_order"
    : wantsInspection
      ? "lead"
      : fields.clientPhone || fields.clientEmail
        ? "contact"
        : "other";

  const reason = {
    inspection_order: "It names a property and talks about scheduling, so it reads like a booking call.",
    lead: "It asks about an inspection but does not look booked yet.",
    contact: "It has contact details and no inspection request.",
    other: "It has no contact details or inspection request that the basic reader could find.",
  }[kind];

  return {
    kind,
    reason,
    lead: {
      name: kind === "lead" ? fields.clientName : "",
      phone: kind === "lead" ? fields.clientPhone : "",
      email: kind === "lead" ? fields.clientEmail : "",
      source: /\bangi\b/i.test(text) ? "Angi" : /google/i.test(text) ? "Google Business" : /voicemail|missed call|called/i.test(text) ? "Phone call" : "Website",
      city: kind === "lead" ? fields.city : "",
      address: kind === "lead" ? fields.address : "",
      services: kind === "lead" ? fields.services : [],
      message: kind === "lead" ? text.trim().slice(0, 400) : "",
    },
    contact: {
      type: agentish ? "agent" : trade ? "trade" : "client",
      name: kind === "contact" ? fields.clientName || fields.agentName : "",
      company: "",
      specialty: "",
      phone: kind === "contact" ? fields.clientPhone : "",
      email: kind === "contact" ? fields.clientEmail : "",
      city: kind === "contact" ? fields.city : "",
    },
  };
}
