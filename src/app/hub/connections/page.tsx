"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { useHubState } from "@/components/hub/shell";
import { btn, Card, Chip, CopyButton, PageHeader } from "@/components/hub/ui";
import { flows, statusCopy, tools, type ConnectionStatus, type Tool } from "@/lib/hub/connections";
import { weeklyBrief } from "@/lib/hub/derive";
import { useContactMap } from "@/lib/hub/store";

type ServerStatus = { claude: boolean; leadWebhook: boolean };

export default function ConnectionsPage() {
  const state = useHubState();
  const contacts = useContactMap(state);
  const [server, setServer] = useState<ServerStatus | null>(null);

  useEffect(() => {
    fetch("/api/ai/status")
      .then((res) => res.json())
      .then(setServer)
      .catch(() => setServer({ claude: false, leadWebhook: false }));
  }, []);

  // Two tools depend on server configuration, so their status is checked live.
  const resolve = (tool: Tool): Tool => {
    if (tool.id === "claude" && server?.claude) {
      return { ...tool, status: "live", today: "Connected. Claude reads call notes on the New inspection screen and writes the drafts in Leads and Inspections." };
    }
    if (tool.id === "website" && server?.leadWebhook) {
      return { ...tool, status: "live", today: "Requests are forwarded to your delivery webhook and also appear in the Lead inbox on this device.", next: undefined };
    }
    return tool;
  };
  const resolved = tools.map(resolve);
  const groups = [...new Set(resolved.map((tool) => tool.group))];
  const tally = (status: ConnectionStatus) => resolved.filter((tool) => tool.status === status).length;
  const brief = weeklyBrief(state, contacts);

  return (
    <>
      <PageHeader title="Connections" lead="How your tools pass information to each other, and what is actually wired up today." />

      <div className="grid gap-3 xl:grid-cols-[1.4fr_1fr]">
        <Card className="p-6 sm:p-7">
          <h2 className="text-lg font-semibold tracking-tight">How information moves</h2>
          <p className="mt-1 text-sm text-muted">Each row is one hand-off the hub does for you.</p>
          <ul className="mt-5 space-y-2">
            {flows.map((flow) => {
              const row = (
                <>
                  <span className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-ink sm:w-72 sm:shrink-0">
                    <span className="rounded-full bg-white px-2.5 py-1 shadow-soft">{flow.from}</span>
                    <ArrowRight className="size-3.5 text-subtle" />
                    <span className="rounded-full bg-ink px-2.5 py-1 text-white">{flow.to}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-ink">{flow.title}</span>
                    <span className="block text-sm text-muted">{flow.detail}</span>
                  </span>
                  <Chip className={statusCopy[flow.status].className}>{statusCopy[flow.status].label}</Chip>
                </>
              );
              const cls = "flex flex-col gap-3 rounded-2xl bg-paper p-4 sm:flex-row sm:items-center";
              return (
                <li key={flow.id}>
                  {flow.href ? (
                    <Link href={flow.href} className={`${cls} transition hover:bg-tint-sand`}>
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

        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-3">
            {(["live", "manual", "setup"] as const).map((status) => (
              <Card key={status} className="p-4">
                <p className="text-3xl font-semibold tracking-tight">{tally(status)}</p>
                <p className="mt-1 text-xs font-medium text-muted">{statusCopy[status].label}</p>
              </Card>
            ))}
          </div>

          <div className="rounded-3xl bg-ink p-6 text-white">
            <h2 className="font-semibold">Weekly brief for your AI</h2>
            <p className="mt-1 text-sm text-white/60">
              Copy this and paste it into Grok, Claude or ChatGPT, then ask anything: who to follow up with, where the
              week is thin, which sources are paying off.
            </p>
            <pre className="mt-4 max-h-44 overflow-auto whitespace-pre-wrap rounded-2xl bg-white/[0.07] p-3.5 font-mono text-[11px] leading-relaxed text-white/75">
              {brief}
            </pre>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <CopyButton text={brief} label="Copy brief" className="border-transparent" />
              <p className="flex flex-1 items-start gap-1.5 text-xs text-white/55">
                <ShieldCheck className="mt-0.5 size-3.5 shrink-0" />
                First names and cities only. No phone numbers, emails or street addresses.
              </p>
            </div>
          </div>
        </div>
      </div>

      {groups.map((group) => (
        <section key={group} className="mt-8">
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-subtle">{group}</h2>
          <ul className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {resolved
              .filter((tool) => tool.group === group)
              .map((tool) => (
                <li key={tool.id}>
                  <Card className="flex h-full flex-col p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="grid size-11 place-items-center rounded-2xl bg-tint-sand text-sm font-bold text-ink">
                          {tool.name.slice(0, 2)}
                        </span>
                        <div>
                          <h3 className="font-semibold text-ink">{tool.name}</h3>
                          <p className="text-xs text-muted">{tool.what}</p>
                        </div>
                      </div>
                      <Chip className={statusCopy[tool.status].className}>{statusCopy[tool.status].label}</Chip>
                    </div>
                    <p className="mt-4 flex-1 text-sm leading-relaxed text-ink/80">{tool.today}</p>
                    {tool.next && (
                      <p className="mt-3 rounded-2xl bg-paper px-3.5 py-2.5 text-sm leading-relaxed text-muted">
                        <span className="font-semibold text-ink">Next step: </span>
                        {tool.next}
                      </p>
                    )}
                    {tool.action &&
                      (tool.action.href.startsWith("/") ? (
                        <Link href={tool.action.href} className={btn("soft", "mt-4 self-start")}>
                          {tool.action.label}
                          <ArrowRight className="size-4" />
                        </Link>
                      ) : (
                        <a href={tool.action.href} target="_blank" rel="noopener noreferrer" className={btn("soft", "mt-4 self-start")}>
                          {tool.action.label}
                          <ArrowUpRight className="size-4" />
                        </a>
                      ))}
                  </Card>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </>
  );
}
