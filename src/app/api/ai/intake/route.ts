import { z } from "zod";
import { extractBasic } from "@/lib/ai/basic";
import { AiUnavailable, describeAiError, extractIntake } from "@/lib/ai/openrouter";

const Body = z.object({
  text: z.string().trim().min(10, "Paste a little more text first.").max(60_000, "That note is too long to read in one go."),
  today: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

/** Turns a pasted call note or transcript into intake form fields. */
export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid request." }, { status: 400 });
  }
  const { text, today } = parsed.data;

  try {
    return Response.json({ mode: "ai", fields: await extractIntake(text, today) });
  } catch (error) {
    if (error instanceof AiUnavailable) {
      return Response.json({ mode: "basic", fields: extractBasic(text) });
    }
    const { status, message } = describeAiError(error);
    return Response.json({ error: message }, { status });
  }
}
