import { intakeIssue, PlaudBody, proposalFromPlaud } from "@/lib/intake/schema";
import { bearerStatus, intakeError, withinRateLimit } from "@/lib/intake/guard";
import { saveProposals } from "@/lib/intake/save";

// Plaud (or any tool that can POST JSON) drops a walkthrough transcript here.
// It waits in Documents → Spectora until someone says yes. It does not
// create an inspection or a report by itself.
//
// Auth: Authorization: Bearer $PLAUD_INTAKE_TOKEN

export async function POST(request: Request) {
  const auth = bearerStatus(request, "PLAUD_INTAKE_TOKEN");
  if (auth === "off") return intakeError(503, "The Plaud connection is not turned on yet.");
  if (auth === "rejected") return intakeError(401, "That token was not recognized.");
  if (!withinRateLimit(request)) return intakeError(429, "Too many notes at once. Wait a few minutes and try again.");

  const type = request.headers.get("content-type") ?? "";
  let body: unknown;
  try {
    if (type.includes("text/plain")) {
      body = { transcript: await request.text() };
    } else {
      body = await request.json();
    }
  } catch {
    return intakeError(400, "Send the transcript as JSON or plain text.");
  }

  // Accept either { transcript } or { text } so a simple webhook works.
  if (body && typeof body === "object" && !("transcript" in body) && "text" in body) {
    body = { ...(body as object), transcript: (body as { text?: unknown }).text };
  }

  const parsed = PlaudBody.safeParse(body);
  if (!parsed.success) {
    return intakeError(400, intakeIssue(parsed.error));
  }

  const item = proposalFromPlaud(parsed.data);
  const stored = await saveProposals([item]);
  return Response.json({ ok: true, stored, count: 1, ids: [item.id] });
}
