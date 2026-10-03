import { z } from "zod";
import { sortBasic } from "@/lib/ai/basic";
import { AiUnavailable, describeAiError, sortText } from "@/lib/ai/openrouter";

const Body = z.object({
  text: z.string().trim().min(10, "Paste a little more text first.").max(60_000, "That is too long to sort in one go."),
});

/** Smart inbox: decides whether pasted text is a booking, a lead or a contact, and pulls out the fields. */
export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid request." }, { status: 400 });
  }
  try {
    return Response.json({ mode: "ai", result: await sortText(parsed.data.text) });
  } catch (error) {
    if (error instanceof AiUnavailable) return Response.json({ mode: "basic", result: sortBasic(parsed.data.text) });
    const { status, message } = describeAiError(error);
    return Response.json({ error: message }, { status });
  }
}
