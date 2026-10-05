"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Database, KeyRound, LockKeyhole, LockKeyholeOpen, ShieldCheck, X } from "lucide-react";
import { useState } from "react";
import { Handoffs } from "@/components/hub/handoffs";
import { IntegrationMap, type MapNode } from "@/components/hub/integration-map";
import { useHubState } from "@/components/hub/shell";
import { SmartInbox } from "@/components/hub/smart-inbox";
import { btn, Card, Chip, Drawer, PageHeader } from "@/components/hub/ui";
import { flows, statusCopy, tools, type ConnectionStatus, type Tool } from "@/lib/hub/connections";
import { useServerStatus } from "@/lib/hub/status";
import { useContactMap, useHubSession } from "@/lib/hub/store";
import type { ActivityKind } from "@/lib/hub/types";
import { cn, timeAgo } from "@/lib/utils";

const activityLabel: Record<ActivityKind, string> = { ai: "AI", export: "File", copy: "Copy", import: "Import" };

export default function ConnectionsPage() {
  const state = useHubState();
  const contacts = useContactMap(state);
  const server = useServerStatus();
  const session = useHubSession();
  const [openId, setOpenId] = useState<string | null>(null);

  // Two tools depend on server configuration, so their status is checked live.
  const resolve = (tool: Tool): Tool => {
    if (tool.id === "ai" && server?.ai) {
      return { ...tool, status: "live", today: `Connected through OpenRouter (model: ${server.model}). It reads call notes, sorts the Smart inbox and writes the drafts in Leads, Inspections and Contacts.` };
    }
    if (tool.id === "website" && server?.leadDelivery) {
      return { ...tool, status: "live", statusLabel: undefined, today: "Every request from the website lands in the Lead inbox on all your devices.", sends: ["Nothing leaves the hub: the request is saved straight into your database"], next: undefined };
    }
    return tool;
  };
  const resolved = tools.map(resolve);
  const statusOf = (id: string) => resolved.find((tool) => tool.id === id)!.status;
  const groups = [...new Set(resolved.map((tool) => tool.group))];
  const tally = (status: ConnectionStatus) => resolved.filter((tool) => tool.status === status).length;
  const active = resolved.find((tool) => tool.id === openId) ?? null;

  const sources: MapNode[] = [
    { label: "Website form", note: statusOf("website") === "live" ? "Straight to Lead inbox" : "This device only", status: statusOf("website") },
    { label: "Plaud call notes", note: "Paste into Smart inbox", status: "manual" },
    { label: "Angi and Google leads", note: "Paste into Smart inbox", status: "manual" },
    { label: "Contact lists", note: "Drop a CSV file", status: "manual" },
    { label: "Gmail inbox", note: "Not connected", status: "setup" },
  ];
  const destinations: MapNode[] = [
    { label: "Spectora", note: "Copy the order", status: "manual" },
    { label: "Phone calendar", note: "Calendar file", status: "manual" },
    { label: "Messages and Mail", note: "Drafts open in your apps", status: "live" },
    { label: "Grok, Claude, ChatGPT", note: "Weekly brief", status: "manual" },
    { label: "Hub AI", note: server?.ai ? "Reads and drafts" : "No key yet", status: statusOf("ai") },
  ];

  return (
    <>
      <PageHeader title="Your tools," accent="connected" lead="How information moves between your tools, what is truly wired up, and what never leaves the hub." />

      <div className="grid gap-3 xl:grid-cols-[1.5fr_1fr]">
        <Card data-tour="conn-map" className="blueprint-light p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold tracking-tight">The map</h2>
            <div className="flex gap-1.5">
              {(["live", "manual", "setup"] as const).map((status) => (
                <Chip key={status} className={statusCopy[status].className}>
                  {tally(status)} {statusCopy[status].label.toLowerCase()}
                </Chip>
              ))}
            </div>
          </div>
          <div className="mt-5 hidden md:block">
            <IntegrationMap sources={sources} destinations={destinations} />
          </div>
          {/* Phones get the same story as a list */}
          <ul className="mt-4 space-y-2 md:hidden">
            {[...sources.map((node) => ({ ...node, dir: "in" })), ...destinations.map((node) => ({ ...node, dir: "out" }))].map((node) => (
              <li key={node.label} className="flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 text-sm">
                <span>
                  <span className="block font-semibold text-ink">{node.label}</span>
                  <span className="block text-xs text-muted">
                    {node.dir === "in" ? "Into the hub" : "Out of the hub"} · {node.note}
                  </span>
                </span>
                <span className={cn("size-2.5 shrink-0 rounded-full", node.status === "live" ? "bg-[#1a9d63]" : node.status === "manual" ? "bg-navy" : "bg-[#b5aea0]")} />
              </li>
            ))}
          </ul>
        </Card>

        {/* Security */}
        <Card data-tour="conn-security" className="p-5 sm:p-7">
          <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <ShieldCheck className="size-5 text-[#11794d]" />
            Security
          </h2>
          <ul className="mt-4 space-y-3">
            {server?.access === "google" ? (
              <SecurityRow
                ok
                icon={LockKeyhole}
                title="Google sign-in is required"
                body={`Only Google accounts on the member list can open the hub or use its AI.${session.status === "ready" ? ` You are signed in as ${session.user.email}.` : ""}`}
              />
            ) : (
              <SecurityRow
                ok={server?.access === "passcode"}
                icon={server?.access === "passcode" ? LockKeyhole : LockKeyholeOpen}
                title={server?.access === "passcode" ? "Hub lock is on" : "Hub lock is off"}
                body={
                  server?.access === "passcode"
                    ? "A shared passcode is required to open the hub or use its AI."
                    : "Anyone with the link can open the hub. Connect Supabase for Google sign-in, or set HUB_PASSCODE for a shared passcode."
                }
              />
            )}
            <SecurityRow
              ok={Boolean(server?.ai)}
              neutral={!server?.ai}
              icon={KeyRound}
              title={server?.ai ? "AI key is kept on the server" : "No AI key set"}
              body={server?.ai ? "This browser never sees the key, and the AI only receives the text you ask it to work on." : "The hub is using its basic reader and templates. Nothing is sent to an AI."}
            />
            {server?.database ? (
              <SecurityRow
                ok
                icon={Database}
                title="Records live in your database"
                body="Leads, inspections and contacts are stored in your Supabase database, readable only by members, and stay in step across your devices."
              />
            ) : (
              <SecurityRow
                ok={false}
                neutral
                icon={Database}
                title="Records stay on this device"
                body="Demo mode: everything is stored in this browser only, with no backup and no sharing between devices."
              />
            )}
          </ul>

          <h3 className="mt-6 text-[13px] font-semibold text-ink">What has left the hub</h3>
          {state.activity.length === 0 ? (
            <p className="mt-2 rounded-2xl bg-paper px-4 py-3 text-sm text-muted">Nothing yet. Each copy, export and AI request is listed here.</p>
          ) : (
            <ul className="mt-2 divide-y divide-line rounded-2xl bg-paper px-4">
              {state.activity.slice(0, 6).map((item) => (
                <li key={item.id} className="flex items-start gap-3 py-2.5 text-sm">
                  <span className="mt-0.5 w-12 shrink-0 rounded-md bg-white py-0.5 text-center text-[10px] font-bold uppercase tracking-wide text-navy">
                    {activityLabel[item.kind]}
                  </span>
                  <span className="min-w-0 flex-1 text-ink/85">{item.detail}</span>
                  <span className="shrink-0 text-xs text-subtle">{timeAgo(item.at)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div data-tour="conn-inbox" className="mt-3">
        <SmartInbox />
      </div>

      <SectionTitle title="Hand-offs you can use today" lead="No sign-ins needed. Each one is a file or a copy that you control." />
      <div data-tour="conn-handoffs">
        <Handoffs state={state} contacts={contacts} />
      </div>

      <SectionTitle title="What the hub does for you" lead="Each row is one hand-off." />
      <Card className="p-3 sm:p-4">
        <ul className="grid gap-2 lg:grid-cols-2">
          {flows.map((flow) => {
            const row = (
              <>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-ink">
                    <span className="rounded-full bg-white px-2.5 py-1 shadow-soft">{flow.from}</span>
                    <ArrowRight className="size-3.5 text-subtle" />
                    <span className="rounded-full bg-navy px-2.5 py-1 text-white">{flow.to}</span>
                  </span>
                  <span className="mt-2 block text-sm font-semibold text-ink">{flow.title}</span>
                  <span className="block text-sm text-muted">{flow.detail}</span>
                </span>
                <Chip className={statusCopy[flow.status].className}>{statusCopy[flow.status].label}</Chip>
              </>
            );
            const cls = "flex h-full items-start gap-3 rounded-2xl bg-paper p-4";
            return (
              <li key={flow.id}>
                {flow.href ? (
                  <Link href={flow.href} className={cn(cls, "transition hover:bg-tint-sand")}>
                    {row}
                  </Link>
                ) : (
                  <div className={cls}>{row}</div>
                )}
              </li>
            );
          })}
        </ul>
      </Card>

      {groups.map((group, index) => (
        <section key={group} data-tour={index === 0 ? "conn-tools" : undefined}>
          <SectionTitle title={group} />
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {resolved
              .filter((tool) => tool.group === group)
              .map((tool) => (
                <li key={tool.id}>
                  <button
                    type="button"
                    onClick={() => setOpenId(tool.id)}
                    className="flex h-full w-full flex-col rounded-3xl border border-line bg-white p-5 text-left transition hover:border-ink/20 hover:shadow-soft"
                  >
                    <span className="flex w-full items-start justify-between gap-3">
                      <span className="flex items-center gap-3">
                        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-navy text-sm font-bold text-white">
                          {tool.name.slice(0, 2)}
                        </span>
                        <span>
                          <span className="block font-semibold text-ink">{tool.name}</span>
                          <span className="block text-xs text-muted">{tool.method}</span>
                        </span>
                      </span>
                      <Chip className={statusCopy[tool.status].className}>{tool.statusLabel ?? statusCopy[tool.status].label}</Chip>
                    </span>
                    <span className="mt-4 block flex-1 text-sm leading-relaxed text-ink/80">{tool.today}</span>
                    <span className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-navy">
                      How it connects
                      <ArrowRight className="size-4" />
                    </span>
                  </button>
                </li>
              ))}
          </ul>
        </section>
      ))}

      <Drawer
        open={Boolean(active)}
        onClose={() => setOpenId(null)}
        title={active?.name ?? "Connection"}
        subtitle={
          active && (
            <span className="flex flex-wrap items-center gap-2">
              <Chip className={statusCopy[active.status].className}>{active.statusLabel ?? statusCopy[active.status].label}</Chip>
              {active.method}
            </span>
          )
        }
      >
        {active && (
          <>
            <p className="leading-relaxed text-ink/85">{active.today}</p>

            <Card className="p-5">
              <p className="text-[13px] font-semibold text-ink">How to use it</p>
              <ol className="mt-3 space-y-3">
                {active.steps.map((step, index) => (
                  <li key={step} className="flex gap-3 text-sm text-ink/85">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-navy text-xs font-semibold text-white">{index + 1}</span>
                    <span className="pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>
            </Card>

            <Card className="p-5">
              <p className="text-[13px] font-semibold text-ink">What it shares</p>
              <ul className="mt-3 space-y-2">
                {active.sends.map((item) => (
                  <li key={item} className="flex gap-3 text-sm text-ink/85">
                    <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-navy" />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-[13px] font-semibold text-ink">What it can never do</p>
              <ul className="mt-3 space-y-2">
                {active.never.map((item) => (
                  <li key={item} className="flex gap-3 text-sm text-ink/85">
                    <X className="mt-0.5 size-4 shrink-0 text-brand" />
                    {item}
                  </li>
                ))}
              </ul>
            </Card>

            {active.next && (
              <p className="rounded-2xl bg-tint-peach px-4 py-3 text-sm leading-relaxed text-ink/85">
                <span className="font-semibold text-ink">Next step: </span>
                {active.next}
              </p>
            )}
            {active.action &&
              (active.action.href.startsWith("/") ? (
                <Link href={active.action.href} className={btn("primary", "self-start")}>
                  {active.action.label}
                  <ArrowRight className="size-4" />
                </Link>
              ) : (
                <a href={active.action.href} target="_blank" rel="noopener noreferrer" className={btn("primary", "self-start")}>
                  {active.action.label}
                  <ArrowUpRight className="size-4" />
                </a>
              ))}
          </>
        )}
      </Drawer>
    </>
  );
}

function SectionTitle({ title, lead }: { title: string; lead?: string }) {
  return (
    <div className="mb-3 mt-9">
      <h2 className="text-lg font-semibold tracking-tight text-ink">{title}</h2>
      {lead && <p className="text-sm text-muted">{lead}</p>}
    </div>
  );
}

function SecurityRow({
  ok,
  neutral,
  icon: Icon,
  title,
  body,
}: {
  ok: boolean;
  neutral?: boolean;
  icon: typeof KeyRound;
  title: string;
  body: string;
}) {
  return (
    <li className="flex gap-3">
      <span
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-xl",
          ok ? "bg-tint-mint text-[#11794d]" : neutral ? "bg-tint-sand text-muted" : "bg-tint-peach text-[#8a4b12]",
        )}
      >
        <Icon className="size-4" />
      </span>
      <span>
        <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
          {title}
          {ok && <Check className="size-3.5 text-[#11794d]" strokeWidth={3} />}
        </span>
        <span className="block text-sm leading-relaxed text-muted">{body}</span>
      </span>
    </li>
  );
}
