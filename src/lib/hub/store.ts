"use client";

import { useMemo, useSyncExternalStore } from "react";
import { newId } from "@/lib/utils";
import { buildSeed, STATE_VERSION } from "./seed";
import type { Contact, HubState, Inspection, Lead, LeadStage } from "./types";

// Browser-only store. Everything is kept in localStorage so the hub works as a
// self-contained demo. The functions below are the whole data API: swapping in
// a real database later means reimplementing this file, not the screens.

const KEY = "five13.hub";

let state: HubState | null = null;
const listeners = new Set<() => void>();

function load(): HubState {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as HubState;
      if (parsed.version === STATE_VERSION) return parsed;
    }
  } catch {
    // Unreadable or blocked storage: fall through to a fresh seed.
  }
  return buildSeed();
}

function persist(next: HubState) {
  state = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked; the session still works in memory.
  }
  listeners.forEach((listener) => listener());
}

function getSnapshot() {
  if (!state) {
    state = load();
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
  }
  return state;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY) {
      state = load();
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const update = (fn: (current: HubState) => HubState) => persist(fn(getSnapshot()));

export const hub = {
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
  reset() {
    persist(buildSeed());
  },
};

/** Returns null during server render and the first client paint. */
export function useHub() {
  return useSyncExternalStore(subscribe, getSnapshot, () => null);
}

export function useContactMap(state: HubState | null) {
  return useMemo(() => new Map((state?.contacts ?? []).map((c) => [c.id, c])), [state?.contacts]);
}
