"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Cable,
  CalendarDays,
  ClipboardList,
  Ellipsis,
  CloudAlert,
  CloudCheck,
  ExternalLink,
  FileSignature,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  LoaderCircle,
  Lock,
  LogOut,
  Plus,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react";
import { createContext, useContext, useState, type ReactNode } from "react";
import { Logo, Mark } from "@/components/brand";
import { useServerStatus } from "@/lib/hub/status";
import { hub, useHub, useHubSession, useSyncPhase, type HubSession, type HubUser, type SyncPhase } from "@/lib/hub/store";
import type { HubState } from "@/lib/hub/types";
import { cn } from "@/lib/utils";
import { TourButton, TourProvider, useTour } from "./tour";
import { btn, Drawer } from "./ui";

type NavItem = { href: string; label: string; short?: string; icon: LucideIcon };

const NAV: NavItem[] = [
  { href: "/hub", label: "Overview", short: "Home", icon: LayoutDashboard },
  { href: "/hub/leads", label: "Leads", icon: Inbox },
  { href: "/hub/inspections", label: "Inspections", short: "Jobs", icon: ClipboardList },
  { href: "/hub/schedule", label: "Schedule", icon: CalendarDays },
  { href: "/hub/documents", label: "Documents", icon: FileSignature },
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


export function HubShell({ children }: { children: ReactNode }) {
  const state = useHub();
  return (
    <TourProvider seen={state?.toursSeen}>
      <Frame state={state}>{children}</Frame>
    </TourProvider>
  );
}

function Frame({ state, children }: { state: HubState | null; children: ReactNode }) {
  const touring = useTour().active;
  const session = useHubSession();
  const sync = useSyncPhase();
  const server = useServerStatus();
  const user = session.status === "ready" ? session.user : null;
  // Demo mode holds sample data in the browser; with a database the records are real.
  const demo = session.status === "local";
  const pathname = usePathname();
  const router = useRouter();
  const [moreOpen, setMoreOpen] = useState(false);

  async function lockHub() {
    await fetch("/api/hub/logout", { method: "POST" }).catch(() => null);
    router.replace("/hub/login");
  }
  const newLeads = state?.leads.filter((lead) => lead.stage === "new").length ?? 0;
  const waitingNotes = state?.proposals.length ?? 0;

  return (
    // While a guided tour is showing, the page behind it can be looked at but not used.
    <div inert={touring} className="min-h-dvh bg-paper text-ink lg:grid lg:grid-cols-[16rem_1fr] print:block print:bg-white">
      {/* Sidebar (laptop): the same navy, grid and roofline as the website */}
      <aside className="blueprint sticky top-0 hidden h-dvh flex-col overflow-hidden bg-navy px-4 py-6 text-white lg:flex print:!hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-32 -left-24 size-80 rounded-full bg-[radial-gradient(closest-side,rgb(200_55_45/0.38),transparent)]"
        />
        <Link href="/hub" className="relative px-2">
          <Logo variant="hub" onDark />
        </Link>

        <nav aria-label="Hub" data-tour="nav" className="relative mt-9 grid gap-1">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition",
                  active ? "bg-white text-navy shadow-soft" : "text-white/65 hover:bg-white/10 hover:text-white",
                )}
              >
                <item.icon className={cn("size-[18px]", active && "text-brand")} />
                {item.label}
                {item.href === "/hub/leads" && newLeads > 0 && (
                  <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1.5 text-[11px] font-bold text-white">
                    {newLeads}
                  </span>
                )}
                {item.href === "/hub/documents" && waitingNotes > 0 && (
                  <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1.5 text-[11px] font-bold text-white">
                    {waitingNotes}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="relative mt-auto space-y-3">
          {demo ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-3.5 text-xs leading-relaxed text-white/65">
              <p className="font-semibold text-white">Sample data</p>
              Everything here is example data stored in this browser. Reset it any time in Settings.
            </div>
          ) : (
            user && (
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3">
                <UserFace user={user} className="size-9" />
                <div className="min-w-0 text-xs leading-snug">
                  <p className="truncate font-semibold text-white">{user.name}</p>
                  <p className="truncate text-white/55">{user.email}</p>
                </div>
              </div>
            )
          )}
          <div className="flex items-center justify-between px-2 text-sm font-medium text-white/60">
            <Link href="/" className="flex items-center gap-2 hover:text-white">
              <ExternalLink className="size-4" />
              View website
            </Link>
            {user ? (
              <button type="button" onClick={() => hub.signOut()} className="flex items-center gap-1.5 hover:text-white">
                <LogOut className="size-3.5" />
                Sign out
              </button>
            ) : (
              server?.access === "passcode" && (
                <button type="button" onClick={lockHub} className="flex items-center gap-1.5 hover:text-white">
                  <Lock className="size-3.5" />
                  Lock
                </button>
              )
            )}
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-paper/90 px-4 backdrop-blur sm:px-6 lg:px-8 print:hidden">
          <Link href="/hub" className="lg:hidden">
            <Logo variant="hub" markClassName="size-9" />
          </Link>
          <p suppressHydrationWarning className="hidden text-sm text-muted lg:block">
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </p>
          <div className="flex items-center gap-2">
            {demo && (
              <span className="rounded-full bg-tint-peach px-3 py-1.5 text-xs font-semibold text-[#8a4b12] lg:hidden">Sample data</span>
            )}
            {user && <SyncBadge phase={sync} />}
            {state && <TourButton />}
            <Link href="/hub/inspections/new" data-tour="new-inspection" className={btn("brand", "max-sm:hidden")}>
              <Plus className="size-4" />
              New inspection
            </Link>
            {user ? (
              <UserFace user={user} className="size-10 max-sm:hidden" />
            ) : (
              <span
                title="Andy & Cheryl Waldner"
                className="grid size-10 place-items-center rounded-full bg-navy text-[11px] font-bold tracking-tight text-white max-sm:hidden"
              >
                A+C
              </span>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-[82rem] px-4 pb-28 pt-7 sm:px-6 lg:px-8 lg:pb-10 print:max-w-none print:p-0">
          {session.status === "denied" || session.status === "setup" || session.status === "error" ? (
            <Blocked session={session} />
          ) : state ? (
            <HubContext.Provider value={state}>{children}</HubContext.Provider>
          ) : (
            <Skeleton />
          )}
          <p className="mt-12 hidden items-center gap-2 text-xs text-subtle lg:flex print:!hidden">
            <Mark className="size-5" />
            513 Home Inspections · Modern inspections, old-school integrity.
          </p>
        </main>
      </div>

      {/* Bottom tabs (phone) */}
      <nav
        aria-label="Hub"
        data-tour="nav"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden print:hidden"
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
                active ? "text-navy" : "text-subtle",
              )}
            >
              <span className={cn("grid h-7 w-12 place-items-center rounded-full transition", active && "bg-navy text-white")}>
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
            "relative flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold",
            NAV.slice(4).some((item) => isActive(pathname, item.href)) ? "text-navy" : "text-subtle",
          )}
        >
          <span className="grid h-7 w-12 place-items-center">
            <Ellipsis className="size-[18px]" />
          </span>
          More
          {waitingNotes > 0 && <span className="absolute right-[22%] top-1.5 size-2 rounded-full bg-brand" />}
        </button>
      </nav>

      <Drawer open={moreOpen} onClose={() => setMoreOpen(false)} title="More">
        <div className="grid gap-2" onClick={() => setMoreOpen(false)}>
          {[
            ...NAV.slice(4),
            { href: "/hub/inspections/new", label: "New inspection", icon: Plus },
            { href: "/", label: "View website", icon: ExternalLink },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3.5 text-[15px] font-semibold text-ink"
            >
              <item.icon className="size-5 text-brand" />
              {item.label}
              {item.href === "/hub/documents" && waitingNotes > 0 && (
                <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1.5 text-[11px] font-bold text-white">{waitingNotes}</span>
              )}
            </Link>
          ))}
          {(user || server?.access === "passcode") && (
            <button
              type="button"
              onClick={user ? () => hub.signOut() : lockHub}
              className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3.5 text-left text-[15px] font-semibold text-ink"
            >
              {user ? <LogOut className="size-5 text-brand" /> : <Lock className="size-5 text-brand" />}
              {user ? `Sign out (${user.email})` : "Lock the hub"}
            </button>
          )}
        </div>
      </Drawer>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="animate-pulse space-y-4" aria-busy aria-label="Loading">
      <div className="h-9 w-64 rounded-full bg-white" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-36 rounded-3xl bg-white" />
        ))}
      </div>
      <div className="h-80 rounded-3xl bg-white" />
    </div>
  );
}

function UserFace({ user, className }: { user: HubUser; className?: string }) {
  const initials = user.name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return user.avatar ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={user.avatar} alt={user.name} title={user.email} referrerPolicy="no-referrer" className={cn("shrink-0 rounded-full object-cover", className)} />
  ) : (
    <span title={user.email} className={cn("grid shrink-0 place-items-center rounded-full bg-white text-[11px] font-bold text-navy", className)}>
      {initials}
    </span>
  );
}

/** Tells the owners whether their last change has reached the database. */
function SyncBadge({ phase }: { phase: SyncPhase }) {
  if (phase === "error") {
    return (
      <span role="status" className="flex items-center gap-1.5 rounded-full bg-tint-pink px-3 py-1.5 text-xs font-semibold text-brand-600">
        <CloudAlert className="size-3.5" />
        Not saved. Check your connection
      </span>
    );
  }
  return (
    <span role="status" className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-muted max-sm:hidden">
      {phase === "saving" ? <LoaderCircle className="size-3.5 animate-spin" /> : <CloudCheck className="size-3.5 text-[#11794d]" />}
      {phase === "saving" ? "Saving" : "Saved"}
    </span>
  );
}

/** Shown instead of the hub when the signed-in account cannot use it. */
function Blocked({ session }: { session: Extract<HubSession, { status: "denied" | "setup" | "error" }> }) {
  const copy =
    session.status === "denied"
      ? {
          title: "This account does not have access",
          body: `${session.email || "This Google account"} is not on the hub's member list. Sign in with the account that was invited, or ask for this one to be added.`,
        }
      : session.status === "setup"
        ? { title: "The database is not ready yet", body: session.message }
        : { title: "The hub could not load", body: session.message };
  return (
    <div className="mx-auto mt-10 max-w-md rounded-4xl border border-line bg-white p-8 text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-tint-peach text-[#8a4b12]">
        <Lock className="size-6" />
      </span>
      <h1 className="mt-5 text-xl font-semibold tracking-tight text-ink">{copy.title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">{copy.body}</p>
      <div className="mt-6 flex justify-center gap-2">
        {session.status === "error" && (
          <button type="button" onClick={() => window.location.reload()} className={btn("primary")}>
            Try again
          </button>
        )}
        <button type="button" onClick={() => hub.signOut()} className={btn("outline")}>
          <LogOut className="size-4" />
          Sign out
        </button>
      </div>
    </div>
  );
}
