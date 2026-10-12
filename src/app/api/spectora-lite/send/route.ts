import { NextResponse } from "next/server";

// Demo endpoint for the Spectora-lite preview. It validates the request and
// confirms receipt; it does not send real email or touch any database.
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { agent?: string; slot?: string } | null;
  if (!body?.agent || !body?.slot) {
    return NextResponse.json({ ok: false, error: "Pick an agent and a time first." }, { status: 400 });
  }
  return NextResponse.json({ ok: true, agent: body.agent, slot: body.slot, confirmedAt: new Date().toISOString(), demo: true });
}
