"use client";

import { serviceLabels } from "./derive";
import { STATE_VERSION } from "./seed";
import type { Contact, ContactType, HubState, Inspection } from "./types";

// Hand-offs that work without any account connection: files the owners can
// open on their own devices. Everything here runs in the browser.

export function downloadFile(name: string, mime: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------- Calendar (.ics) ---------- */

const icsText = (value: string) => value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
const icsStamp = (date: string, time: string) => `${date.replace(/-/g, "")}T${time.replace(":", "")}00`;

/** Upcoming inspections as calendar events. Times are "floating", so they show in the phone's own time zone. */
export function calendarFile(jobs: Inspection[], contacts: Map<string, Contact>) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const events = jobs.map((job) => {
    const [h, m] = job.start.split(":").map(Number);
    const endMinutes = h! * 60 + m! + job.durationMin;
    const end = `${String(Math.floor(endMinutes / 60) % 24).padStart(2, "0")}:${String(endMinutes % 60).padStart(2, "0")}`;
    const client = contacts.get(job.clientId);
    const agent = job.agentId ? contacts.get(job.agentId) : undefined;
    const details = [
      client && `Client: ${client.name} ${client.phone}`,
      agent && `Buyer's agent: ${agent.name} ${agent.phone}`,
      job.access && `Access: ${job.access}`,
      job.notes && `Notes: ${job.notes}`,
    ].filter(Boolean);
    return [
      "BEGIN:VEVENT",
      `UID:${job.id}@513hub`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${icsStamp(job.date, job.start)}`,
      `DTEND:${icsStamp(job.date, end)}`,
      `SUMMARY:${icsText(`Inspection: ${serviceLabels(job.services)} (${client?.name ?? "client"})`)}`,
      `LOCATION:${icsText(`${job.address}, ${job.city}, OH ${job.zip}`)}`,
      `DESCRIPTION:${icsText(details.join("\n"))}`,
      "END:VEVENT",
    ].join("\r\n");
  });
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//513 Home Inspections//Hub//EN", "CALSCALE:GREGORIAN", ...events, "END:VCALENDAR"].join("\r\n");
}

/* ---------- Contacts (.csv) ---------- */

const csvCell = (value: string) => (/[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);

export function contactsCsv(contacts: Contact[]) {
  const rows = contacts.map((c) => [c.name, c.company ?? "", c.specialty ?? "", c.phone, c.email, c.city, c.notes]);
  return [["Name", "Company", "Trade", "Phone", "Email", "City", "Notes"], ...rows].map((row) => row.map(csvCell).join(",")).join("\n");
}

/** Splits CSV text into rows of cells, honouring quoted cells. */
function parseCsv(text: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(cell.trim());
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

export type ImportedContact = Omit<Contact, "id" | "createdAt" | "type">;

/**
 * Reads a contact export from other software. Returns null when the text does
 * not look like a table of people (it needs a header row with a name column).
 */
export function contactsFromCsv(text: string): ImportedContact[] | null {
  const rows = parseCsv(text);
  if (rows.length < 2) return null;
  const header = rows[0]!.map((h) => h.toLowerCase());
  const col = (...names: string[]) => header.findIndex((h) => names.some((name) => h === name || h.includes(name)));
  const first = col("first name", "firstname", "first");
  const last = col("last name", "lastname", "last");
  const full = header.findIndex((h) => h === "name" || h === "full name" || h === "contact" || h === "agent" || h === "agent name");
  if (full < 0 && first < 0) return null;

  const email = col("email", "e-mail");
  const phone = col("phone", "mobile", "cell");
  const company = col("company", "brokerage", "agency", "office", "organization");
  const city = col("city");
  const notes = col("notes", "note");
  const cell = (row: string[], index: number) => (index >= 0 ? (row[index] ?? "") : "");

  return rows
    .slice(1)
    .map((row) => ({
      name: (full >= 0 ? cell(row, full) : `${cell(row, first)} ${cell(row, last)}`).trim(),
      company: cell(row, company) || undefined,
      phone: cell(row, phone),
      email: cell(row, email),
      city: cell(row, city),
      notes: cell(row, notes),
    }))
    .filter((person) => person.name);
}

export const withType = (people: ImportedContact[], type: ContactType) => people.map((person) => ({ ...person, type }));

/* ---------- Encrypted backup ---------- */

// AES-GCM with a key stretched from the passphrase (PBKDF2, 250,000 rounds).
// Without the passphrase the file is unreadable, so it is safe to move by
// email, AirDrop or a USB stick.

const ROUNDS = 250_000;
const toBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const fromBase64 = (text: string) => Uint8Array.from(atob(text), (ch) => ch.charCodeAt(0));

async function deriveKey(passphrase: string, salt: Uint8Array<ArrayBuffer>) {
  const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(passphrase), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: ROUNDS, hash: "SHA-256" }, material, { name: "AES-GCM", length: 256 }, false, [
    "encrypt",
    "decrypt",
  ]);
}

export async function encryptBackup(state: HubState, passphrase: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const plain = new TextEncoder().encode(JSON.stringify(state));
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await deriveKey(passphrase, salt), plain));

  // Base64 in chunks: spreading a large array into String.fromCharCode overflows the call stack.
  let data = "";
  for (let i = 0; i < cipher.length; i += 0x6000) data += toBase64(cipher.subarray(i, i + 0x6000));
  return JSON.stringify({ format: "513hub-backup", v: 1, salt: toBase64(salt), iv: toBase64(iv), data });
}

/** Throws "passphrase" when the passphrase is wrong and "file" when the file is not a hub backup. */
export async function decryptBackup(text: string, passphrase: string): Promise<HubState> {
  let envelope: { format?: string; salt?: string; iv?: string; data?: string };
  try {
    envelope = JSON.parse(text);
  } catch {
    throw new Error("file");
  }
  if (envelope.format !== "513hub-backup" || !envelope.salt || !envelope.iv || !envelope.data) throw new Error("file");

  let plain: ArrayBuffer;
  try {
    plain = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: fromBase64(envelope.iv) },
      await deriveKey(passphrase, fromBase64(envelope.salt)),
      fromBase64(envelope.data),
    );
  } catch {
    throw new Error("passphrase");
  }
  const state = JSON.parse(new TextDecoder().decode(plain)) as HubState;
  if (!Array.isArray(state.leads) || !Array.isArray(state.inspections) || !Array.isArray(state.contacts)) throw new Error("file");
  // Backups from an older version may lack newer fields; fill them so the screens do not break.
  return {
    ...state,
    version: STATE_VERSION,
    activity: state.activity ?? [],
    lessonsDone: state.lessonsDone ?? [],
    toursSeen: state.toursSeen ?? [],
    templates: state.templates ?? [],
    documents: state.documents ?? [],
    inspectorSignature: state.inspectorSignature ?? "",
    reports: state.reports ?? [],
    proposals: state.proposals ?? [],
  };
}
