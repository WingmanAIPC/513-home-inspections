import { z } from "zod";
import { ackMailbox, readMailbox } from "@/lib/intake/save";

// Local-only handoff. When Supabase is not configured, intake endpoints leave
// items in a file on this server. The Documents tab pulls them into the hub
// and then acknowledges them. With Supabase, items arrive through the database
// and this list stays empty.
//
// This route is behind the same sign-in as the rest of the hub (see src/proxy.ts).

export async function GET() {
  const items = await readMailbox();
  return Response.json({ items });
}

const Ack = z.object({ ids: z.array(z.string().min(1).max(80)).max(100) });

export async function POST(request: Request) {
  const parsed = Ack.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ ok: false }, { status: 400 });
  await ackMailbox(parsed.data.ids);
  return Response.json({ ok: true });
}
