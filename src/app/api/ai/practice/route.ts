import { z } from "zod";
import { AiUnavailable, describeAiError, practice } from "@/lib/ai/openrouter";
import { findLesson } from "@/lib/hub/academy";

const Body = z.object({
  lessonId: z.string().max(60),
  input: z.string().trim().min(10, "Add some text to try the prompt on.").max(12_000, "That is too long for a practice run."),
});

/**
 * Academy practice box: runs a lesson's own prompt on the learner's text.
 * The prompt comes from the lesson data on the server, never from the browser,
 * so this endpoint cannot be used as a general-purpose AI proxy.
 */
export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid request." }, { status: 400 });
  }
  const lesson = findLesson(parsed.data.lessonId);
  if (!lesson?.prompt || !lesson.practice) return Response.json({ error: "This lesson has no practice." }, { status: 404 });

  try {
    return Response.json({ mode: "ai", text: await practice(lesson.prompt.text, parsed.data.input) });
  } catch (error) {
    if (error instanceof AiUnavailable) return Response.json({ mode: "off" });
    const { status, message } = describeAiError(error);
    return Response.json({ error: message }, { status });
  }
}
