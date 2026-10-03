import { z } from "zod";
import { newId } from "@/lib/utils";
import { hasServiceKey, supabaseAdmin } from "@/lib/supabase/server";

// Receives booking requests from the public website and delivers them:
//   1. into the hub's Lead inbox, when the Supabase database is configured;
//   2. to LEAD_WEBHOOK_URL as JSON (a Make.com or Zapier catch hook), when set.
// `delivered` is true when at least one of those worked. When neither is
// configured the form tells the visitor to call or book online instead.

const LeadSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(40),
  email: z.union([z.literal(""), z.email().max(200)]).default(""),
  address: z.string().trim().max(200).default(""),
  city: z.string().trim().max(80).default(""),
  services: z.array(z.string().max(60)).max(12).default([]),
  preferredDate: z.string().max(20).default(""),
  message: z.string().trim().max(2000).default(""),
  // Honeypot: real visitors never see or fill this field.
  company: z.string().max(0).optional(),
});

/** At most this many website requests are accepted per ten minutes, to blunt a spam flood. */
const FLOOD_LIMIT = 20;

async function saveToHub(lead: z.infer<typeof LeadSchema>): Promise<"saved" | "flood" | "failed"> {
  const supabase = supabaseAdmin();
  const since = new Date(Date.now() - 10 * 60_000).toISOString();
  const recent = await supabase
    .from("hub_records")
    .select("id", { count: "exact", head: true })
    .eq("kind", "lead")
    .eq("updated_by", "website")
    .gte("updated_at", since);
  if ((recent.count ?? 0) >= FLOOD_LIMIT) return "flood";

  const id = newId("ld");
  const { error } = await supabase.from("hub_records").insert({
    kind: "lead",
    id,
    updated_by: "website",
    data: {
      id,
      name: lead.name,
      phone: lead.phone,
      email: lead.email,
      source: "Website",
      services: lead.services,
      address: lead.address,
      city: lead.city,
      message: lead.message,
      stage: "new",
      createdAt: new Date().toISOString(),
      ...(lead.preferredDate ? { preferredDate: lead.preferredDate } : {}),
      notes: "",
    },
  });
  return error ? "failed" : "saved";
}

async function sendToWebhook(url: string, lead: object) {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...lead, source: "Website", receivedAt: new Date().toISOString() }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const parsed = LeadSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ ok: false, error: "Please check the form and try again." }, { status: 400 });
  }
  const lead = parsed.data;
  delete lead.company;

  let delivered = false;
  if (hasServiceKey()) {
    const result = await saveToHub(lead);
    if (result === "flood") {
      return Response.json({ ok: false, error: "We are getting a lot of requests right now. Please call us instead." }, { status: 429 });
    }
    delivered = result === "saved";
  }
  const webhook = process.env.LEAD_WEBHOOK_URL;
  if (webhook && (await sendToWebhook(webhook, lead))) delivered = true;

  return Response.json({ ok: true, delivered });
}
