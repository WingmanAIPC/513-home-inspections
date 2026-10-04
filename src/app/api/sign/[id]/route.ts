import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { sha256, signedContent, type Doc } from "@/lib/hub/documents";
import { hasServiceKey, supabaseAdmin } from "@/lib/supabase/server";

// The client's side of signing. A signing link carries a document id in its
// path and an unguessable key after the "#", which the page sends here in a
// header. Whoever holds the key can read and sign the documents created
// together for that inspection, and nothing else.
//
// These routes use the service role because the client has no account. They
// only ever touch the documents matching the key, and the inspection's
// "agreement signed" tick.

const ID = /^d[a-z0-9]{6,24}$/;
const KEY = /^[a-f0-9]{48}$/;

const sameKey = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const withoutKey = (doc: Doc) => {
  const copy: Partial<Doc> = { ...doc };
  delete copy.token;
  return copy as Omit<Doc, "token">;
};
const publicView = (docs: Doc[]) =>
  docs
    .map(withoutKey)
    .sort((a, b) => (a.kind === b.kind ? a.title.localeCompare(b.title) : a.kind === "agreement" ? -1 : 1));

/** Every live document that shares the link's key, or a status explaining why there are none. */
async function packet(id: string, key: string): Promise<{ docs: Doc[] } | { status: number; error: string }> {
  if (!hasServiceKey()) return { status: 503, error: "Online signing is not switched on yet." };
  if (!ID.test(id) || !KEY.test(key)) return { status: 404, error: "This signing link is not valid." };

  const supabase = supabaseAdmin();
  const { data: row } = await supabase.from("hub_settings").select("value").eq("key", `doc:${id}`).maybeSingle();
  const anchor = row?.value as Doc | undefined;
  if (!anchor || !sameKey(anchor.token, key)) return { status: 404, error: "This signing link is not valid." };

  const { data: rows, error } = await supabase
    .from("hub_settings")
    .select("value")
    .like("key", "doc:%")
    .eq("value->>inspectionId", anchor.inspectionId)
    .eq("value->>token", anchor.token);
  if (error) return { status: 502, error: "The documents could not be loaded. Please try again." };

  const docs = (rows ?? []).map((item) => item.value as Doc).filter((doc) => doc.status !== "void");
  if (docs.length === 0) return { status: 410, error: "These documents were cancelled. Please contact us for a new link." };
  return { docs };
}

const save = (doc: Doc) =>
  supabaseAdmin().from("hub_settings").update({ value: doc, updated_by: "client" }).eq("key", `doc:${doc.id}`);

export async function GET(request: Request, { params }: RouteContext<"/api/sign/[id]">) {
  const { id } = await params;
  const found = await packet(id, request.headers.get("x-sign-key") ?? "");
  if ("error" in found) return Response.json({ error: found.error }, { status: found.status });

  // The first time the client opens the link, note it so the hub can show "Opened".
  const now = new Date().toISOString();
  const docs = await Promise.all(
    found.docs.map(async (doc) => {
      if (doc.status !== "sent" && doc.status !== "draft") return doc;
      const opened: Doc = { ...doc, status: "viewed", viewedAt: now, sentAt: doc.sentAt ?? now };
      await save(opened);
      return opened;
    }),
  );
  return Response.json({ docs: publicView(docs) }, { headers: { "Cache-Control": "no-store" } });
}

const Body = z.object({
  key: z.string(),
  name: z.string().trim().min(3, "Please type your full name.").max(120),
  image: z
    .string()
    .startsWith("data:image/png;base64,", "Please draw your signature.")
    .max(400_000, "That signature image is too large. Clear it and sign again."),
  agreed: z.literal(true, "Please tick the box to confirm."),
});

export async function POST(request: Request, { params }: RouteContext<"/api/sign/[id]">) {
  const { id } = await params;
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid request." }, { status: 400 });

  const found = await packet(id, parsed.data.key);
  if ("error" in found) return Response.json({ error: found.error }, { status: found.status });

  const signedAt = new Date().toISOString();
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const userAgent = request.headers.get("user-agent")?.slice(0, 300);

  const docs: Doc[] = [];
  for (const doc of found.docs) {
    if (doc.status === "signed") {
      docs.push(doc);
      continue;
    }
    const signed: Doc = {
      ...doc,
      status: "signed",
      signature: {
        name: parsed.data.name,
        image: parsed.data.image,
        signedAt,
        method: "link",
        ip,
        userAgent,
        hash: await sha256(signedContent(doc)),
      },
    };
    const { error } = await save(signed);
    if (error) return Response.json({ error: "Your signature could not be saved. Please try again." }, { status: 502 });
    docs.push(signed);
  }

  // Tick "Agreement signed" on the job once nothing for that inspection is still waiting.
  const supabase = supabaseAdmin();
  const inspectionId = docs[0]!.inspectionId;
  const { data: all } = await supabase.from("hub_settings").select("value").like("key", "doc:%").eq("value->>inspectionId", inspectionId);
  const waiting = (all ?? []).some((item) => {
    const status = (item.value as Doc).status;
    return status !== "signed" && status !== "void";
  });
  if (!waiting) {
    const { data: job } = await supabase.from("hub_records").select("data").eq("kind", "inspection").eq("id", inspectionId).maybeSingle();
    if (job?.data && !(job.data as { agreementSigned?: boolean }).agreementSigned) {
      await supabase
        .from("hub_records")
        .update({ data: { ...(job.data as object), agreementSigned: true }, updated_by: "client" })
        .eq("kind", "inspection")
        .eq("id", inspectionId);
    }
  }

  return Response.json({ docs: publicView(docs) }, { headers: { "Cache-Control": "no-store" } });
}
