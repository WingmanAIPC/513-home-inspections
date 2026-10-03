import {
  ArrowDown,
  ArrowRight,
  Bot,
  CalendarDays,
  Check,
  ClipboardCheck,
  Copy,
  DoorOpen,
  Eye,
  FileCheck2,
  FileText,
  Lock,
  MessageSquare,
  Mic,
  Moon,
  NotebookPen,
  Pencil,
  Phone,
  Send,
  ShieldCheck,
  Star,
  Sun,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { Mark } from "@/components/brand";
import type { FlowIcon, Visual } from "@/lib/hub/academy";
import { cn } from "@/lib/utils";

// Lesson illustrations. Each one is drawn from the hub's own building blocks,
// so what a learner sees in a lesson looks like what they will see on screen.
// `step` is the step the learner is on; most visuals move along with it.

function Stage({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("blueprint-light relative overflow-hidden rounded-3xl border border-line bg-paper p-5 sm:p-7", className)}>
      {children}
    </div>
  );
}

const bar = (width: string, tone = "bg-line") => <span className={cn("block h-1.5 rounded-full", tone, width)} />;

/* ---------- 1. Hub tour ---------- */

const TOUR = ["Overview", "Leads", "Inspections", "Schedule", "Contacts", "Connections"];

function TourScreen({ index }: { index: number }) {
  if (index === 0)
    return (
      <div className="space-y-2">
        <div className="grid grid-cols-4 gap-1.5">
          {["bg-tint-pink", "bg-tint-blue", "bg-tint-peach", "bg-tint-sand"].map((tint) => (
            <div key={tint} className={cn("h-10 rounded-lg p-1.5", tint)}>
              {bar("w-2/3", "bg-ink/25")}
            </div>
          ))}
        </div>
        <div className="space-y-1.5 rounded-lg bg-navy p-2.5">
          {bar("w-1/3", "bg-white/40")}
          <div className="h-5 rounded bg-white/10" />
          <div className="h-5 rounded bg-white/10" />
        </div>
        <div className="space-y-1.5 rounded-lg border border-line p-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-1.5">
              <span className={cn("size-1.5 rounded-full", i === 0 ? "bg-brand" : "bg-[#d98a1f]")} />
              {bar("w-3/4")}
            </div>
          ))}
        </div>
      </div>
    );
  if (index === 1)
    return (
      <div className="grid grid-cols-3 gap-1.5">
        {["New", "Contacted", "Booked"].map((stage, column) => (
          <div key={stage} className="space-y-1.5 rounded-lg bg-paper p-1.5">
            <p className="text-[8px] font-bold text-muted">{stage}</p>
            {Array.from({ length: 3 - column }, (_, i) => (
              <div key={i} className="space-y-1 rounded-md border border-line bg-white p-1.5">
                {bar("w-3/4", "bg-ink/30")}
                {bar("w-full")}
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  if (index === 2)
    return (
      <div className="divide-y divide-line rounded-lg border border-line">
        {[5, 3, 2, 1].map((done, row) => (
          <div key={row} className="flex items-center gap-2 p-2">
            <div className="flex-1 space-y-1">
              {bar("w-1/2", "bg-ink/30")}
              {bar("w-3/4")}
            </div>
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }, (_, i) => (
                <span key={i} className={cn("size-2 rounded-full", i < done ? "bg-navy" : "bg-line")} />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  if (index === 3)
    return (
      <div className="grid grid-cols-7 gap-1">
        {[1, 0, 2, 0, 2, 1, 0].map((jobs, day) => (
          <div key={day} className={cn("min-h-28 space-y-1 rounded-md p-1", day === 4 ? "bg-white ring-1 ring-navy" : "bg-paper")}>
            <p className="text-center text-[7px] font-bold text-muted">{"MTWTFSS"[day]}</p>
            {Array.from({ length: jobs }, (_, i) => (
              <div key={i} className={cn("h-7 rounded", i ? "bg-tint-blue" : "bg-tint-peach")} />
            ))}
          </div>
        ))}
      </div>
    );
  if (index === 4)
    return (
      <div className="space-y-1.5">
        <div className="flex gap-1">
          {["Clients", "Agents", "Trades"].map((tab, i) => (
            <span key={tab} className={cn("rounded-full px-2 py-0.5 text-[8px] font-bold", i === 1 ? "bg-navy text-white" : "bg-paper text-muted")}>
              {tab}
            </span>
          ))}
        </div>
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-2 rounded-lg border border-line p-2">
            <span className={cn("size-6 rounded-full", ["bg-tint-blue", "bg-tint-peach", "bg-tint-mint"][i])} />
            <div className="flex-1 space-y-1">
              {bar("w-1/2", "bg-ink/30")}
              {bar("w-1/3")}
            </div>
            <span className="h-1.5 rounded-r bg-chart" style={{ width: `${44 - i * 14}px` }} />
          </div>
        ))}
      </div>
    );
  return (
    <div className="grid h-full place-items-center">
      <div className="flex items-center gap-2">
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-5 w-14 rounded-md border border-line bg-white" />
          ))}
        </div>
        <svg width="26" height="70" viewBox="0 0 26 70" aria-hidden>
          <path d="M0 10 C13 10 13 35 26 35 M0 35h26 M0 60 C13 60 13 35 26 35" fill="none" stroke="#8ea2c6" strokeWidth="1.5" />
        </svg>
        <Mark className="size-12" />
        <svg width="26" height="70" viewBox="0 0 26 70" aria-hidden>
          <path d="M0 35 C13 35 13 10 26 10 M0 35h26 M0 35 C13 35 13 60 26 60" fill="none" stroke="#8ea2c6" strokeWidth="1.5" />
        </svg>
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-5 w-14 rounded-md border border-line bg-white" />
          ))}
        </div>
      </div>
    </div>
  );
}

function HubTour({ step }: { step: number }) {
  const index = Math.min(step, TOUR.length - 1);
  return (
    <Stage>
      <div className="mx-auto flex max-w-md overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
        <div className="blueprint w-[6.5rem] shrink-0 bg-navy p-2.5">
          <div className="mb-3 flex items-center gap-1.5">
            <Mark tone="light" className="size-5" />
            <span className="text-[10px] font-bold text-white">513 Hub</span>
          </div>
          {TOUR.map((label, i) => (
            <div
              key={label}
              className={cn(
                "mb-1 rounded-lg px-2 py-1.5 text-[10px] font-semibold transition-all duration-300",
                i === index ? "bg-white text-navy" : "text-white/55",
              )}
            >
              {label}
            </div>
          ))}
        </div>
        <div key={index} className="min-h-52 flex-1 animate-rise p-3">
          <TourScreen index={index} />
        </div>
      </div>
    </Stage>
  );
}

/* ---------- 2. Lead to booked ---------- */

function LeadFlow({ step }: { step: number }) {
  const stages = ["New", "Contacted", "Quoted", "Booked"];
  const at = [0, 0, 1, 2, 3][Math.min(step, 4)]!;
  return (
    <Stage>
      <ol className="mx-auto flex max-w-md items-center justify-between gap-1">
        {stages.map((stage, i) => (
          <li key={stage} className="flex flex-1 items-center gap-1">
            <span
              className={cn(
                "flex-1 rounded-full px-2 py-1.5 text-center text-[11px] font-semibold transition-all duration-300",
                i === at ? "bg-navy text-white shadow-soft" : i < at ? "bg-tint-mint text-[#11603f]" : "bg-white text-muted",
              )}
            >
              {stage}
            </span>
            {i < stages.length - 1 && <ArrowRight className="size-3 shrink-0 text-subtle" />}
          </li>
        ))}
      </ol>

      <div className="mx-auto mt-5 max-w-sm rounded-2xl border border-line bg-white p-4 shadow-soft">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-semibold text-ink">Nina C.</p>
            <p className="text-xs text-muted">Residential + Radon · Mason</p>
          </div>
          <span className={cn("rounded-full px-2 py-1 text-[10px] font-bold", at === 3 ? "bg-tint-mint text-[#11603f]" : "bg-tint-pink text-brand-600")}>
            {stages[at]}
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-ink/70">&ldquo;We close in three weeks. Is next week possible?&rdquo;</p>

        <div key={step} className="mt-3 animate-rise">
          {step === 0 && <p className="rounded-xl bg-paper px-3 py-2 text-xs font-medium text-muted">Tap the lead to open it</p>}
          {step === 1 && (
            <div className="rounded-xl bg-tint-blue p-3">
              <p className="text-[10px] font-bold uppercase tracking-wide text-navy/60">Draft reply</p>
              <div className="mt-2 space-y-1.5">
                {bar("w-full", "bg-navy/25")}
                {bar("w-5/6", "bg-navy/25")}
                {bar("w-2/3", "bg-navy/25")}
              </div>
              <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-navy">
                <MessageSquare className="size-3" />
                Open in Messages
              </span>
            </div>
          )}
          {step === 2 && (
            <div className="rounded-xl bg-paper p-3 text-xs text-ink/75">
              <span className="font-semibold text-ink">Note:</span> Texted the booking link. Quoted the full inspection with radon.
            </div>
          )}
          {step === 3 && (
            <div className="space-y-1.5 rounded-xl border border-dashed border-navy/30 p-3">
              <p className="text-[10px] font-bold uppercase tracking-wide text-navy/60">Order form, already filled in</p>
              {["Nina C.", "4417 Foxfield Way, Mason", "Residential + Radon"].map((value) => (
                <p key={value} className="flex items-center justify-between rounded-lg bg-paper px-2.5 py-1.5 text-[11px] font-medium text-ink">
                  {value}
                  <Check className="size-3 text-[#11794d]" strokeWidth={3} />
                </p>
              ))}
            </div>
          )}
          {step >= 4 && (
            <p className="flex items-center gap-2 rounded-xl bg-tint-mint px-3 py-2.5 text-xs font-semibold text-[#0c4a30]">
              <span className="grid size-5 animate-pop place-items-center rounded-full bg-[#11794d] text-white">
                <Check className="size-3" strokeWidth={3} />
              </span>
              On the calendar. The lead moved to Booked by itself.
            </p>
          )}
        </div>
      </div>
    </Stage>
  );
}

/* ---------- 3. Intake to Spectora ---------- */

function Intake({ step }: { step: number }) {
  const lit = (from: number) => (step >= from ? "opacity-100" : "opacity-35");
  return (
    <Stage>
      <div className="grid items-stretch gap-2 sm:grid-cols-[1fr_auto_1.15fr_auto_1fr]">
        <div className={cn("rounded-2xl bg-navy p-3 transition-opacity duration-500", step <= 1 ? "opacity-100" : "opacity-60")}>
          <p className="flex items-center gap-1.5 text-[10px] font-bold text-white">
            <Mic className="size-3" />
            Call note
          </p>
          <div className={cn("mt-2.5 space-y-1.5 transition-opacity duration-500", lit(1))}>
            {["w-full", "w-5/6", "w-full", "w-2/3", "w-4/5"].map((w, i) => (
              <span key={i} className={cn("block h-1.5 rounded-full bg-white/30", w)} />
            ))}
          </div>
          <span className={cn("mt-3 inline-block rounded-full px-2.5 py-1 text-[10px] font-bold transition", step === 1 ? "bg-brand text-white" : "bg-white/10 text-white/60")}>
            Fill the form
          </span>
        </div>

        <ArrowRight className="hidden size-4 self-center text-subtle sm:block" />
        <ArrowDown className="mx-auto size-4 text-subtle sm:hidden" />

        <div className={cn("rounded-2xl border bg-white p-3 transition-all duration-500", step === 2 || step === 3 ? "border-navy shadow-soft" : "border-line")}>
          <p className="text-[10px] font-bold text-ink">Order form</p>
          <div className="mt-2 space-y-1.5">
            {["Megan H.", "5821 Winton Ridge Ln", "Supra lockbox"].map((value) => (
              <p key={value} className="flex h-6 items-center justify-between rounded-lg bg-paper px-2 text-[10px] font-medium text-ink">
                <span className={cn("transition-opacity duration-500", lit(2))}>{value}</span>
                <Check className={cn("size-3 text-[#11794d] transition-opacity duration-500", lit(2))} strokeWidth={3} />
              </p>
            ))}
          </div>
          <div className={cn("mt-2 flex flex-wrap items-center gap-1 transition-opacity duration-500", lit(3))}>
            {["Residential", "Radon", "WDI"].map((chip) => (
              <span key={chip} className="rounded-full bg-navy px-2 py-0.5 text-[9px] font-bold text-white">
                {chip}
              </span>
            ))}
            <span className="ml-auto text-[11px] font-bold text-ink">$695</span>
          </div>
        </div>

        <ArrowRight className="hidden size-4 self-center text-subtle sm:block" />
        <ArrowDown className="mx-auto size-4 text-subtle sm:hidden" />

        <div className={cn("rounded-2xl border bg-white p-3 transition-all duration-500", step >= 4 ? "border-navy opacity-100 shadow-soft" : "border-line opacity-45")}>
          <p className="text-[10px] font-bold text-ink">Spectora</p>
          <div className="mt-2 space-y-1.5 rounded-lg bg-paper p-2 font-mono">
            {["w-3/4", "w-full", "w-2/3", "w-5/6"].map((w, i) => (
              <span key={i} className={cn("block h-1 rounded-full bg-ink/20", w)} />
            ))}
          </div>
          <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-tint-blue px-2 py-1 text-[9px] font-bold text-navy">
            <Copy className="size-2.5" />
            Copy order, then paste
          </span>
        </div>
      </div>
    </Stage>
  );
}

/* ---------- 4. Daily rhythm ---------- */

function Rhythm({ step }: { step: number }) {
  const points: { icon: LucideIcon; label: string; note: string }[] = [
    { icon: Sun, label: "Morning", note: "Clear Needs attention" },
    { icon: DoorOpen, label: "Before a job", note: "Read access and notes" },
    { icon: ClipboardCheck, label: "After a job", note: "Tick the checklist" },
    { icon: Moon, label: "Evening", note: "Send review requests" },
  ];
  const at = Math.min(step, points.length - 1);
  return (
    <Stage>
      <ol className="relative mx-auto grid max-w-lg grid-cols-4">
        <span aria-hidden className="absolute left-[12.5%] right-[12.5%] top-6 h-0.5 bg-line" />
        <span
          aria-hidden
          className="absolute left-[12.5%] top-6 h-0.5 bg-navy transition-all duration-500"
          style={{ width: `${(at / (points.length - 1)) * 75}%` }}
        />
        {points.map((point, i) => (
          <li key={point.label} className="relative flex flex-col items-center text-center">
            <span
              className={cn(
                "grid size-12 place-items-center rounded-2xl border-2 transition-all duration-300",
                i === at ? "scale-110 border-navy bg-navy text-white shadow-soft" : i < at ? "border-navy bg-white text-navy" : "border-line bg-white text-subtle",
              )}
            >
              <point.icon className="size-5" />
            </span>
            <p className={cn("mt-3 text-xs font-semibold", i === at ? "text-ink" : "text-muted")}>{point.label}</p>
            <p className={cn("mt-0.5 text-[11px] leading-snug transition-opacity", i === at ? "text-brand" : "text-subtle opacity-70")}>{point.note}</p>
          </li>
        ))}
      </ol>
    </Stage>
  );
}

/* ---------- 5. Generic step flow ---------- */

const flowIcons: Record<FlowIcon, LucideIcon> = {
  phone: Phone,
  mic: Mic,
  note: NotebookPen,
  form: FileText,
  send: Send,
  copy: Copy,
  bot: Bot,
  check: Check,
  star: Star,
  users: Users,
  chat: MessageSquare,
  report: FileCheck2,
  eye: Eye,
  calendar: CalendarDays,
};

function Flow({ nodes, step }: { nodes: { icon: FlowIcon; label: string }[]; step: number }) {
  const at = Math.min(step, nodes.length - 1);
  return (
    <Stage>
      <ol className="mx-auto flex max-w-xl flex-col items-center gap-2 sm:flex-row sm:items-start sm:justify-between">
        {nodes.map((node, i) => {
          const Icon = flowIcons[node.icon];
          return (
            <li key={node.label} className="flex flex-col items-center gap-2 sm:flex-1 sm:flex-row sm:items-start">
              <div className="flex w-full flex-col items-center text-center">
                <span
                  className={cn(
                    "relative grid size-14 place-items-center rounded-2xl border-2 transition-all duration-300",
                    i === at ? "scale-110 border-navy bg-navy text-white shadow-lift" : i < at ? "border-navy/30 bg-white text-navy" : "border-line bg-white text-subtle",
                  )}
                >
                  <Icon className="size-6" />
                  {i < at && (
                    <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-[#11794d] text-white">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                  )}
                </span>
                <p className={cn("mt-3 max-w-28 text-xs font-semibold leading-snug", i === at ? "text-ink" : "text-muted")}>{node.label}</p>
              </div>
              {i < nodes.length - 1 && (
                <>
                  <ArrowRight className={cn("mt-5 hidden size-4 shrink-0 sm:block", i < at ? "text-navy" : "text-line")} />
                  <ArrowDown className={cn("size-4 sm:hidden", i < at ? "text-navy" : "text-line")} />
                </>
              )}
            </li>
          );
        })}
      </ol>
    </Stage>
  );
}

/* ---------- 6. Plaud template ---------- */

function Template({ step }: { step: number }) {
  const rows = ["Client name and phone", "Property address", "Access", "Services", "Date and time"];
  return (
    <Stage>
      <div className="mx-auto grid max-w-md grid-cols-[1fr_auto_1fr] items-center gap-x-2 gap-y-1.5">
        <p className="flex items-center gap-1.5 text-[11px] font-bold text-ink">
          <Mic className="size-3.5 text-brand" />
          Plaud summary
        </p>
        <span />
        <p className="text-[11px] font-bold text-ink">Hub order form</p>
        {rows.map((row, i) => (
          <div key={row} className="contents">
            <p
              className={cn(
                "rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-all duration-500",
                step >= 1 ? "border-navy/20 bg-white text-ink" : "border-dashed border-line bg-white/50 text-subtle",
              )}
              style={{ transitionDelay: `${i * 70}ms` }}
            >
              {row}:
            </p>
            <ArrowRight className={cn("size-3.5 transition-colors duration-500", step >= 2 ? "text-navy" : "text-line")} />
            <p
              className={cn(
                "flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-all duration-500",
                step >= 2 ? "bg-tint-mint text-[#0c4a30]" : "bg-paper text-subtle",
              )}
              style={{ transitionDelay: `${i * 70}ms` }}
            >
              {row}
              {step >= 2 && <Check className="size-3" strokeWidth={3} />}
            </p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-center text-xs text-muted">Same headings, same order, every call.</p>
    </Stage>
  );
}

/* ---------- 7. Prompt anatomy ---------- */

function PromptAnatomy({ step }: { step: number }) {
  const parts = [
    { label: "Who and why", tint: "bg-tint-blue", text: "I run scheduling for a family-owned home inspection company. I need to reply to a buyer who asked about a sewer scope." },
    { label: "The material", tint: "bg-tint-peach", text: "Facts: built in 1958, large trees in the front yard, adds 30 to 45 minutes." },
    { label: "The job", tint: "bg-tint-mint", text: "Write a reply of under 80 words that explains why it makes sense and offers to add it." },
    { label: "The limits", tint: "bg-tint-pink", text: "Do not quote a price. Do not predict what the camera will find." },
  ];
  const at = Math.min(step, parts.length - 1);
  return (
    <Stage>
      <div className="mx-auto max-w-lg space-y-2">
        {parts.map((part, i) => (
          <div
            key={part.label}
            className={cn(
              "grid grid-cols-[6.5rem_1fr] items-start gap-3 rounded-2xl p-3 transition-all duration-300",
              part.tint,
              i === at ? "scale-[1.02] shadow-soft ring-2 ring-navy" : "opacity-55",
            )}
          >
            <p className="flex items-center gap-2 text-xs font-bold text-ink">
              <span className="grid size-5 place-items-center rounded-full bg-navy text-[10px] text-white">{i + 1}</span>
              {part.label}
            </p>
            <p className="text-xs leading-relaxed text-ink/85">{part.text}</p>
          </div>
        ))}
      </div>
    </Stage>
  );
}

/* ---------- 8. Before and after ---------- */

function BeforeAfter({ before, after, step }: { before: { label: string; text: string }; after: { label: string; text: string }; step: number }) {
  return (
    <Stage>
      <div className="mx-auto grid max-w-xl items-stretch gap-3 sm:grid-cols-[1fr_auto_1fr]">
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-[10px] font-bold uppercase tracking-wide text-subtle">{before.label}</p>
          <p className="mt-2 font-mono text-xs leading-relaxed text-ink/80">{before.text}</p>
        </div>
        <div className="grid place-items-center">
          <span className="grid size-9 place-items-center rounded-full bg-navy text-white">
            <Bot className="size-4" />
          </span>
        </div>
        <div className={cn("rounded-2xl bg-tint-mint p-4 transition-opacity duration-500", step >= 1 ? "opacity-100" : "opacity-40")}>
          <p className="text-[10px] font-bold uppercase tracking-wide text-[#11603f]">{after.label}</p>
          <p className="mt-2 text-sm leading-relaxed text-[#0c4a30]">{after.text}</p>
        </div>
      </div>
      <p className={cn("mt-4 flex items-center justify-center gap-2 text-xs font-semibold transition-opacity duration-500", step >= 2 ? "text-ink opacity-100" : "opacity-0")}>
        <Eye className="size-4 text-brand" />
        Andy reads it before it goes out.
      </p>
    </Stage>
  );
}

/* ---------- 9. Verify the AI ---------- */

function Verify({ step }: { step: number }) {
  const lines = [
    { text: "The south roof slope is near the end of its life.", ok: true, flag: "In the report" },
    { text: "Replacing it will cost about $9,000.", ok: false, flag: "Invented price" },
    { text: "This violates building code section R905.", ok: false, flag: "Invented code" },
  ];
  return (
    <Stage>
      <div className="mx-auto max-w-md rounded-2xl border border-line bg-white p-4 shadow-soft">
        <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wide text-subtle">
          <Bot className="size-3.5" />
          AI draft
        </p>
        <ul className="mt-3 space-y-2">
          {lines.map((line, i) => {
            const checked = step >= 1;
            return (
              <li key={line.text} className={cn("flex items-start gap-2.5 rounded-xl p-2.5 transition-colors duration-500", checked && (line.ok ? "bg-tint-mint" : "bg-tint-pink"))} style={{ transitionDelay: `${i * 120}ms` }}>
                <span
                  className={cn(
                    "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-white transition-colors duration-500",
                    !checked ? "bg-line" : line.ok ? "bg-[#11794d]" : "bg-brand",
                  )}
                >
                  {checked && (line.ok ? <Check className="size-3" strokeWidth={3} /> : <X className="size-3" strokeWidth={3} />)}
                </span>
                <span className="flex-1">
                  <span className={cn("block text-xs leading-relaxed text-ink", checked && !line.ok && "text-ink/60 line-through decoration-brand")}>{line.text}</span>
                  {checked && <span className={cn("mt-0.5 block text-[10px] font-bold", line.ok ? "text-[#11603f]" : "text-brand-600")}>{line.flag}</span>}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="mt-4 text-center text-xs text-muted">It sounds just as sure of the wrong lines as the right one.</p>
    </Stage>
  );
}

/* ---------- 10. What an assistant can see ---------- */

function Visibility({ step }: { step: number }) {
  const outside = ["Your schedule", "Your prices", "Your clients", "Spectora"];
  const inside = ["This conversation", "What you paste", "Accounts you connect"];
  const bridged = step >= 2;
  return (
    <Stage>
      <div className="mx-auto grid max-w-lg items-center gap-4 sm:grid-cols-[1fr_auto_1fr]">
        <div className={cn("rounded-3xl border-2 border-dashed p-4 transition-all duration-500", step === 1 ? "border-brand bg-tint-pink/50" : "border-line")}>
          <p className="text-[10px] font-bold uppercase tracking-wide text-subtle">It cannot see</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {outside.map((item) => (
              <li key={item} className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-muted">
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col items-center gap-1">
          <span
            className={cn(
              "rounded-full px-3 py-1.5 text-[10px] font-bold transition-all duration-500",
              bridged ? "bg-brand text-white shadow-soft" : "bg-white text-subtle",
            )}
          >
            Weekly brief
          </span>
          <ArrowRight className={cn("hidden size-5 transition-colors duration-500 sm:block", bridged ? "text-brand" : "text-line")} />
          <ArrowDown className={cn("size-5 transition-colors duration-500 sm:hidden", bridged ? "text-brand" : "text-line")} />
        </div>

        <div className={cn("rounded-3xl bg-navy p-4 text-white transition-all duration-500", step === 0 || step >= 3 ? "shadow-lift ring-2 ring-navy ring-offset-2 ring-offset-paper" : "")}>
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-white/60">
            <Bot className="size-3.5" />
            The assistant sees
          </p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {inside.map((item) => (
              <li key={item} className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold">
                {item}
              </li>
            ))}
            {bridged && <li className="animate-pop rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-navy">Your week</li>}
          </ul>
        </div>
      </div>
    </Stage>
  );
}

/* ---------- 11. Permission ladder ---------- */

function Ladder({ step }: { step: number }) {
  const rungs: { icon: LucideIcon; label: string; note: string; tone: string }[] = [
    { icon: Send, label: "Sends as you", note: "Only once you fully trust it", tone: "bg-tint-pink" },
    { icon: Pencil, label: "Writes drafts", note: "You press send", tone: "bg-tint-peach" },
    { icon: Eye, label: "Read only", note: "Start here", tone: "bg-tint-mint" },
  ];
  // Steps: 0 two-step verification, 1 read only, 2 drafts, 3 never paste secrets, 4 review connected apps.
  const activeRung = step === 1 ? 2 : step === 2 ? 1 : -1;
  return (
    <Stage>
      <div className="mx-auto max-w-sm space-y-2">
        {rungs.map((rung, i) => (
          <div
            key={rung.label}
            className={cn(
              "flex items-center gap-3 rounded-2xl p-3 transition-all duration-300",
              rung.tone,
              i === activeRung ? "scale-[1.03] shadow-soft ring-2 ring-navy" : "opacity-60",
            )}
            style={{ marginInline: `${(2 - i) * 14}px` }}
          >
            <span className="grid size-9 place-items-center rounded-xl bg-white text-navy">
              <rung.icon className="size-4" />
            </span>
            <span className="flex-1">
              <span className="block text-xs font-bold text-ink">{rung.label}</span>
              <span className="block text-[11px] text-ink/65">{rung.note}</span>
            </span>
            {i === 0 && <Lock className="size-4 text-brand" />}
          </div>
        ))}
        <div className={cn("flex items-center gap-3 rounded-2xl bg-navy p-3 text-white transition-all duration-300", step === 0 || step >= 3 ? "shadow-lift ring-2 ring-navy ring-offset-2 ring-offset-paper" : "opacity-80")}>
          <span className="grid size-9 place-items-center rounded-xl bg-white/15">
            <ShieldCheck className="size-4" />
          </span>
          <span className="flex-1">
            <span className="block text-xs font-bold">
              {step === 3 ? "Never paste passwords or card numbers" : step >= 4 ? "Review connected apps every few months" : "Two-step verification on Gmail"}
            </span>
            <span className="block text-[11px] text-white/65">The foundation everything else stands on</span>
          </span>
        </div>
      </div>
    </Stage>
  );
}

/* ---------- 12. Lead source value ---------- */

function Sources({ step }: { step: number }) {
  const rows = [
    { label: "Agent referral", jobs: 22, cost: "Time and thank-yous" },
    { label: "Website", jobs: 12, cost: "Hosting" },
    { label: "Google Business", jobs: 8, cost: "Free" },
    { label: "Phone call", jobs: 4, cost: "Free" },
    { label: "Angi", jobs: 3, cost: "Monthly fee" },
  ];
  return (
    <Stage>
      <ul className="mx-auto max-w-md space-y-2.5">
        {rows.map((row, i) => {
          const top = step >= 3 && i < 2;
          const doubt = step >= 3 && i === rows.length - 1;
          return (
            <li key={row.label} className={cn("rounded-xl p-2 transition-all duration-500", top && "bg-tint-mint", doubt && "bg-tint-peach")}>
              <div className="flex items-baseline justify-between gap-3 text-xs">
                <span className="font-semibold text-ink">{row.label}</span>
                <span className="text-muted">
                  <span className={cn("font-semibold text-ink transition-opacity duration-500", step >= 1 ? "opacity-100" : "opacity-0")}>{row.jobs} paid jobs</span>
                  <span className={cn("transition-opacity duration-500", step >= 2 ? "opacity-100" : "opacity-0")}> · {row.cost}</span>
                </span>
              </div>
              <div className="mt-1.5 h-2">
                <div
                  className="h-full rounded-r-[4px] bg-chart transition-[width] duration-700"
                  style={{ width: step >= 1 ? `${(row.jobs / 22) * 100}%` : "6px", transitionDelay: `${i * 80}ms` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-center text-xs text-muted">Example numbers. Your real ones are on the Overview.</p>
    </Stage>
  );
}

/* ---------- Switch ---------- */

export function LessonVisual({ visual, step }: { visual: Visual; step: number }) {
  switch (visual.id) {
    case "hub-tour":
      return <HubTour step={step} />;
    case "lead-flow":
      return <LeadFlow step={step} />;
    case "intake":
      return <Intake step={step} />;
    case "rhythm":
      return <Rhythm step={step} />;
    case "flow":
      return <Flow nodes={visual.nodes} step={step} />;
    case "template":
      return <Template step={step} />;
    case "prompt-anatomy":
      return <PromptAnatomy step={step} />;
    case "before-after":
      return <BeforeAfter before={visual.before} after={visual.after} step={step} />;
    case "verify":
      return <Verify step={step} />;
    case "visibility":
      return <Visibility step={step} />;
    case "ladder":
      return <Ladder step={step} />;
    case "sources":
      return <Sources step={step} />;
  }
}
