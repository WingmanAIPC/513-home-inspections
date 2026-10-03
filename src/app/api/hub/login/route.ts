import { cookies } from "next/headers";
import { LOCK_COOKIE, LOCK_MAX_AGE, lockEnabled, passcodeMatches, sessionToken } from "@/lib/hub/lock";

export async function POST(request: Request) {
  if (!lockEnabled()) return Response.json({ ok: true });

  const body = (await request.json().catch(() => null)) as { passcode?: unknown } | null;
  const guess = typeof body?.passcode === "string" ? body.passcode : "";

  if (!guess || !(await passcodeMatches(guess))) {
    // A fixed pause makes guessing passcodes slow.
    await new Promise((resolve) => setTimeout(resolve, 800));
    return Response.json({ ok: false, error: "That passcode is not right." }, { status: 401 });
  }

  (await cookies()).set(LOCK_COOKIE, await sessionToken(guess), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: LOCK_MAX_AGE,
  });
  return Response.json({ ok: true });
}
