import { AssistantBody, intakeIssue, proposalsFromAssistant } from "@/lib/intake/schema";
import { bearerStatus, intakeError, withinRateLimit } from "@/lib/intake/guard";
import { saveProposals } from "@/lib/intake/save";

// Grok Bot / OPBOT (or any assistant with the token) sends leads, contacts,
// schedule changes, and inspection notes here. Each one waits in Documents →
// Spectora until someone says yes. Saying yes files it in the tab that
// already owns that kind of record.
//
// Auth: Authorization: Bearer $ASSISTANT_INTAKE_TOKEN

export async function POST(request: Request) {
  const auth = bearerStatus(request, "ASSISTANT_INTAKE_TOKEN");
  if (auth === "off") return intakeError(503, "The assistant connection is not turned on yet.");
  if (auth === "rejected") return intakeError(401, "That token was not recognized.");
  if (!withinRateLimit(request)) return intakeError(429, "Too many updates at once. Wait a few minutes and try again.");

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return intakeError(400, "Send the update as JSON.");
  }

  // A single item is accepted, as well as { items: [...] }.
  if (body && typeof body === "object" && "kind" in body && !("items" in body)) {
    body = { items: [body] };
  }

  const parsed = AssistantBody.safeParse(body);
  if (!parsed.success) {
    return intakeError(400, intakeIssue(parsed.error));
  }

  const items = proposalsFromAssistant(parsed.data.items);
  const stored = await saveProposals(items);
  return Response.json({ ok: true, stored, count: items.length, ids: items.map((item) => item.id) });
}
