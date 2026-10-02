"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Cable,
  CalendarDays,
  ClipboardList,
  Ellipsis,
  ExternalLink,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  Plus,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react";
import { createContext, useContext, useState, type ReactNode } from "react";
import { useHub } from "@/lib/hub/store";
import type { HubState } from "@/lib/hub/types";
import { cn } from "@/lib/utils";
import { btn, Drawer } from "./ui";

type NavItem = { href: string; label: string; short?: string; icon: LucideIcon };

const NAV: NavItem[] = [
  { href: "/hub", label: "Overview", short: "Home", icon: LayoutDashboard },
  { href: "/hub/leads", label: "Leads", icon: Inbox },
  { href: "/hub/inspections", label: "Inspections", short: "Jobs", icon: ClipboardList },
  { href: "/hub/schedule", label: "Schedule", icon: CalendarDays },
  { href: "/hub/contacts", label: "Contacts", icon: Users },
  { href: "/hub/connections", label: "Connections", icon: Cable },
  { href: "/hub/academy", label: "AI Academy", icon: GraduationCap },
  { href: "/hub/settings", label: "Settings", icon: Settings },
];

const HubContext = createContext<HubState | null>(null);

/** Screens call this for data; the shell guarantees it is loaded before they render. */
export function useHubState() {
  const state = useContext(HubContext);
  if (!state) throw new Error("useHubState must be used inside <HubShell>");
  return state;
}

const isActive = (pathname: string, href: string) =>
  href === "/hub" ? pathname === "/hub" : pathname.startsWith(href);

function Mark() {
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-[13px] font-bold tracking-tight text-white">
      513
    </span>
  );
}

export function HubShell({ children }: { children: ReactNode }) {
  const state = useHub();
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const newLeads = state?.leads.filter((lead) => lead.stage === "new").length ?? 0;

  const badge = (href: string) =>
    href === "/hub/leads" && newLeads > 0 ? (
      <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1.5 text-[11px] font-bold text-white">
        {newLeads}
      </span>
    ) : null;

  return (
    <div className="min-h-dvh bg-[#efeee9] text-ink lg:grid lg:grid-cols-[15.5rem_1fr]">
      {/* Sidebar (laptop) */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-white px-4 py-5 lg:flex">
        <Link href="/hub" className="flex items-center gap-3 px-2">
          <Mark />
          <span>
            <span className="block text-sm font-semibold leading-tight">513 Hub</span>
            <span className="block text-xs text-muted">Home Inspections</span>
          </span>
        </Link>
        <nav aria-label="Hub" className="mt-8 grid gap-1">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition",
                  active ? "bg-ink text-white" : "text-muted hover:bg-tint-sand hover:text-ink",
                )}
              >
                <item.icon className="size-[18px]" />
                {item.label}
                {!active && badge(item.href)}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto space-y-3">
          <div className="rounded-2xl bg-tint-peach p-3.5 text-xs leading-relaxed text-ink/75">
            <p className="font-semibold text-ink">Sample data</p>
            Everything here is example data stored in this browser. Reset it any time in Settings.
          </div>
          <Link href="/" className="flex items-center gap-2 px-2 text-sm font-medium text-muted hover:text-ink">
            <ExternalLink className="size-4" />
            View website
          </Link>
        </div>
      </aside>

      <div className="min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-[#efeee9]/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <Link href="/hub" className="flex items-center gap-2.5 lg:hidden">
            <Mark />
            <span className="text-sm font-semibold">513 Hub</span>
          </Link>
          <p suppressHydrationWarning className="hidden text-sm text-muted lg:block">
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </p>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-tint-peach px-3 py-1.5 text-xs font-semibold text-[#8a4b12] lg:hidden">
              Sample data
            </span>
            <Link href="/hub/inspections/new" className={btn("primary", "max-sm:hidden")}>
              <Plus className="size-4" />
              New inspection
            </Link>
            <span
              title="Andy & Cheryl Waldner"
              className="grid size-10 place-items-center rounded-full bg-white text-xs font-bold text-ink shadow-soft"
            >
              A+C
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[82rem] px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-12">
          {state ? <HubContext.Provider value={state}>{children}</HubContext.Provider> : <Skeleton />}
        </main>
      </div>

      {/* Bottom tabs (phone) */}
      <nav
        aria-label="Hub"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        {NAV.slice(0, 4).map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold",
                active ? "text-ink" : "text-subtle",
              )}
            >
              <span className={cn("grid h-7 w-12 place-items-center rounded-full transition", active && "bg-ink text-white")}>
                <item.icon className="size-[18px]" />
              </span>
              {item.short ?? item.label}
              {item.href === "/hub/leads" && newLeads > 0 && (
                <span className="absolute right-[26%] top-1.5 grid size-4 place-items-center rounded-full bg-brand text-[10px] font-bold text-white">
                  {newLeads}
                </span>
              )}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          className={cn(
            "flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold",
            NAV.slice(4).some((item) => isActive(pathname, item.href)) ? "text-ink" : "text-subtle",
          )}
        >
          <span className="grid h-7 w-12 place-items-center">
            <Ellipsis className="size-[18px]" />
          </span>
          More
        </button>
      </nav>

      <Drawer open={moreOpen} onClose={() => setMoreOpen(false)} title="More">
        <div className="grid gap-2" onClick={() => setMoreOpen(false)}>
          {[...NAV.slice(4), { href: "/hub/inspections/new", label: "New inspection", icon: Plus }, { href: "/", label: "View website", icon: ExternalLink }].map(
            (item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3.5 text-[15px] font-semibold text-ink"
              >
                <item.icon className="size-5 text-muted" />
                {item.label}
              </Link>
            ),
          )}
        </div>
      </Drawer>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="animate-pulse space-y-4" aria-busy aria-label="Loading">
      <div className="h-8 w-56 rounded-full bg-white" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-36 rounded-3xl bg-white" />
        ))}
      </div>
      <div className="h-80 rounded-3xl bg-white" />
    </div>
  );
}
