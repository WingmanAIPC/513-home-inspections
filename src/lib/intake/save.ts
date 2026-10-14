import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { hasServiceKey, supabaseAdmin } from "@/lib/supabase/server";
import type { Proposal } from "@/lib/hub/types";

// Pending items wait here until the hub imports them.
// With Supabase they go straight into hub_settings (the same place agreements
// live) and show up on every signed-in device. Without it they sit in a local
// mailbox file until the Documents tab is opened on this server.

const FILE = path.join(process.cwd(), ".data", "intake-mailbox.json");
const PREFIX = "inbox:";

async function readFileItems(): Promise<Proposal[]> {
  try {
    const parsed = JSON.parse(await readFile(FILE, "utf8")) as unknown;
    return Array.isArray(parsed) ? (parsed as Proposal[]) : [];
  } catch {
    return [];
  }
}

async function writeFileItems(items: Proposal[]) {
  await mkdir(path.dirname(FILE), { recursive: true });
  await writeFile(FILE, JSON.stringify(items), "utf8");
}

export async function enqueueMailbox(items: Proposal[]) {
  const existing = await readFileItems();
  const ids = new Set(existing.map((item) => item.id));
  await writeFileItems([...items.filter((item) => !ids.has(item.id)), ...existing].slice(0, 100));
}

export async function readMailbox() {
  return readFileItems();
}

export async function ackMailbox(ids: string[]) {
  const drop = new Set(ids);
  const existing = await readFileItems();
  await writeFileItems(existing.filter((item) => !drop.has(item.id)));
}

/** Saves items for review. Returns where they landed. */
export async function saveProposals(items: Proposal[]): Promise<"database" | "mailbox"> {
  if (hasServiceKey()) {
    const supabase = supabaseAdmin();
    const { error } = await supabase.from("hub_settings").upsert(
      items.map((item) => ({ key: `${PREFIX}${item.id}`, value: item, updated_by: "intake" })),
      { onConflict: "key" },
    );
    if (!error) return "database";
  }
  await enqueueMailbox(items);
  return "mailbox";
}
