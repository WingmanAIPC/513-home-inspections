"use client";

import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, CircleQuestionMark, MousePointer2, Sparkles, X } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Mark } from "@/components/brand";
import { hub } from "@/lib/hub/store";
import { nextTour, tourById, tourForPath, tours, type Tour, type TourDemo, type TourStep } from "@/lib/hub/tours";
import { cn } from "@/lib/utils";
import { btn } from "./ui";

// Guided tours: a spotlight on one part of the screen with a short card beside
// it. Each tab's tour starts by itself the first time that person opens the
// tab; the question mark in the top bar plays it again.

type Run = { id: string; step: number; replay: boolean };

type TourApi = {
  /** True while a tour is on screen. */
  active: boolean;
  /** Plays one tab's tour, going to that tab first if needed. */
  start: (tourId: string) => void;
  /** Plays every tab's tour in turn, starting at Overview and ending on the AI Academy. */
  startAll: () => void;
};

const TourContext = createContext<TourApi>({ active: false, start: () => {}, startAll: () => {} });
export const useTour = () => useContext(TourContext);

/** `seen` is undefined until the hub's records have loaded; nothing starts before then. */
export function TourProvider({ seen, children }: { seen: string[] | undefined; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [run, setRun] = useState<Run | null>(null);
  /** A tour to start as soon as its tab is on screen, whether or not it has been seen. */
  const queued = useRef<{ id: string; replay: boolean } | null>(null);

  const tour = run ? tourById(run.id) : undefined;
  // Leaving the tab (the back button, say) ends the tour without any bookkeeping.
  const current = run && tour && tour.href === pathname ? { run, tour } : null;
  const showing = current !== null;

  useEffect(() => {
    if (!seen || showing) return;
    const here = tourForPath(pathname);
    if (!here) return;
    const forced = queued.current?.id === here.id ? queued.current : null;
    // A link that opens a drawer or a sub-view ("?job=…") is not the moment to teach the tab.
    if (!forced && (seen.includes(here.id) || window.location.search)) return;
    const timer = window.setTimeout(
      () => {
        queued.current = null;
        hub.markToursSeen([here.id]);
        setRun({ id: here.id, step: 0, replay: forced?.replay ?? false });
      },
      forced ? 350 : 800,
    );
    return () => window.clearTimeout(timer);
  }, [pathname, seen, showing]);

  const goTo = useCallback(
    (next: Tour, replay: boolean) => {
      if (next.href === pathname) {
        hub.markToursSeen([next.id]);
        setRun({ id: next.id, step: 0, replay });
        return;
      }
      queued.current = { id: next.id, replay };
      setRun(null);
      router.push(next.href);
    },
    [pathname, router],
  );

  const api = useMemo<TourApi>(
    () => ({
      active: showing,
      start: (tourId) => {
        const next = tourById(tourId);
        if (next) goTo(next, true);
      },
      startAll: () => goTo(tours[0], true),
    }),
    [goTo, showing],
  );

  const close = () => {
    setRun(null);
    window.scrollTo({ top: 0 });
  };

  return (
    <TourContext.Provider value={api}>
      {children}
      {current && (
        <TourLayer
          key={current.tour.id}
          tour={current.tour}
          index={current.run.step}
          next={nextTour(current.tour.id, current.run.replay ? undefined : seen)}
          onStep={(step) => setRun({ ...current.run, step })}
          onClose={close}
          onContinue={(next) => goTo(next, current.run.replay)}
          onMute={() => {
            hub.markToursSeen(tours.map((item) => item.id));
            close();
          }}
        />
      )}
    </TourContext.Provider>
  );
}

/** The question mark in the top bar. Only shown on tabs that have a tour. */
export function TourButton() {
  const pathname = usePathname();
  const { start } = useTour();
  const tour = tourForPath(pathname);
  if (!tour) return null;
  return (
    <button
      type="button"
      onClick={() => start(tour.id)}
      aria-label={`Show me how ${tour.label} works`}
      title="Show me how this tab works"
      className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-ink shadow-soft transition hover:bg-tint-sand"
    >
      <CircleQuestionMark className="size-[18px]" />
    </button>
  );
}

/* ---------- Finding and framing the target ---------- */

function find(name?: string) {
  if (!name) return null;
  // The same name can sit on a laptop and a phone version of a control; take the one that is showing.
  for (const el of document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`)) {
    if (el.getClientRects().length > 0) return el;
  }
  return null;
}

type Shown = Omit<TourStep, "fallback" | "optional">;

/** Fits the tour to this screen: swaps in phone wording and drops steps that have nothing to point at. */
function fit(tour: Tour): Shown[] {
  return tour.steps.flatMap((step): Shown[] => {
    if (!step.target || find(step.target)) return [step];
    if (step.fallback) return [find(step.fallback.target) ? step.fallback : { ...step.fallback, target: undefined }];
    return step.optional ? [] : [{ ...step, target: undefined }];
  });
}

const HEADER = 84; // the sticky top bar plus breathing room
const DIM = "0 0 0 200vmax rgb(14 26 43 / 0.64)";
const RING = `0 0 0 2px rgb(255 255 255 / 0.95), ${DIM}`;
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));

/** True for anything in the top bar, the sidebar or the phone's tab bar, which stay put when the page scrolls. */
function pinned(el: HTMLElement) {
  for (let node: HTMLElement | null = el; node && node !== document.body; node = node.parentElement) {
    const { position } = getComputedStyle(node);
    if (position === "fixed" || position === "sticky") return true;
  }
  return false;
}

function bringIntoView(el: HTMLElement, cardHeight: number) {
  if (pinned(el)) return;
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight;
  const room = cardHeight + 26; // the card plus the gap around it
  const compact = window.innerWidth < 640;
  const bottom = vh - (compact ? room : 28);
  const inView = rect.top >= HEADER && rect.bottom <= bottom;
  // Leave it where it is when it can be seen and the card has somewhere to go.
  if (inView && (compact || vh - rect.bottom >= room || rect.top >= room)) return;
  // Otherwise sit it just under the top bar, which leaves the most room for the card below it.
  window.scrollBy({ top: rect.top - HEADER - (rect.height > bottom - HEADER ? 0 : 12), behavior: "instant" });
}

function TourLayer({
  tour,
  index,
  next,
  onStep,
  onClose,
  onContinue,
  onMute,
}: {
  tour: Tour;
  index: number;
  next?: Tour;
  onStep: (step: number) => void;
  onClose: () => void;
  onContinue: (next: Tour) => void;
  onMute: () => void;
}) {
  const [steps] = useState(() => fit(tour));
  const at = Math.min(index, steps.length - 1);
  const step = steps[at];
  const last = at === steps.length - 1;
  const welcome = tour.id === "overview" && at === 0;

  const holeRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const placed = useRef(false);
  /** When the move to the current step finishes; until then, follow-up placements keep the glide going. */
  const settleAt = useRef(0);

  const place = useCallback(
    (animate: boolean) => {
      const hole = holeRef.current;
      const card = cardRef.current;
      if (!hole || !card) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const now = performance.now();
      if (animate && placed.current) settleAt.current = now + 340;
      const duration = now < settleAt.current ? "320ms" : "0ms";
      hole.style.transitionDuration = duration;
      card.style.transitionDuration = duration;

      const el = find(step.target);
      let spot: { top: number; left: number; right: number; bottom: number } | null = null;
      if (el) {
        const rect = el.getBoundingClientRect();
        const top = Math.max(rect.top - 6, 6);
        const left = Math.max(rect.left - 6, 6);
        const right = Math.min(rect.right + 6, vw - 6);
        const bottom = Math.min(rect.bottom + 6, vh - 6);
        if (right > left && bottom > top) spot = { top, left, right, bottom };
      }
      Object.assign(
        hole.style,
        spot
          ? { top: `${spot.top}px`, left: `${spot.left}px`, width: `${spot.right - spot.left}px`, height: `${spot.bottom - spot.top}px`, boxShadow: RING }
          : { top: `${vh / 2}px`, left: `${vw / 2}px`, width: "0px", height: "0px", boxShadow: DIM },
      );
      hole.dataset.on = spot ? "true" : "false";

      const cw = card.offsetWidth;
      const ch = card.offsetHeight;
      const margin = 12;
      const gap = 14;
      let x = (vw - cw) / 2;
      let y = (vh - ch) / 2;
      if (spot && vw < 640) {
        // Phones: the card sits along the bottom, unless that would hide the start of what it points at.
        const low = vh - ch - margin - 8;
        const showing = Math.min(spot.bottom, low - 8) - spot.top;
        y = showing >= Math.min(spot.bottom - spot.top, 140) ? low : margin;
      } else if (spot) {
        const centred = clamp((spot.left + spot.right) / 2 - cw / 2, margin, vw - cw - margin);
        const level = clamp(spot.top, margin, vh - ch - margin);
        if (vh - spot.bottom >= ch + gap + margin) [x, y] = [centred, spot.bottom + gap];
        else if (spot.top >= ch + gap + margin) [x, y] = [centred, spot.top - gap - ch];
        else if (vw - spot.right >= cw + gap + margin) [x, y] = [spot.right + gap, level];
        else if (spot.left >= cw + gap + margin) [x, y] = [spot.left - gap - cw, level];
        // A target that fills the screen: tuck the card into its bottom corner.
        else [x, y] = [vw - cw - 28, vh - ch - 28];
      }
      card.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
      placed.current = true;
    },
    [step.target],
  );

  useLayoutEffect(() => {
    const el = find(step.target);
    if (el) bringIntoView(el, cardRef.current?.offsetHeight ?? 0);
    place(true);
    primaryRef.current?.focus({ preventScroll: true });

    const follow = () => place(false);
    window.addEventListener("scroll", follow, { passive: true, capture: true });
    window.addEventListener("resize", follow);
    // The page under the tour can still shift (a chart finishing, a record arriving from another device).
    const observer = new ResizeObserver(follow);
    observer.observe(document.body);
    return () => {
      window.removeEventListener("scroll", follow, { capture: true });
      window.removeEventListener("resize", follow);
      observer.disconnect();
    };
  }, [place, step.target, at]);

  const forward = useCallback(() => (last ? onClose() : onStep(at + 1)), [at, last, onClose, onStep]);
  const back = useCallback(() => at > 0 && onStep(at - 1), [at, onStep]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      else if (event.key === "ArrowRight") forward();
      else if (event.key === "ArrowLeft") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [back, forward, onClose]);

  if (!step) return null;
  const hero = !step.target;
  const finale = last && !next;

  return (
    <div className="fixed inset-0 z-[80] animate-fade print:hidden">
      {/* Catches every click so the page underneath cannot be changed by accident. */}
      <div className="absolute inset-0" />
      <div
        ref={holeRef}
        aria-hidden
        className="group pointer-events-none fixed rounded-[1.25rem] transition-all ease-out"
        style={{ boxShadow: DIM }}
      >
        <span className="absolute inset-0 hidden rounded-[inherit] animate-halo group-data-[on=true]:block" />
      </div>

      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        aria-describedby="tour-body"
        className={cn(
          "fixed left-0 top-0 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-3xl bg-white shadow-lift transition-transform ease-out",
          hero ? "w-[26rem]" : "w-[23rem]",
        )}
      >
        {hero && (
          <div className="blueprint relative overflow-hidden bg-navy px-6 pb-6 pt-7 text-white">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-[radial-gradient(closest-side,rgb(200_55_45/0.5),transparent)]"
            />
            <div className="relative flex items-center gap-3">
              {finale ? (
                <span className="grid size-11 place-items-center rounded-2xl bg-white text-navy">
                  <Check className="size-6" strokeWidth={3} />
                </span>
              ) : (
                <Mark tone="light" className="size-11" />
              )}
              <p className="flex-1 text-xs font-semibold uppercase tracking-[0.16em] text-white/60">
                {finale ? "All done" : welcome ? "A quick tour" : `${tour.label} tour`}
              </p>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close the tour"
                className="-mr-1.5 grid size-8 place-items-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>
        )}

        <div key={at} className="animate-tour-in p-5 sm:p-6">
          {!hero && (
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-xs font-semibold text-muted">
                <span className="rounded-full bg-tint-pink px-2.5 py-1 text-brand-600">{tour.label}</span>
                <span className="tabular-nums">
                  {at + 1} of {steps.length}
                </span>
              </p>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close the tour"
                className="-mr-1.5 grid size-8 place-items-center rounded-full text-muted transition hover:bg-tint-sand hover:text-ink"
              >
                <X className="size-4" />
              </button>
            </div>
          )}

          {step.demo && <Demo kind={step.demo} />}

          <h2 id="tour-title" className={cn("font-semibold tracking-tight text-ink", hero ? "text-2xl" : "text-lg")}>
            {step.title}
          </h2>
          <p id="tour-body" className="mt-1.5 text-[15px] leading-relaxed text-ink/75">
            {step.body}
          </p>

          {steps.length > 1 && (
            <div aria-hidden className="mt-5 flex gap-1.5">
              {steps.map((item, i) => (
                <span
                  key={item.title + i}
                  className={cn("h-1.5 rounded-full transition-all duration-300", i === at ? "w-6 bg-brand" : i < at ? "w-1.5 bg-navy" : "w-1.5 bg-line")}
                />
              ))}
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
            {at === 0 ? (
              <button type="button" onClick={onMute} className="mr-auto text-sm font-medium text-muted underline decoration-line underline-offset-4 hover:text-ink">
                Turn off tours
              </button>
            ) : (
              <button type="button" onClick={back} aria-label="Back" className={btn("ghost", "mr-auto size-10 px-0")}>
                <ArrowLeft className="size-4" />
              </button>
            )}
            {welcome && (
              <button type="button" onClick={onClose} className={btn("soft")}>
                Not now
              </button>
            )}
            {last && next && (
              <button type="button" onClick={onClose} className={btn("soft")}>
                Done
              </button>
            )}
            {last && next ? (
              <button ref={primaryRef} type="button" onClick={() => onContinue(next)} className={btn("brand")}>
                Next: {next.label}
                <ArrowRight className="size-4" />
              </button>
            ) : (
              <button ref={primaryRef} type="button" onClick={forward} className={btn(last ? "brand" : "primary")}>
                {last ? "Done" : welcome ? "Show me around" : "Next"}
                {last ? <Check className="size-4" /> : <ArrowRight className="size-4" />}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Looping demos ---------- */

const carry = (x: string, y = "0px") => ({ "--carry-x": x, "--carry-y": y }) as CSSProperties;

/** Grey bars standing in for a card's lines of text. */
function Lines({ widths }: { widths: string[] }) {
  return (
    <>
      {widths.map((width, i) => (
        <span key={i} className={cn("block h-1 rounded-full", i === 0 ? "bg-ink/60" : "mt-1 bg-ink/15", width)} />
      ))}
    </>
  );
}

function Demo({ kind }: { kind: TourDemo }) {
  return (
    <div aria-hidden className="blueprint-light mb-4 select-none rounded-2xl bg-paper p-3">
      {kind === "drag-lead" && (
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              ["New", "bg-tint-pink text-brand-600"],
              ["Contacted", "bg-tint-peach text-[#8a4b12]"],
              ["Quoted", "bg-tint-blue text-navy"],
            ] as const
          ).map(([label, chip], column) => (
            <div key={label} className="h-[5.5rem] rounded-xl bg-white/80 p-1.5">
              <span className={cn("inline-block rounded-full px-1.5 py-0.5 text-[9px] font-bold leading-none", chip)}>{label}</span>
              {column === 0 && (
                <div className="relative z-10 mt-1.5 animate-demo-carry rounded-lg border border-line bg-white p-1.5 shadow-soft" style={carry("calc(100% + 20px)")}>
                  <Lines widths={["w-3/4", "w-full", "w-1/2"]} />
                  <MousePointer2 className="absolute -bottom-2 right-1 size-4 fill-ink text-white" />
                </div>
              )}
              {column === 2 && (
                <div className="mt-1.5 rounded-lg border border-line bg-white p-1.5">
                  <Lines widths={["w-2/3", "w-full"]} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {kind === "drag-job" && (
        <div className="grid grid-cols-5 gap-1.5">
          {["Mon", "Tue", "Wed", "Thu", "Fri"].map((day, column) => (
            <div key={day} className="relative h-[5.5rem] rounded-xl bg-white/80 p-1">
              <span className="block px-0.5 pb-1 text-[9px] font-bold leading-none text-muted">{day}</span>
              {column === 0 && <div className="h-6 rounded-md bg-tint-blue" />}
              {column === 1 && (
                <div className="relative z-10 h-7 animate-demo-carry rounded-md bg-tint-peach p-1 shadow-soft" style={carry("calc(200% + 28px)", "0px")}>
                  <Lines widths={["w-3/4", "w-1/2"]} />
                  <MousePointer2 className="absolute -bottom-2 right-0 size-4 fill-ink text-white" />
                </div>
              )}
              {column === 3 && (
                <span className="absolute -left-3 bottom-1.5 z-20 animate-demo-late whitespace-nowrap rounded-lg bg-navy px-2 py-1.5 text-[9px] font-bold leading-none text-white shadow-lift">
                  Start 9:00 am
                </span>
              )}
              {column === 4 && <div className="h-6 rounded-md bg-tint-pink" />}
            </div>
          ))}
        </div>
      )}

      {kind === "sign" && (
        <div className="flex items-center gap-3">
          <div className="h-[5.5rem] flex-1 rounded-xl border border-line bg-white p-3">
            <Lines widths={["w-1/2", "w-full", "w-5/6"]} />
            <svg viewBox="0 0 120 30" className="mt-1.5 h-7 w-full" fill="none">
              <path d="M6 26h108" stroke="#e6e3dc" strokeWidth="1.5" />
              <path
                d="M10 20c6-14 10-14 9-3s6 4 10-4 6 9 12 3 6-10 10-2 10-12 14-3 9 4 16-2"
                stroke="#14284b"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={100}
                strokeDasharray={100}
                className="animate-demo-draw"
                style={{ "--draw-length": 100 } as CSSProperties}
              />
            </svg>
          </div>
          <span className="flex animate-demo-late items-center gap-1 rounded-full bg-tint-mint px-2.5 py-1.5 text-[11px] font-bold text-[#11603f]">
            <Check className="size-3" strokeWidth={3} />
            Signed
          </span>
        </div>
      )}

      {kind === "sort" && (
        <div className="flex items-center gap-2.5">
          <div className="h-[5.5rem] flex-1 rounded-xl border border-line bg-white p-3">
            <span className="mb-1.5 inline-block rounded-full bg-tint-sand px-1.5 py-0.5 text-[9px] font-bold leading-none text-muted">Call note</span>
            <Lines widths={["w-5/6", "w-full", "w-2/3", "w-3/4"]} />
          </div>
          <Sparkles className="size-5 shrink-0 text-brand" />
          <div className="flex-1 animate-demo-late rounded-xl bg-tint-blue p-3">
            <span className="block text-[9px] font-bold uppercase leading-none tracking-wide text-navy/60">This looks like</span>
            <span className="mt-1 block text-sm font-bold leading-tight text-navy">A new lead</span>
            <span className="mt-1.5 block h-1 w-3/4 rounded-full bg-navy/20" />
            <span className="mt-1 block h-1 w-1/2 rounded-full bg-navy/20" />
          </div>
        </div>
      )}
    </div>
  );
}
