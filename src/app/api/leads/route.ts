import { z } from "zod";

// Receives booking requests from the public site. Until a database exists, the
// request is forwarded to LEAD_WEBHOOK_URL (Zapier, Make, a Slack hook, etc.)
// when that is configured. With no webhook set, `delivered` is false and the
// form tells the visitor to call or use the online scheduler instead.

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

  const lead: Partial<typeof parsed.data> = { ...parsed.data };
  delete lead.company;
  const webhook = process.env.LEAD_WEBHOOK_URL;
  if (!webhook) return Response.json({ ok: true, delivered: false });

  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...lead, source: "Website", receivedAt: new Date().toISOString() }),
    });
    return Response.json({ ok: true, delivered: res.ok });
  } catch {
    return Response.json({ ok: true, delivered: false });
  }
}
