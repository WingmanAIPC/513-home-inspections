import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { services } from "@/lib/site/services";

// Claude calls for the hub. Both functions throw AiUnavailable when no
// credentials are configured, and the API routes fall back to the built-in
// (non-AI) parser and templates so the screens always work.

const MODEL = "claude-opus-5-5";
// Lets Anthropic re-run a declined request on its recommended fallback model.
const FALLBACK_BETA = "server-side-fallback-2026-07-01";

export class AiUnavailable extends Error {}

export const hasClaude = () => Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);

function client() {
  if (!hasClaude()) throw new AiUnavailable("No Anthropic credentials configured.");
  return new Anthropic();
}

const SERVICE_SLUGS = services.map((s) => s.slug) as [string, ...string[]];

const IntakeSchema = z.object({
  clientName: z.string(),
  clientPhone: z.string(),
  clientEmail: z.string(),
  agentName: z.string(),
  agentCompany: z.string(),
  agentPhone: z.string(),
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

const INTAKE_SYSTEM = `You turn raw notes into an inspection order for 513 Home Inspections, a home inspection company in Fairfield, Ohio. The notes are usually a Plaud voice-recorder transcript or summary of a phone call between the scheduler (Cheryl) and a home buyer, seller, investor or real estate agent. They can also be a pasted email or text thread.

Fill each field from what the notes actually say. This order is used to schedule an inspector and write an agreement, so a wrong value is worse than a missing one: leave a text field as an empty string when the notes do not state it, and never guess a phone number, address, date or year.

Field guidance:
- services: choose from the allowed slugs only. ${services.map((s) => `"${s.slug}" = ${s.name}`).join("; ")}. A general "home inspection" for a buyer is "residential-home-inspection". Include add-ons that were requested or agreed to, not ones that were only mentioned in passing.
- date: YYYY-MM-DD, only when a specific inspection date was agreed. Today's date is given in the user message so you can resolve phrases like "next Tuesday". Otherwise empty.
- start: 24-hour HH:MM when a time was agreed, otherwise empty.
- yearBuilt and sqft: digits only.
- occupied and utilitiesOn: default to true unless the notes say the home is vacant or utilities are off.
- access: how the inspector gets in (lockbox, code, who will meet him), in one sentence.
- notes: anything else the inspector should know before arriving, such as the closing date, the client's specific worries, pets, or builder restrictions. Keep it brief and factual.`;

export async function extractIntake(text: string, today: string): Promise<IntakeFields> {
  const response = await client().beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    betas: [FALLBACK_BETA],
    fallbacks: "default",
    output_config: { effort: "low", format: betaZodOutputFormat(IntakeSchema) },
    system: INTAKE_SYSTEM,
    messages: [{ role: "user", content: `Today is ${today}.\n\n<notes>\n${text}\n</notes>` }],
  });
  if (response.stop_reason === "refusal" || !response.parsed_output) {
    throw new Error("Claude could not read these notes.");
  }
  return response.parsed_output;
}

export type DraftKind = "lead-reply" | "lead-follow-up" | "review-request" | "agent-thanks";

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
};

export async function draftMessage(kind: DraftKind, details: Record<string, string>): Promise<string> {
  const facts = Object.entries(details)
    .filter(([, value]) => value)
    .map(([key, value]) => `${key}: ${value}`)
    .join("\n");

  const response = await client().beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    betas: [FALLBACK_BETA],
    fallbacks: "default",
    output_config: { effort: "low" },
    system: DRAFT_SYSTEM,
    messages: [{ role: "user", content: `${DRAFT_TASK[kind]}\n\n<details>\n${facts}\n</details>` }],
  });
  if (response.stop_reason === "refusal") throw new Error("Claude declined to draft this message.");

  const text = response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("")
    .trim();
  if (!text) throw new Error("Claude returned an empty draft.");
  return text;
}

/** Maps SDK errors to an HTTP status and a message that is safe to show in the hub. */
export function describeAiError(error: unknown): { status: number; message: string } {
  if (error instanceof Anthropic.AuthenticationError) {
    return { status: 401, message: "The Anthropic API key was rejected. Check ANTHROPIC_API_KEY." };
  }
  if (error instanceof Anthropic.RateLimitError) {
    return { status: 429, message: "Claude is busy right now. Try again in a moment." };
  }
  if (error instanceof Anthropic.APIConnectionError) {
    return { status: 503, message: "Could not reach Claude. Check the internet connection." };
  }
  if (error instanceof Anthropic.APIError) {
    return { status: 502, message: `Claude returned an error (${error.status ?? "unknown"}).` };
  }
  return { status: 500, message: error instanceof Error ? error.message : "Something went wrong." };
}
