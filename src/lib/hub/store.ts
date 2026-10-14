"use client";

import { useMemo, useSyncExternalStore } from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { supabaseEnabled } from "@/lib/supabase/config";
import { newId } from "@/lib/utils";
import { buildSeed, SAMPLE_FEES, STATE_VERSION } from "./seed";
import type { Doc, DocSignature, Template } from "./documents";
import { blankReport } from "./spectora";
import type { Activity, ActivityKind, Contact, HubState, Inspection, Lead, LeadStage, Proposal, SpectoraReport } from "./types";

// The hub's data API. Screens only ever call `hub.*` and `useHub()`.
//
// Two backends sit behind it:
//   remote – Supabase is configured: records live in the database, every
//            change is saved there, and changes made on another device arrive
//            live. Requires a signed-in member.
//   local  – no Supabase: everything is kept in this browser's localStorage,
//            seeded with sample data. This is the demo mode.

const REMOTE = supabaseEnabled;
const KEY = "five13.hub";
/** Identifies this browser tab so it can ignore the echo of its own saves. */
const CLIENT_ID = newId("tab");

let state: HubState | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

/* ---------- Session and sync status (remote mode) ---------- */

export type HubUser = { id: string; email: string; name: string; avatar?: string };

export type HubSession =
  | { status: "local" }
  | { status: "checking" }
  | { status: "ready"; user: HubUser }
  | { status: "denied"; email: string }
  | { status: "setup"; message: string }
  | { status: "error"; message: string };

export type SyncPhase = "idle" | "saving" | "saved" | "error";

let session: HubSession = REMOTE ? { status: "checking" } : { status: "local" };
let syncPhase: SyncPhase = "idle";
let inFlight = 0;
let userId = "";

const setSession = (next: HubSession) => {
  session = next;
  notify();
};
const setSync = (next: SyncPhase) => {
  if (syncPhase === next) return;
  syncPhase = next;
  notify();
};

/* ---------- Local backend ---------- */

function loadLocal(): HubState {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as HubState;
      // Fields added since this browser last saved get their empty defaults.
      if (parsed.version === STATE_VERSION) return { ...emptyState(), ...parsed };
    }
  } catch {
    // Unreadable or blocked storage: fall through to a fresh seed.
  }
  return buildSeed();
}

function saveLocal(next: HubState) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked; the session still works in memory.
  }
}

/* ---------- Remote backend ---------- */

type Kind = "lead" | "contact" | "inspection" | "activity";
type RecordRow = { kind: Kind; id: string; data: unknown; updated_by?: string | null };
type SettingRow = { key: string; value: unknown; updated_by?: string | null };

const LISTS = { lead: "leads", contact: "contacts", inspection: "inspections", activity: "activity" } as const satisfies Record<Kind, keyof HubState>;
const KINDS = Object.keys(LISTS) as Kind[];
const lessonsKey = () => `lessons:${userId}`;
const toursKey = () => `tours:${userId}`;

export const emptyState = (): HubState => ({
  version: STATE_VERSION,
  leads: [],
  contacts: [],
  inspections: [],
  fees: { ...SAMPLE_FEES },
  lessonsDone: [],
  toursSeen: [],
  activity: [],
  templates: [],
  documents: [],
  inspectorSignature: "",
  reports: [],
  proposals: [],
});

/** Keeps every list in the order the screens expect, however rows arrive. */
function sorted(next: HubState): HubState {
  return {
    ...next,
    leads: [...next.leads].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    contacts: [...next.contacts].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    inspections: [...next.inspections].sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    activity: [...next.activity].sort((a, b) => b.at.localeCompare(a.at)),
    documents: [...next.documents].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    proposals: [...next.proposals].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  };
}

async function fetchAllRecords() {
  const supabase = supabaseBrowser();
  const rows: RecordRow[] = [];
  // The API returns at most 1,000 rows per request, so read in pages.
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from("hub_records").select("kind,id,data").order("kind").order("id").range(from, from + 999);
    if (error) throw error;
    rows.push(...((data ?? []) as RecordRow[]));
    if (!data || data.length < 1000) return rows;
  }
}

let started = false;

async function startRemote() {
  if (started) return;
  started = true;
  const supabase = supabaseBrowser();
  try {
    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;
    if (!user) {
      // The server guard normally redirects before this; cover a session that expired in an open tab.
      // A full page load (not a client-side route change) so no records linger in memory.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/hub/login");
      return;
    }
    const { data: member, error: memberError } = await supabase.rpc("is_hub_member");
    if (memberError) {
      setSession({ status: "setup", message: "The database tables are not set up yet. Run supabase/schema.sql in the Supabase SQL editor." });
      return;
    }
    if (member !== true) {
      setSession({ status: "denied", email: user.email ?? "" });
      return;
    }
    userId = user.id;

    const [records, settings] = await Promise.all([fetchAllRecords(), supabase.from("hub_settings").select("key,value")]);
    if (settings.error) throw settings.error;

    const next = emptyState();
    for (const row of records) (next[LISTS[row.kind]] as unknown[]).push(row.data);
    for (const row of (settings.data ?? []) as SettingRow[]) applySetting(next, row);
    state = sorted(next);

    const meta = user.user_metadata as { full_name?: string; name?: string; avatar_url?: string };
    setSession({
      status: "ready",
      user: { id: user.id, email: user.email ?? "", name: meta.full_name ?? meta.name ?? user.email ?? "Member", avatar: meta.avatar_url },
    });

    supabase
      .channel("hub")
      .on("postgres_changes", { event: "*", schema: "public", table: "hub_records" }, (payload) => {
        const row = (payload.eventType === "DELETE" ? payload.old : payload.new) as RecordRow;
        if (!state || !row?.kind || row.updated_by === CLIENT_ID) return;
        const list = LISTS[row.kind];
        const rest = (state[list] as { id: string }[]).filter((item) => item.id !== row.id);
        state = sorted({ ...state, [list]: payload.eventType === "DELETE" ? rest : [...rest, row.data] });
        notify();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "hub_settings" }, (payload) => {
        if (!state) return;
        const next = { ...state };
        if (payload.eventType === "DELETE") {
          const key = (payload.old as Partial<SettingRow>).key;
          if (!key) return;
          removeSetting(next, key);
        } else {
          const row = payload.new as SettingRow;
          if (!row?.key || row.updated_by === CLIENT_ID) return;
          applySetting(next, row);
        }
        state = sorted(next);
        notify();
      })
      .subscribe();
  } catch (error) {
    started = false;
    setSession({ status: "error", message: error instanceof Error ? error.message : "Could not load the hub. Check your connection and reload." });
  }
}

// hub_settings is a small key/value table. Besides the price list, lesson
// progress and which guided tours each person has seen, it also holds each agreement ("doc:<id>"), each edited template
// ("tpl:<id>"), the inspector's signature, Spectora report notes ("report:<inspection id>")
// and items waiting for a yes ("inbox:<id>"). No database change is required.
const DOC_PREFIX = "doc:";
const TEMPLATE_PREFIX = "tpl:";
const REPORT_PREFIX = "report:";
const INBOX_PREFIX = "inbox:";
const SIGNATURE_KEY = "signature";

function applySetting(target: HubState, row: SettingRow) {
  if (row.key === "fees" && row.value && typeof row.value === "object") target.fees = { ...SAMPLE_FEES, ...(row.value as Record<string, number>) };
  if (row.key === lessonsKey() && Array.isArray(row.value)) target.lessonsDone = row.value as string[];
  if (row.key === toursKey() && Array.isArray(row.value)) target.toursSeen = row.value as string[];
  if (row.key === SIGNATURE_KEY) target.inspectorSignature = typeof row.value === "string" ? row.value : "";
  if (row.key.startsWith(DOC_PREFIX) && row.value) {
    const doc = row.value as Doc;
    target.documents = [doc, ...target.documents.filter((item) => item.id !== doc.id)];
  }
  if (row.key.startsWith(TEMPLATE_PREFIX) && row.value) {
    const template = row.value as Template;
    target.templates = [...target.templates.filter((item) => item.id !== template.id), template];
  }
  if (row.key.startsWith(REPORT_PREFIX) && row.value) {
    const report = row.value as SpectoraReport;
    if (report.inspectionId) target.reports = [...target.reports.filter((item) => item.inspectionId !== report.inspectionId), report];
  }
  if (row.key.startsWith(INBOX_PREFIX) && row.value) {
    const proposal = row.value as Proposal;
    if (proposal.id) target.proposals = [proposal, ...target.proposals.filter((item) => item.id !== proposal.id)];
  }
}

function removeSetting(target: HubState, key: string) {
  if (key.startsWith(DOC_PREFIX)) target.documents = target.documents.filter((item) => item.id !== key.slice(DOC_PREFIX.length));
  if (key.startsWith(TEMPLATE_PREFIX)) target.templates = target.templates.filter((item) => item.id !== key.slice(TEMPLATE_PREFIX.length));
  if (key.startsWith(REPORT_PREFIX)) target.reports = target.reports.filter((item) => item.inspectionId !== key.slice(REPORT_PREFIX.length));
  if (key.startsWith(INBOX_PREFIX)) target.proposals = target.proposals.filter((item) => item.id !== key.slice(INBOX_PREFIX.length));
  if (key === SIGNATURE_KEY) target.inspectorSignature = "";
}

/** Works out what changed between two states and saves just that. */
function pushChanges(prev: HubState, next: HubState) {
  const supabase = supabaseBrowser();
  const jobs: PromiseLike<{ error: unknown }>[] = [];

  for (const kind of KINDS) {
    const before = prev[LISTS[kind]] as { id: string }[];
    const after = next[LISTS[kind]] as { id: string }[];
    if (before === after) continue;
    const beforeById = new Map(before.map((item) => [item.id, item]));
    const afterIds = new Set(after.map((item) => item.id));
    const changed = after.filter((item) => beforeById.get(item.id) !== item);
    const removed = before.filter((item) => !afterIds.has(item.id)).map((item) => item.id);

    for (let i = 0; i < changed.length; i += 200) {
      const rows = changed.slice(i, i + 200).map((item) => ({ kind, id: item.id, data: item, updated_by: CLIENT_ID }));
      jobs.push(supabase.from("hub_records").upsert(rows, { onConflict: "kind,id" }));
    }
    for (let i = 0; i < removed.length; i += 200) {
      jobs.push(supabase.from("hub_records").delete().eq("kind", kind).in("id", removed.slice(i, i + 200)));
    }
  }
  if (prev.fees !== next.fees) {
    jobs.push(supabase.from("hub_settings").upsert({ key: "fees", value: next.fees, updated_by: CLIENT_ID }));
  }
  if (prev.lessonsDone !== next.lessonsDone && userId) {
    jobs.push(supabase.from("hub_settings").upsert({ key: lessonsKey(), value: next.lessonsDone, updated_by: CLIENT_ID }));
  }
  if (prev.toursSeen !== next.toursSeen && userId) {
    jobs.push(supabase.from("hub_settings").upsert({ key: toursKey(), value: next.toursSeen, updated_by: CLIENT_ID }));
  }
  if (prev.inspectorSignature !== next.inspectorSignature) {
    jobs.push(
      next.inspectorSignature
        ? supabase.from("hub_settings").upsert({ key: SIGNATURE_KEY, value: next.inspectorSignature, updated_by: CLIENT_ID })
        : supabase.from("hub_settings").delete().eq("key", SIGNATURE_KEY),
    );
  }
  const syncKeyed = <T,>(prefix: string, idOf: (item: T) => string, before: T[], after: T[]) => {
    if (before === after) return;
    const beforeById = new Map(before.map((item) => [idOf(item), item]));
    const afterIds = new Set(after.map(idOf));
    const changed = after.filter((item) => beforeById.get(idOf(item)) !== item);
    const removed = before.filter((item) => !afterIds.has(idOf(item))).map((item) => `${prefix}${idOf(item)}`);
    if (changed.length) {
      jobs.push(supabase.from("hub_settings").upsert(changed.map((item) => ({ key: `${prefix}${idOf(item)}`, value: item, updated_by: CLIENT_ID }))));
    }
    if (removed.length) jobs.push(supabase.from("hub_settings").delete().in("key", removed));
  };
  syncKeyed(DOC_PREFIX, (item) => item.id, prev.documents, next.documents);
  syncKeyed(TEMPLATE_PREFIX, (item) => item.id, prev.templates, next.templates);
  syncKeyed(REPORT_PREFIX, (item) => item.inspectionId, prev.reports, next.reports);
  syncKeyed(INBOX_PREFIX, (item) => item.id, prev.proposals, next.proposals);
  if (jobs.length === 0) return;

  inFlight += 1;
  setSync("saving");
  Promise.all(jobs)
    .then((results) => {
      inFlight -= 1;
      if (results.some((result) => result.error)) setSync("error");
      else if (inFlight === 0 && syncPhase !== "error") setSync("saved");
    })
    .catch(() => {
      inFlight -= 1;
      setSync("error");
    });
}

/* ---------- Shared plumbing ---------- */

function persist(next: HubState) {
  const prev = state;
  state = next;
  if (REMOTE) {
    if (prev) pushChanges(prev, next);
  } else saveLocal(next);
  notify();
}

function getSnapshot() {
  if (!state && !REMOTE) {
    state = loadLocal();
    saveLocal(state);
  }
  return state;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (REMOTE) {
    void startRemote();
    return () => {
      listeners.delete(listener);
    };
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY) {
      state = loadLocal();
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Applies a change. Does nothing while the hub is still loading. */
const update = (fn: (current: HubState) => HubState) => {
  const current = getSnapshot();
  if (current) persist(fn(current));
};

export const hub = {
  /** True when records are stored in the database rather than this browser. */
  remote: REMOTE,

  addLead(lead: Omit<Lead, "id" | "createdAt" | "stage" | "notes"> & Partial<Pick<Lead, "stage" | "notes">>) {
    const created: Lead = { stage: "new", notes: "", ...lead, id: newId("ld"), createdAt: new Date().toISOString() };
    update((s) => ({ ...s, leads: [created, ...s.leads] }));
    return created;
  },
  updateLead(id: string, patch: Partial<Lead>) {
    update((s) => ({ ...s, leads: s.leads.map((l) => (l.id === id ? { ...l, ...patch } : l)) }));
  },
  setLeadStage(id: string, stage: LeadStage) {
    hub.updateLead(id, { stage });
  },
  removeLead(id: string) {
    update((s) => ({ ...s, leads: s.leads.filter((l) => l.id !== id) }));
  },
  addContact(contact: Omit<Contact, "id" | "createdAt">) {
    const created: Contact = { ...contact, id: newId(contact.type.slice(0, 2)), createdAt: new Date().toISOString() };
    update((s) => ({ ...s, contacts: [created, ...s.contacts] }));
    return created;
  },
  updateContact(id: string, patch: Partial<Contact>) {
    update((s) => ({ ...s, contacts: s.contacts.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
  },
  addInspection(job: Omit<Inspection, "id" | "createdAt">) {
    const created: Inspection = { ...job, id: newId("in"), createdAt: new Date().toISOString() };
    update((s) => ({ ...s, inspections: [...s.inspections, created] }));
    return created;
  },
  updateInspection(id: string, patch: Partial<Inspection>) {
    update((s) => ({ ...s, inspections: s.inspections.map((j) => (j.id === id ? { ...j, ...patch } : j)) }));
  },
  setFee(serviceId: string, fee: number) {
    update((s) => ({ ...s, fees: { ...s.fees, [serviceId]: fee } }));
  },
  toggleLesson(lessonId: string) {
    update((s) => ({
      ...s,
      lessonsDone: s.lessonsDone.includes(lessonId)
        ? s.lessonsDone.filter((id) => id !== lessonId)
        : [...s.lessonsDone, lessonId],
    }));
  },
  /** Remembers that these guided tours have been shown, so they do not start on their own again. */
  markToursSeen(tourIds: string[]) {
    update((s) => {
      const added = tourIds.filter((id) => !s.toursSeen.includes(id));
      return added.length ? { ...s, toursSeen: [...s.toursSeen, ...added] } : s;
    });
  },
  /** Every tab shows its tour again the next time it is opened. */
  resetTours() {
    update((s) => ({ ...s, toursSeen: [] }));
  },
  /** Records something that left the hub (sent to AI, copied, exported). Keeps the latest 40. */
  logActivity(kind: ActivityKind, detail: string) {
    const entry: Activity = { id: newId("ac"), at: new Date().toISOString(), kind, detail };
    update((s) => ({ ...s, activity: [entry, ...s.activity].slice(0, 40) }));
  },
  addContacts(contacts: Omit<Contact, "id" | "createdAt">[]) {
    const now = new Date().toISOString();
    const created = contacts.map((contact) => ({ ...contact, id: newId(contact.type.slice(0, 2)), createdAt: now }));
    update((s) => ({ ...s, contacts: [...created, ...s.contacts] }));
    return created.length;
  },
  /* ----- Agreements ----- */

  /** Saves an edited or new template. */
  saveTemplate(template: Template) {
    const saved = { ...template, updatedAt: new Date().toISOString() };
    update((s) => ({ ...s, templates: [...s.templates.filter((item) => item.id !== saved.id), saved] }));
  },
  /** Drops the owners' version: a starter goes back to its original wording, a custom template is deleted. */
  removeTemplate(id: string) {
    update((s) => ({ ...s, templates: s.templates.filter((item) => item.id !== id) }));
  },
  addDocuments(docs: Doc[]) {
    update((s) => ({ ...s, documents: [...docs, ...s.documents] }));
  },
  updateDocument(id: string, patch: Partial<Doc>) {
    update((s) => ({ ...s, documents: s.documents.map((doc) => (doc.id === id ? { ...doc, ...patch } : doc)) }));
  },
  removeDocument(id: string) {
    update((s) => ({ ...s, documents: s.documents.filter((doc) => doc.id !== id) }));
  },
  /** Records a signature taken on this device, and ticks the job's "Agreement signed" once every document is signed. */
  signDocument(id: string, signature: DocSignature) {
    update((s) => {
      const documents = s.documents.map((doc) => (doc.id === id ? { ...doc, status: "signed" as const, signature } : doc));
      const signed = documents.find((doc) => doc.id === id);
      const outstanding = documents.some((doc) => doc.inspectionId === signed?.inspectionId && doc.status !== "signed" && doc.status !== "void");
      return {
        ...s,
        documents,
        inspections:
          signed && !outstanding
            ? s.inspections.map((job) => (job.id === signed.inspectionId && !job.agreementSigned ? { ...job, agreementSigned: true } : job))
            : s.inspections,
      };
    });
  },
  setInspectorSignature(image: string) {
    update((s) => ({ ...s, inspectorSignature: image }));
  },

  /* ----- Spectora notes and the review queue ----- */

  saveReport(report: SpectoraReport) {
    const saved = { ...report, updatedAt: new Date().toISOString() };
    update((s) => ({ ...s, reports: [...s.reports.filter((item) => item.inspectionId !== saved.inspectionId), saved] }));
  },
  /** Pulls items from the server mailbox into the review queue. Duplicates are skipped. */
  receiveProposals(items: Proposal[]) {
    const fresh = items.filter((item) => item && typeof item.id === "string" && typeof item.kind === "string" && typeof item.summary === "string");
    if (!fresh.length) return;
    update((s) => {
      const ids = new Set(s.proposals.map((item) => item.id));
      const added = fresh.filter((item) => !ids.has(item.id));
      return added.length ? { ...s, proposals: [...added, ...s.proposals] } : s;
    });
  },
  /**
   * Says yes to one waiting item and files it where that kind of record already lives.
   * Report notes and schedule changes need an inspection. Returns null when it cannot.
   */
  approveProposal(id: string, inspectionId?: string): { href: string; message: string } | null {
    const current = getSnapshot();
    const item = current?.proposals.find((proposal) => proposal.id === id);
    if (!current || !item) return null;

    const target = inspectionId || (item.kind === "report" ? item.report.inspectionId : item.kind === "schedule" ? item.schedule.inspectionId : undefined);
    if ((item.kind === "report" || item.kind === "schedule") && (!target || !current.inspections.some((job) => job.id === target))) return null;

    const at = new Date().toISOString();
    let href = "/hub/documents?tab=spectora";
    let message = "Saved.";

    if (item.kind === "lead") {
      href = "/hub/leads";
      message = "Added to Leads.";
    } else if (item.kind === "contact") {
      href = `/hub/contacts?tab=${item.contact.type}`;
      message = "Added to Contacts.";
    } else if (item.kind === "schedule") {
      href = "/hub/schedule";
      message = "Schedule updated.";
    } else {
      href = `/hub/documents?tab=spectora&job=${target}&step=review`;
      message = "Notes added. Review them, then copy them into Spectora.";
    }

    update((s) => {
      const pending = s.proposals.find((proposal) => proposal.id === id);
      if (!pending) return s;
      const proposals = s.proposals.filter((proposal) => proposal.id !== id);
      const activity = [{ id: newId("ac"), at, kind: "import" as const, detail: pending.summary }, ...s.activity].slice(0, 40);

      if (pending.kind === "lead") {
        const lead: Lead = { ...pending.lead, id: newId("ld"), createdAt: at };
        return { ...s, proposals, activity, leads: [lead, ...s.leads] };
      }
      if (pending.kind === "contact") {
        const contact: Contact = { ...pending.contact, id: newId(pending.contact.type.slice(0, 2)), createdAt: at };
        return { ...s, proposals, activity, contacts: [contact, ...s.contacts] };
      }
      if (pending.kind === "schedule") {
        const jobId = target!;
        if (!s.inspections.some((job) => job.id === jobId)) return s;
        const { date, start, durationMin, access } = pending.schedule;
        return {
          ...s,
          proposals,
          activity,
          inspections: s.inspections.map((job) =>
            job.id === jobId ? { ...job, ...(date ? { date } : {}), ...(start ? { start } : {}), ...(durationMin ? { durationMin } : {}), ...(access ? { access } : {}) } : job,
          ),
        };
      }

      const jobId = target!;
      if (!s.inspections.some((job) => job.id === jobId)) return s;
      const existing = s.reports.find((report) => report.inspectionId === jobId) ?? blankReport(jobId);
      const incoming = pending.report.findings ?? [];
      const findings = [...existing.findings];
      for (const finding of incoming) {
        if (findings.some((item) => item.area === finding.area && item.title === finding.title)) continue;
        findings.push({ ...finding, id: newId("fn"), photo: finding.photo ?? "" });
      }
      const transcript = pending.report.transcript?.trim() ?? "";
      const mergedTranscript = !transcript ? existing.transcript : !existing.transcript ? transcript : existing.transcript.includes(transcript) ? existing.transcript : `${existing.transcript}\n\n${transcript}`;
      const report: SpectoraReport = {
        inspectionId: jobId,
        areas: [...new Set([...existing.areas, ...(pending.report.areas ?? []), ...findings.map((finding) => finding.area).filter((area) => area !== "General")])],
        findings,
        transcript: mergedTranscript,
        updatedAt: at,
      };
      return { ...s, proposals, activity, reports: [...s.reports.filter((item) => item.inspectionId !== jobId), report] };
    });

    return { href, message };
  },
  dismissProposal(id: string) {
    update((s) => {
      const item = s.proposals.find((proposal) => proposal.id === id);
      if (!item) return s;
      return {
        ...s,
        proposals: s.proposals.filter((proposal) => proposal.id !== id),
        activity: [{ id: newId("ac"), at: new Date().toISOString(), kind: "import" as const, detail: `Set aside: ${item.summary}` }, ...s.activity].slice(0, 40),
      };
    });
  },

  /** Swaps in a whole saved state (used when restoring a backup). */
  replace(next: HubState) {
    persist(sorted({ ...next, version: STATE_VERSION }));
  },
  /** Demo mode: back to the starting examples. */
  reset() {
    persist(buildSeed());
  },
  /** Adds the example records on top of whatever is already there. Nothing is removed. */
  addSampleData() {
    const seed = buildSeed();
    const merge = <T extends { id: string }>(existing: T[], samples: T[]) => {
      const ids = new Set(existing.map((item) => item.id));
      return [...existing, ...samples.filter((item) => !ids.has(item.id))];
    };
    update((s) =>
      sorted({
        ...s,
        leads: merge(s.leads, seed.leads),
        contacts: merge(s.contacts, seed.contacts),
        inspections: merge(s.inspections, seed.inspections),
        reports: [...s.reports, ...seed.reports.filter((report) => !s.reports.some((item) => item.inspectionId === report.inspectionId))],
        proposals: merge(s.proposals, seed.proposals),
      }),
    );
  },
  /** Removes every lead, contact, inspection, agreement and Spectora note. Prices and lesson progress stay. */
  eraseAll() {
    update((s) => ({ ...s, leads: [], contacts: [], inspections: [], activity: [], documents: [], reports: [], proposals: [] }));
  },
  async signOut() {
    if (REMOTE) await supabaseBrowser().auth.signOut();
    // A full page load so the signed-out browser keeps no records in memory.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/hub/login");
  },
};

/** The hub's records. Null during server render, the first client paint, and while loading from the database. */
export function useHub() {
  return useSyncExternalStore(subscribe, getSnapshot, () => null);
}

const serverSession: HubSession = REMOTE ? { status: "checking" } : { status: "local" };

/** Who is signed in, or why the hub cannot be shown. */
export function useHubSession() {
  return useSyncExternalStore(
    subscribe,
    () => session,
    () => serverSession,
  );
}

/** Whether the latest change has reached the database. Always "idle" in demo mode. */
export function useSyncPhase() {
  return useSyncExternalStore(
    subscribe,
    () => syncPhase,
    () => "idle" as SyncPhase,
  );
}

export function useContactMap(state: HubState | null) {
  return useMemo(() => new Map((state?.contacts ?? []).map((c) => [c.id, c])), [state?.contacts]);
}
