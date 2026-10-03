import { cookies } from "next/headers";
import { LOCK_COOKIE } from "@/lib/hub/lock";

export async function POST() {
  (await cookies()).delete(LOCK_COOKIE);
  return Response.json({ ok: true });
}
