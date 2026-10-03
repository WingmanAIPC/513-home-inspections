import { z } from "zod";
import { draftBasic } from "@/lib/ai/basic";
import { AiUnavailable, describeAiError, draftMessage } from "@/lib/ai/openrouter";

const Body = z.object({
  kind: z.enum(["lead-reply", "lead-follow-up", "review-request", "agent-thanks", "agent-check-in"]),
  details: z.record(z.string(), z.string().max(4000)),
});

/** Drafts a short client or agent message for Cheryl to review and send. */
export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request." }, { status: 400 });
  const { kind, details } = parsed.data;

  try {
    return Response.json({ mode: "ai", text: await draftMessage(kind, details) });
  } catch (error) {
    if (error instanceof AiUnavailable) {
      return Response.json({ mode: "template", text: draftBasic(kind, details) });
    }
    const { status, message } = describeAiError(error);
    return Response.json({ error: message }, { status });
  }
}
