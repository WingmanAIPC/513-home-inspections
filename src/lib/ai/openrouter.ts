import "server-only";
import { z } from "zod";
import { services } from "@/lib/site/services";

// AI calls for the hub, routed through OpenRouter. Both functions throw
// AiUnavailable when no key is configured, and the API routes fall back to the
// built-in (non-AI) parser and templates so the screens always work.

const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
// Any OpenRouter model id works here. The note reader needs one that supports
// structured outputs; see https://openrouter.ai/models?supported_parameters=structured_outputs
const DEFAULT_MODEL = "anthropic/claude-opus-5.5";

export class AiUnavailable extends Error {}

/** A failed OpenRouter call, carrying the HTTP status so it can be explained to the user. */
export class AiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export const hasAi = () => Boolean(process.env.OPENROUTER_API_KEY);
export const aiModel = () => process.env.OPENROUTER_MODEL || DEFAULT_MODEL;

type ChatResponse = {
  choices?: { message?: { content?: string | null; refusal?: string | null }; finish_reason?: string | null; error?: { message?: string } }[];
  error?: { code?: number | string; message?: string };
};

async function chat(system: string, user: string, responseFormat?: Record<string, unknown>): Promise<string> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new AiUnavailable("No OpenRouter key configured.");

  let res: Response;
  try {
    res = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        // Optional attribution headers; they label the app in the OpenRouter dashboard.
        "HTTP-Referer": "https://513homeinspections.com",
        "X-Title": "513 Hub",
      },
      body: JSON.stringify({
        model: aiModel(),
        max_tokens: 8000,
        reasoning: { effort: "low" },
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        ...(responseFormat ? { response_format: responseFormat } : {}),
      }),
      signal: AbortSignal.timeout(60_000),
    });
  } catch {
    throw new AiError(503, "network");
  }

  const json = (await res.json().catch(() => null)) as ChatResponse | null;
  if (!res.ok || json?.error) {
    throw new AiError(res.ok ? Number(json?.error?.code) || 502 : res.status, json?.error?.message ?? res.statusText);
  }

  const choice = json?.choices?.[0];
  if (choice?.error) throw new AiError(502, choice.error.message ?? "provider error");
  if (choice?.message?.refusal) throw new AiError(422, "refusal");
  const text = choice?.message?.content?.trim();
  if (!text) throw new AiError(502, choice?.finish_reason === "length" ? "length" : "empty");
  return text;
}

const SERVICE_SLUGS = services.map((s) => s.slug) as [string, ...string[]];

const IntakeSchema = z.object({
  clientName: z.string(),
  clientPhone: z.string(),
  clientEmail: z.string(),
  agentName: z.string(),
  agentCompany: z.string(),
  agentPhone: z.string(),
  listingAgentName: z.string(),
  listingAgentCompany: z.string(),
  listingAgentPhone: z.string(),
  address: z.string(),
  city: z.string(),
  zip: z.string(),
  propertyType: z.enum(["Single family", "Condo / townhome", "Multi-family", "New construction"]),
  yearBuilt: z.string(),
  sqft: z.string(),
  foundation: z.enum(["Basement", "Crawl space", "Slab", "Unknown"]),
  occupied: z.boolean(),
  utilitiesOn: z.boolean(),
  access: z.string(),
  services: z.array(z.enum(SERVICE_SLUGS)),
  date: z.string(),
  start: z.string(),
  notes: z.string(),
});

export type IntakeFields = z.infer<typeof IntakeSchema>;

const intakeJsonSchema: Record<string, unknown> = { ...z.toJSONSchema(IntakeSchema) };
delete intakeJsonSchema.$schema;

const INTAKE_SYSTEM = `You turn raw notes into an inspection order for 513 Home Inspections, a home inspection company in Fairfield, Ohio. The notes are usually a Plaud voice-recorder transcript or summary of a phone call between the scheduler (Cheryl) and a home buyer, seller, investor or real estate agent. They can also be a pasted email or text thread.

Fill each field from what the notes actually say. This order is used to schedule an inspector and write an agreement, so a wrong value is worse than a missing one: leave a text field as an empty string when the notes do not state it, and never guess a phone number, address, date or year.

Field guidance:
- services: choose from the allowed slugs only. ${services.map((s) => `"${s.slug}" = ${s.name}`).join("; ")}. A general "home inspection" for a buyer is "residential-home-inspection". Include add-ons that were requested or agreed to, not ones that were only mentioned in passing.
- agentName, agentCompany, agentPhone: the client's own real estate agent (the buyer's agent on a purchase). listingAgentName and the other listing fields: the agent representing the seller, when the notes name one. If the notes mention only "the agent" without saying which side, treat it as the client's agent.
- date: YYYY-MM-DD, only when a specific inspection date was agreed. Today's date is given in the user message so you can resolve phrases like "next Tuesday". Otherwise empty.
- start: 24-hour HH:MM when a time was agreed, otherwise empty.
- yearBuilt and sqft: digits only.
- occupied and utilitiesOn: default to true unless the notes say the home is vacant or utilities are off.
- access: how the inspector gets in (lockbox, code, who will meet him), in one sentence.
- notes: anything else the inspector should know before arriving, such as the closing date, the client's specific worries, pets, or builder restrictions. Keep it brief and factual.

Reply with a single JSON object matching the schema and nothing else.`;

export async function extractIntake(text: string, today: string): Promise<IntakeFields> {
  const reply = await chat(INTAKE_SYSTEM, `Today is ${today}.\n\n<notes>\n${text}\n</notes>`, {
    type: "json_schema",
    json_schema: { name: "inspection_order", strict: true, schema: intakeJsonSchema },
  });

  // The schema is enforced by the provider, but validate anyway: the model is
  // configurable and not every model honours structured outputs.
  let data: unknown;
  try {
    data = JSON.parse(reply.replace(/^```(?:json)?\s*|\s*```$/g, ""));
  } catch {
    throw new AiError(502, "unreadable");
  }
  const parsed = IntakeSchema.safeParse(data);
  if (!parsed.success) throw new AiError(502, "unreadable");
  return parsed.data;
}

/* ---------- Smart inbox: work out what a pasted text is ---------- */

const SortSchema = z.object({
  kind: z.enum(["inspection_order", "lead", "contact", "other"]),
  reason: z.string(),
  lead: z.object({
    name: z.string(),
    phone: z.string(),
    email: z.string(),
    source: z.enum(["Website", "Phone call", "Agent referral", "Google Business", "Angi", "Repeat client"]),
    city: z.string(),
    address: z.string(),
    services: z.array(z.enum(SERVICE_SLUGS)),
    message: z.string(),
  }),
  contact: z.object({
    type: z.enum(["client", "agent", "trade"]),
    name: z.string(),
    company: z.string(),
    specialty: z.string(),
    phone: z.string(),
    email: z.string(),
    city: z.string(),
  }),
});

export type SortResult = z.infer<typeof SortSchema>;

const sortJsonSchema: Record<string, unknown> = { ...z.toJSONSchema(SortSchema) };
delete sortJsonSchema.$schema;

const SORT_SYSTEM = `You sort text that the owners of 513 Home Inspections (a home inspection company in Fairfield, Ohio) paste into their business hub, so it lands in the right place. The text may come from a Plaud call recording, an Angi or Google lead email, a text message, a voicemail transcript, or an email signature.

Choose one kind:
- "inspection_order": notes from a conversation where an inspection is being booked, with enough detail to schedule it (a property and what is wanted). These go to the order form.
- "lead": someone asking about, pricing or requesting an inspection who is not booked yet. These go to the lead inbox.
- "contact": details of a person to keep, such as a real estate agent or a tradesperson, with no inspection being requested.
- "other": anything else.

reason: one short sentence, in plain words, saying why you chose that kind.

Fill "lead" only when kind is "lead", and "contact" only when kind is "contact"; otherwise leave their text fields as empty strings and services as an empty list. Copy details exactly as written and leave a field empty when the text does not state it. Never guess a phone number or address.
- lead.source: "Angi" when the text is an Angi lead, "Google Business" for Google, "Agent referral" when a real estate agent is sending the client, "Phone call" for a call or voicemail, otherwise "Website".
- lead.services: allowed slugs only. ${services.map((s) => `"${s.slug}" = ${s.name}`).join("; ")}.
- lead.city and contact.city: the city name only, without the state or ZIP code.
- lead.message: what they want, in one or two sentences, in their own words where possible.
- contact.type: "agent" for a real estate agent, "trade" for a contractor or tradesperson, otherwise "client".

Reply with a single JSON object matching the schema and nothing else.`;

export async function sortText(text: string): Promise<SortResult> {
  const reply = await chat(SORT_SYSTEM, `<pasted>\n${text}\n</pasted>`, {
    type: "json_schema",
    json_schema: { name: "sorted_text", strict: true, schema: sortJsonSchema },
  });
  let data: unknown;
  try {
    data = JSON.parse(reply.replace(/^```(?:json)?\s*|\s*```$/g, ""));
  } catch {
    throw new AiError(502, "unreadable");
  }
  const parsed = SortSchema.safeParse(data);
  if (!parsed.success) throw new AiError(502, "unreadable");
  return parsed.data;
}

/* ---------- Academy practice: run a lesson's prompt on the learner's own text ---------- */

export async function practice(prompt: string, input: string): Promise<string> {
  return chat(
    "You are being used inside a training exercise for the owners of a small home inspection company who are learning to write prompts. Follow the instructions in the user's message exactly as a capable assistant would, so they can see what their prompt produces. Reply with the result only.",
    `${prompt.trimEnd()}\n${input}`,
  );
}

export type DraftKind = "lead-reply" | "lead-follow-up" | "review-request" | "agent-thanks" | "agent-check-in";

const DRAFT_SYSTEM = `You draft short client messages for Cheryl Waldner, who handles scheduling and client care at 513 Home Inspections in Fairfield, Ohio. Her husband Andy Waldner is the inspector: InterNACHI Certified Professional Inspector, 25+ years in construction, licensed in Ohio. Reports are delivered the same day as the inspection. Phone: (513) 638-6893. Online booking: 513homeinspections.com/book.

Cheryl reviews and sends every message herself, so write something she can send as-is by text or email: warm, plain and brief, the way a small family business talks. Use the recipient's first name. No subject line, no placeholders in brackets, no emoji.

Stay inside what you were told. The details in the user message are everything you know, so do not state a price, an open time slot or an inspection finding unless it appears there. When the client asked for something you cannot confirm, say Cheryl will confirm it. Sign off as "Cheryl, 513 Home Inspections".

Reply with the message text only.`;

const DRAFT_TASK: Record<DraftKind, string> = {
  "lead-reply":
    "Write a first reply to this new lead. Acknowledge what they asked for, tell them the next step (book online or a quick call), and ask for any detail still needed to schedule, such as the property address or closing date. Under 90 words.",
  "lead-follow-up":
    "Write a friendly follow-up to a lead who was quoted or contacted and has gone quiet. No pressure; offer to answer questions and make booking easy. Under 60 words.",
  "review-request":
    "Write a thank-you that asks this client for a Google review now that their inspection report has been delivered. Mention it helps a small family business. Under 60 words. Cheryl will paste the review link after your text.",
  "agent-thanks":
    "Write a short thank-you to the real estate agent who referred this client. Mention the inspection is on the schedule or complete, per the details. Under 50 words.",
  "agent-check-in":
    "Write a short, genuine check-in to a real estate agent who has referred clients before but not recently. No sales pitch and no guilt; just keep the relationship warm and make it easy to send the next client. Use any detail given about how they like to work. Under 55 words.",
};

export async function draftMessage(kind: DraftKind, details: Record<string, string>): Promise<string> {
  const facts = Object.entries(details)
    .filter(([, value]) => value)
    .map(([key, value]) => `${key}: ${value}`)
    .join("\n");
  return chat(DRAFT_SYSTEM, `${DRAFT_TASK[kind]}\n\n<details>\n${facts}\n</details>`);
}

/** Maps failures to an HTTP status and a message that is safe to show in the hub. */
export function describeAiError(error: unknown): { status: number; message: string } {
  if (!(error instanceof AiError)) {
    return { status: 500, message: "Something went wrong." };
  }
  switch (error.status) {
    case 401:
    case 403:
      return { status: 401, message: "The OpenRouter key was rejected. Check OPENROUTER_API_KEY." };
    case 402:
      return { status: 402, message: "The OpenRouter account is out of credits. Add credits at openrouter.ai." };
    case 404:
      return { status: 502, message: `OpenRouter does not offer the model "${aiModel()}" for this request. Check OPENROUTER_MODEL.` };
    case 408:
    case 429:
      return { status: 429, message: "The AI is busy right now. Try again in a moment." };
    case 422:
      return { status: 422, message: "The AI declined this request. Try rewording the note." };
    case 503:
      return { status: 503, message: "Could not reach OpenRouter. Check the internet connection." };
    default:
      return {
        status: 502,
        message:
          error.message === "unreadable" || error.message === "empty" || error.message === "length"
            ? "The AI did not return a usable answer. Try again."
            : `OpenRouter returned an error (${error.status}).`,
      };
  }
}
