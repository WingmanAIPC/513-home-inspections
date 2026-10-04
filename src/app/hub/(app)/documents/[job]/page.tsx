"use client";

import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Ban, Check, FilePlus2, Mail, MessageSquare, Printer, RefreshCw, Smartphone, X } from "lucide-react";
import { use, useState } from "react";
import { DocumentPaper } from "@/components/docs/paper";
import { SignPanel } from "@/components/docs/sign-panel";
import { DocStatusChip } from "@/components/docs/status";
import { useHubState } from "@/components/hub/shell";
import { btn, Button, Card, CopyButton, PageHeader } from "@/components/hub/ui";
import { DOC_STATUS_LABEL, ohioChecklist, sha256, signedContent } from "@/lib/hub/documents";
import { PACKET_LABEL, packetFor, refreshDoc } from "@/lib/hub/packets";
import { useServerStatus } from "@/lib/hub/status";
import { hub } from "@/lib/hub/store";
import { business } from "@/lib/site/business";
import { cn, formatDay } from "@/lib/utils";

const when = (iso?: string) => (iso ? new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "");

export default function PacketPage({ params }: PageProps<"/hub/documents/[job]">) {
  const { job: jobId } = use(params);
  const state = useHubState();
  const server = useServerStatus();
  const packet = packetFor(state, jobId);
  const [activeId, setActiveId] = useState("");
  const [signing, setSigning] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  if (!packet) notFound();
  const { job, client, live, waiting } = packet;
  const active = live.find((doc) => doc.id === activeId) ?? live[0];
  const anchor = waiting[0] ?? live[0];
  const firstName = client?.name.split(" ")[0] ?? "there";
  const signedDoc = live.find((doc) => doc.signature);
  const mainAgreement = live.find((doc) => doc.kind === "agreement");

  // Links only work when the database is connected and the server can read it for the client.
  const canLink = Boolean(server?.signing);
  const link = anchor && typeof window !== "undefined" ? `${window.location.origin}/sign/${anchor.id}#${anchor.token}` : "";
  const message = `Hi ${firstName}, this is Cheryl with ${business.name}. Before your inspection at ${job.address} on ${formatDay(job.date, { weekday: "long", month: "long", day: "numeric" })}, please review and sign your agreement here: ${link}`;

  function markSent() {
    const now = new Date().toISOString();
    for (const doc of waiting) if (doc.status === "draft") hub.updateDocument(doc.id, { status: "sent", sentAt: now });
    hub.logActivity("copy", `Shared ${firstName}'s signing link`);
  }

  async function signInPerson(name: string, image: string) {
    const signedAt = new Date().toISOString();
    for (const doc of waiting) {
      hub.signDocument(doc.id, { name, image, signedAt, method: "in-person", userAgent: navigator.userAgent.slice(0, 300), hash: await sha256(signedContent(doc)) });
    }
    setSigning(false);
    window.scrollTo({ top: 0 });
  }

  if (live.length === 0) {
    return (
      <>
        <BackLink />
        <PageHeader title="Documents" accent="cancelled" lead={`${client?.name ?? "This client"}'s documents for ${job.address} were cancelled.`}>
          <Link href={`/hub/documents/new?job=${job.id}`} className={btn("brand")}>
            <FilePlus2 className="size-4" />
            Create new documents
          </Link>
        </PageHeader>
      </>
    );
  }

  // Signing in person takes over the whole screen so the device can be handed to the client.
  if (signing) {
    return (
      <div className="fixed inset-0 z-[80] overflow-y-auto bg-paper">
        <div className="blueprint flex items-center justify-between gap-4 bg-navy px-5 py-4 text-white">
          <p className="text-sm font-semibold">Hand the device to {firstName} to review and sign.</p>
          <button type="button" onClick={() => setSigning(false)} className="flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-sm font-semibold hover:bg-white/20">
            <X className="size-4" />
            Cancel
          </button>
        </div>
        <div className="space-y-4 px-4 py-6 sm:px-6">
          {waiting.map((doc) => (
            <DocumentPaper key={doc.id} doc={doc} />
          ))}
          <SignPanel titles={waiting.map((doc) => doc.title)} expectedName={client?.name ?? ""} onSign={signInPerson} />
        </div>
      </div>
    );
  }

  const checklist = mainAgreement ? ohioChecklist(mainAgreement) : [];
  const passed = checklist.filter((item) => item.ok).length;

  return (
    <>
      <div className="print:hidden">
        <BackLink />
        <PageHeader title={client?.name ?? "Agreement"} lead={`${job.address}, ${job.city} · inspection ${formatDay(job.date, { weekday: "long", month: "long", day: "numeric" })}`}>
          <DocStatusChip status={packet.status} label={PACKET_LABEL[packet.status]} className="px-3.5 py-2 text-sm" />
        </PageHeader>
      </div>

      <div className="grid items-start gap-3 xl:grid-cols-[1fr_23rem]">
        {/* The document */}
        <div className="min-w-0">
          {live.length > 1 && (
            <div className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto print:hidden">
              {live.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setActiveId(doc.id)}
                  className={cn(
                    "flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition",
                    doc.id === active?.id ? "border-navy bg-navy text-white" : "border-line bg-white text-muted hover:text-ink",
                  )}
                >
                  {doc.status === "signed" && <Check className="size-3.5" strokeWidth={3} />}
                  {doc.title}
                </button>
              ))}
            </div>
          )}
          {active && <DocumentPaper doc={active} />}
        </div>

        {/* What to do with it */}
        <div className="no-scrollbar space-y-3 xl:sticky xl:top-20 xl:max-h-[calc(100dvh-6rem)] xl:overflow-y-auto xl:rounded-3xl print:hidden">
          {waiting.length > 0 ? (
            <Card className="p-5">
              <h2 className="font-semibold text-ink">Get it signed</h2>
              <p className="mt-1 text-sm text-muted">
                {live.length === 1 ? "One link, one signature." : `One link covers all ${waiting.length} unsigned documents, and ${firstName} signs once.`}
              </p>

              <Button variant="brand" className="mt-4 h-12 w-full text-[15px]" onClick={() => setSigning(true)}>
                <Smartphone className="size-4" />
                Sign now on this device
              </Button>

              <div className="my-4 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.12em] text-subtle">
                <span className="h-px flex-1 bg-line" />
                or send the link
                <span className="h-px flex-1 bg-line" />
              </div>

              {canLink ? (
                <>
                  <p className="truncate rounded-2xl bg-paper px-3.5 py-3 font-mono text-xs text-ink/70">{link.replace(/#.*/, "#••••••••")}</p>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <CopyButton text={link} label="Copy" onCopied={markSent} className="px-0" />
                    <a href={`sms:${client?.phone.replace(/\D/g, "") ?? ""}?&body=${encodeURIComponent(message)}`} onClick={markSent} className={btn("outline", "px-0")}>
                      <MessageSquare className="size-4" />
                      Text
                    </a>
                    <a
                      href={`mailto:${client?.email ?? ""}?subject=${encodeURIComponent(`Your inspection agreement: ${job.address}`)}&body=${encodeURIComponent(message)}`}
                      onClick={markSent}
                      className={btn("outline", "px-0")}
                    >
                      <Mail className="size-4" />
                      Email
                    </a>
                  </div>
                  <p className="mt-3 text-xs text-subtle">The message opens in your own app with the link filled in. You press send.</p>
                </>
              ) : (
                <p className="rounded-2xl bg-tint-peach px-3.5 py-3 text-sm text-ink/85">
                  Signing links need the database connected, so the client&apos;s phone can reach the document. Signing on this device works now.
                </p>
              )}
            </Card>
          ) : (
            <Card className="p-5">
              <span className="grid size-11 place-items-center rounded-full bg-tint-mint text-[#11794d]">
                <Check className="size-5" strokeWidth={3} />
              </span>
              <h2 className="mt-3 font-semibold text-ink">Signed by {signedDoc?.signature?.name}</h2>
              <p className="mt-1 text-sm text-muted">
                {when(signedDoc?.signature?.signedAt)} · {signedDoc?.signature?.method === "in-person" ? "in person, on this device" : "through the private link"}
              </p>
              <p className="mt-3 text-sm text-ink/80">The job&apos;s &ldquo;Agreement signed&rdquo; step was ticked for you.</p>
              <div className="mt-4 grid gap-2">
                <Button onClick={() => window.print()}>
                  <Printer className="size-4" />
                  Print or save as PDF
                </Button>
                {canLink && <CopyButton text={link} label="Copy the client's copy link" />}
              </div>
              <p className="mt-3 text-xs text-subtle">
                Ohio asks that the client receives a copy within three business days.{" "}
                {canLink ? "The link shows their signed copy, or print one and hand it over." : "Print or save it and give the client a copy."}
              </p>
            </Card>
          )}

          {/* Timeline */}
          <Card className="p-5">
            <h2 className="font-semibold text-ink">Progress</h2>
            <ol className="mt-4 space-y-4">
              {(
                [
                  ["Created", live.map((doc) => doc.createdAt).sort()[0], true],
                  ["Sent to the client", live.map((doc) => doc.sentAt).filter(Boolean).sort()[0], live.some((doc) => doc.sentAt)],
                  ["Opened", live.map((doc) => doc.viewedAt).filter(Boolean).sort()[0], live.some((doc) => doc.viewedAt)],
                  ["Signed", signedDoc?.signature?.signedAt, packet.status === "signed"],
                ] as const
              ).map(([label, at, done], index, list) => (
                <li key={label} className="relative flex gap-3">
                  {index < list.length - 1 && <span aria-hidden className={cn("absolute left-[11px] top-6 h-[calc(100%-4px)] w-0.5", done ? "bg-navy" : "bg-line")} />}
                  <span className={cn("relative z-10 grid size-6 shrink-0 place-items-center rounded-full border-2", done ? "border-navy bg-navy text-white" : "border-line bg-white")}>
                    {done && <Check className="size-3.5" strokeWidth={3} />}
                  </span>
                  <span className="-mt-0.5">
                    <span className={cn("block text-sm font-semibold", done ? "text-ink" : "text-subtle")}>{label}</span>
                    <span className="block text-xs text-muted">{done ? when(at) || "Marked in person" : "Not yet"}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Card>

          {/* Contract checklist */}
          {mainAgreement && (
            <Card className="p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-semibold text-ink">Ohio contract checklist</h2>
                <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold tabular-nums", passed === checklist.length ? "bg-tint-mint text-[#11603f]" : "bg-tint-peach text-[#8a4b12]")}>
                  {passed}/{checklist.length}
                </span>
              </div>
              <ul className="mt-3 space-y-2">
                {checklist.map((item) => (
                  <li key={item.label} className="flex gap-2.5 text-sm">
                    <span className={cn("mt-0.5 grid size-4 shrink-0 place-items-center rounded-full", item.ok ? "bg-[#11794d] text-white" : "border-2 border-line")}>
                      {item.ok && <Check className="size-2.5" strokeWidth={4} />}
                    </span>
                    <span>
                      <span className={item.ok ? "text-ink/80" : "font-semibold text-ink"}>{item.label}</span>
                      {!item.ok && <span className="block text-xs text-muted">{item.hint}</span>}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-subtle">What Ohio&apos;s home inspector rule (OAC 1301:17-1-16) says a home inspection contract must contain. A guide, not legal advice.</p>
            </Card>
          )}

          {/* Per-document status and housekeeping */}
          <Card className="p-5">
            <h2 className="font-semibold text-ink">Documents</h2>
            <ul className="mt-3 space-y-2">
              {live.map((doc) => (
                <li key={doc.id} className="flex items-center justify-between gap-3 text-sm">
                  <span className="truncate text-ink/85">{doc.title}</span>
                  <DocStatusChip status={doc.status} label={DOC_STATUS_LABEL[doc.status]} />
                </li>
              ))}
            </ul>
            <div className="mt-4 grid gap-2">
              <Link href={`/hub/documents/new?job=${job.id}`} className={btn("soft")}>
                <FilePlus2 className="size-4" />
                Add another document
              </Link>
              {waiting.length > 0 && (
                <>
                  <Button variant="soft" onClick={() => waiting.forEach((doc) => hub.updateDocument(doc.id, refreshDoc(state, doc)))}>
                    <RefreshCw className="size-4" />
                    Update from the inspection
                  </Button>
                  <Button variant="ghost" onClick={() => window.print()}>
                    <Printer className="size-4" />
                    Print this document
                  </Button>
                  {confirmCancel ? (
                    <div className="flex gap-2">
                      <Button
                        variant="brand"
                        className="flex-1"
                        onClick={() => {
                          waiting.forEach((doc) => hub.updateDocument(doc.id, { status: "void" }));
                          setConfirmCancel(false);
                        }}
                      >
                        Yes, cancel them
                      </Button>
                      <Button variant="outline" onClick={() => setConfirmCancel(false)}>
                        Keep
                      </Button>
                    </div>
                  ) : (
                    <Button variant="ghost" className="text-muted" onClick={() => setConfirmCancel(true)}>
                      <Ban className="size-4" />
                      Cancel unsigned documents
                    </Button>
                  )}
                </>
              )}
            </div>
            {waiting.length > 0 && <p className="mt-3 text-xs text-subtle">Cancelling stops the signing link from working. Signed documents are kept.</p>}
          </Card>

          <Link href={`/hub/inspections?job=${job.id}`} className="block text-center text-sm font-medium text-muted underline underline-offset-4 hover:text-ink">
            Open the inspection
          </Link>
        </div>
      </div>
    </>
  );
}

function BackLink() {
  return (
    <Link href="/hub/documents" className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
      <ArrowLeft className="size-4" />
      Documents
    </Link>
  );
}
