"use client";

import { CalendarPlus, Download, FileLock2, LoaderCircle, Sparkles, Upload, Users } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { byDateTime, weeklyBrief } from "@/lib/hub/derive";
import { calendarFile, contactsCsv, decryptBackup, downloadFile, encryptBackup } from "@/lib/hub/exports";
import { hub } from "@/lib/hub/store";
import type { Contact, HubState } from "@/lib/hub/types";
import { addDays, todayISO } from "@/lib/utils";
import { Button, CopyButton, input } from "./ui";

function Tile({ icon, title, body, children }: { icon: ReactNode; title: string; body: string; children: ReactNode }) {
  return (
    <div className="flex h-full flex-col rounded-3xl border border-line bg-white p-5">
      <span className="grid size-10 place-items-center rounded-2xl bg-tint-blue text-navy">{icon}</span>
      <h3 className="mt-4 font-semibold text-ink">{title}</h3>
      <p className="mt-1 flex-1 text-sm leading-relaxed text-muted">{body}</p>
      <div className="mt-4">{children}</div>
    </div>
  );
}

/** Files and copies the owners can use right now, with no account connection. */
export function Handoffs({ state, contacts }: { state: HubState; contacts: Map<string, Contact> }) {
  const today = todayISO();
  const upcoming = state.inspections.filter((job) => job.date >= today && job.date <= addDays(today, 30)).sort(byDateTime);
  const agents = state.contacts.filter((c) => c.type === "agent");
  const brief = weeklyBrief(state, contacts);

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Tile
        icon={<CalendarPlus className="size-5" />}
        title="Jobs on your phone calendar"
        body={`Download the next 30 days (${upcoming.length} inspections) as a calendar file, then open it on any phone or computer.`}
      >
        <Button
          variant="outline"
          disabled={upcoming.length === 0}
          onClick={() => {
            downloadFile("513-inspections.ics", "text/calendar", calendarFile(upcoming, contacts));
            hub.logActivity("export", `Exported ${upcoming.length} inspections as a calendar file`);
          }}
        >
          <Download className="size-4" />
          Export calendar file
        </Button>
      </Tile>

      <Tile
        icon={<Users className="size-5" />}
        title="Your agent list"
        body={`A spreadsheet of your ${agents.length} agents for holiday cards, mailers or another tool.`}
      >
        <Button
          variant="outline"
          onClick={() => {
            downloadFile("513-agents.csv", "text/csv", contactsCsv(agents));
            hub.logActivity("export", `Exported ${agents.length} agents as a spreadsheet`);
          }}
        >
          <Download className="size-4" />
          Export agents
        </Button>
      </Tile>

      <Tile
        icon={<Sparkles className="size-5" />}
        title="Weekly brief for your AI"
        body="This week's schedule, open leads and numbers for Grok, Claude or ChatGPT. First names and cities only."
      >
        <CopyButton text={brief} label="Copy brief" onCopied={() => hub.logActivity("copy", "Copied the weekly brief (no contact details)")} />
      </Tile>

      <BackupTile state={state} />
    </div>
  );
}

function BackupTile({ state }: { state: HubState }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [passphrase, setPassphrase] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const ready = passphrase.length >= 8;

  async function save() {
    setBusy(true);
    setMessage(null);
    try {
      downloadFile(`513-hub-backup-${todayISO()}.513hub`, "application/json", await encryptBackup(state, passphrase));
      hub.logActivity("export", "Saved an encrypted backup of the hub");
      setMessage({ tone: "ok", text: "Backup saved. Keep the passphrase somewhere safe: it cannot be recovered." });
    } catch {
      setMessage({ tone: "error", text: "This browser could not create the backup." });
    } finally {
      setBusy(false);
    }
  }

  async function restore(file: File) {
    setBusy(true);
    setMessage(null);
    try {
      hub.replace(await decryptBackup(await file.text(), passphrase));
      hub.logActivity("import", "Restored the hub from an encrypted backup");
      setMessage({ tone: "ok", text: "Backup restored on this device." });
    } catch (err) {
      setMessage({
        tone: "error",
        text: err instanceof Error && err.message === "passphrase" ? "That passphrase does not open this backup." : "That file is not a hub backup.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Tile
      icon={<FileLock2 className="size-5" />}
      title={hub.remote ? "Keep a locked backup" : "Move the hub to another device"}
      body={
        hub.remote
          ? "Download everything as a locked file for safekeeping. Without the passphrase the file cannot be read. Restoring replaces the records in the database."
          : "Save everything as a locked file, then open it on Andy's phone or Cheryl's laptop. Without the passphrase the file cannot be read."
      }
    >
      <label className="grid gap-1.5 text-[13px] font-semibold text-ink">
        Passphrase (8 or more characters)
        <input
          type="password"
          value={passphrase}
          onChange={(event) => setPassphrase(event.target.value)}
          autoComplete="new-password"
          className={input}
        />
      </label>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="outline" disabled={!ready || busy} onClick={save}>
          {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Download className="size-4" />}
          Save backup
        </Button>
        <Button variant="ghost" disabled={!ready || busy} onClick={() => fileRef.current?.click()}>
          <Upload className="size-4" />
          Restore
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept=".513hub,application/json"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void restore(file);
            event.target.value = "";
          }}
        />
      </div>
      {message && (
        <p role="status" className={`mt-3 text-sm font-medium ${message.tone === "ok" ? "text-[#11603f]" : "text-brand-600"}`}>
          {message.text}
        </p>
      )}
    </Tile>
  );
}
