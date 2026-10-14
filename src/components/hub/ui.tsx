"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, X } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import type { InspectionStatus, LeadStage } from "@/lib/hub/types";
import { cn, initials } from "@/lib/utils";

/* ---------- Surfaces ---------- */

export function Card({ className, children, ...rest }: ComponentProps<"div">) {
  return (
    <div className={cn("rounded-3xl border border-line bg-white", className)} {...rest}>
      {children}
    </div>
  );
}

export function PageHeader({
  title,
  accent,
  lead,
  children,
}: {
  title: string;
  /** Second half of the title, set in the brand red. */
  accent?: string;
  lead?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-balance text-[1.75rem] font-semibold leading-[1.1] tracking-tight text-ink sm:text-[2.1rem]">
          {title}
          {accent && <span className="text-brand"> {accent}</span>}
        </h1>
        {lead && <p className="mt-1.5 text-sm text-muted">{lead}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Empty({ title, body, children }: { title: string; body?: string; children?: ReactNode }) {
  return (
    <div className="grid place-items-center rounded-3xl border border-dashed border-line bg-white/60 px-6 py-14 text-center">
      <p className="font-semibold text-ink">{title}</p>
      {body && <p className="mt-1 max-w-sm text-sm text-muted">{body}</p>}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}

/* ---------- Buttons ---------- */

const btnVariants = {
  primary: "bg-navy text-white hover:bg-navy-600",
  brand: "bg-brand text-white hover:bg-brand-600",
  outline: "border border-line bg-white text-ink hover:border-ink/25",
  soft: "bg-tint-sand text-ink hover:bg-line",
  ghost: "text-ink hover:bg-ink/5",
} as const;

export const btn = (variant: keyof typeof btnVariants = "primary", className?: string) =>
  cn(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-full text-sm font-semibold transition active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
    // The default height and padding step aside when the caller sets its own: with two
    // competing classes the stylesheet decides which wins, not the order they are written in.
    !/(^|\s)(h|size)-/.test(className ?? "") && "h-10",
    !/(^|\s)px-/.test(className ?? "") && "px-4",
    btnVariants[variant],
    className,
  );

export function Button({
  variant,
  className,
  ...rest
}: ComponentProps<"button"> & { variant?: keyof typeof btnVariants }) {
  return <button type="button" className={btn(variant, className)} {...rest} />;
}

export function CopyButton({
  text,
  label = "Copy",
  className,
  onCopied,
}: {
  text: string;
  label?: string;
  className?: string;
  onCopied?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="outline"
      className={className}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          onCopied?.();
          setTimeout(() => setCopied(false), 1600);
        } catch {
          // Clipboard blocked (insecure context); nothing sensible to do.
        }
      }}
    >
      {copied ? <Check className="size-4 text-[#11794d]" /> : <Copy className="size-4" />}
      {copied ? "Copied" : label}
    </Button>
  );
}

/* ---------- Form controls ---------- */

export const input =
  "h-11 w-full rounded-2xl border border-line bg-white px-3.5 text-[15px] text-ink placeholder:text-subtle transition focus:border-navy-600 focus:outline-none focus:ring-4 focus:ring-navy-600/10";

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn("grid gap-1.5", className)}>
      <span className="text-[13px] font-semibold text-ink">{label}</span>
      {children}
      {hint && <span className="text-xs text-subtle">{hint}</span>}
    </label>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={cn(
        "relative h-6 w-11 shrink-0 rounded-full transition-colors",
        checked ? "bg-ink" : "bg-line",
      )}
    >
      <span
        className={cn(
          "absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform",
          checked && "translate-x-5",
        )}
      />
    </button>
  );
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  className,
  "data-tour": tour,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string; count?: number }[];
  className?: string;
  /** Lets a guided tour point at this control. */
  "data-tour"?: string;
}) {
  return (
    <div data-tour={tour} className={cn("no-scrollbar flex max-w-full gap-1 overflow-x-auto rounded-full bg-tint-sand p-1", className)}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          ref={(node) => {
            // Keep the selected tab in view without scrolling the page behind it.
            const parent = node?.parentElement;
            if (!node || !parent || value !== option.value) return;
            const left = node.offsetLeft;
            const right = left + node.offsetWidth;
            if (left < parent.scrollLeft) parent.scrollLeft = left;
            else if (right > parent.scrollLeft + parent.clientWidth) parent.scrollLeft = right - parent.clientWidth;
          }}
          onClick={() => onChange(option.value)}
          className={cn(
            "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold transition sm:px-3.5",
            value === option.value ? "bg-white text-ink shadow-soft" : "text-muted hover:text-ink",
          )}
        >
          {option.label}
          {option.count !== undefined && (
            <span className={cn("text-xs tabular-nums", value === option.value ? "text-brand" : "text-subtle")}>
              {option.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

/* ---------- Chips ---------- */

// Status always pairs a colour with a text label and a marker, never colour alone.
const stageStyle: Record<LeadStage, string> = {
  new: "bg-tint-pink text-brand-600",
  contacted: "bg-tint-peach text-[#8a4b12]",
  quoted: "bg-tint-blue text-navy",
  booked: "bg-tint-mint text-[#11603f]",
  lost: "bg-tint-sand text-muted",
};
const statusStyle: Record<InspectionStatus, string> = {
  scheduled: "bg-tint-peach text-[#8a4b12]",
  confirmed: "bg-tint-blue text-navy",
  inspected: "bg-tint-pink text-brand-600",
  delivered: "bg-tint-mint text-[#11603f]",
};

export function Chip({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold", className)}>
      {children}
    </span>
  );
}

export function StageChip({ stage, label }: { stage: LeadStage; label: string }) {
  return (
    <Chip className={stageStyle[stage]}>
      <span className="size-1.5 rounded-full bg-current" />
      {label}
    </Chip>
  );
}

export function StatusChip({ status, label }: { status: InspectionStatus; label: string }) {
  return (
    <Chip className={statusStyle[status]}>
      {status === "delivered" ? <Check className="size-3" strokeWidth={3} /> : <span className="size-1.5 rounded-full bg-current" />}
      {label}
    </Chip>
  );
}

export function Avatar({ name, className }: { name: string; className?: string }) {
  const tints = ["bg-tint-blue text-navy", "bg-tint-peach text-[#8a4b12]", "bg-tint-pink text-brand-600", "bg-tint-mint text-[#11603f]"];
  const tint = tints[[...name].reduce((hash, ch) => (hash * 31 + ch.charCodeAt(0)) >>> 0, 7) % tints.length];
  return (
    <span className={cn("grid size-9 shrink-0 place-items-center rounded-full text-xs font-bold", tint, className)}>
      {initials(name)}
    </span>
  );
}

/* ---------- Drawer ---------- */

/** Right-hand panel on desktop, bottom sheet on phones. */
export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] flex items-end justify-end sm:items-stretch" role="dialog" aria-modal aria-label={title}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ y: "100%", x: 0 }}
            animate={{ y: 0, x: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            className="relative flex max-h-[92dvh] w-full flex-col rounded-t-4xl bg-paper shadow-lift sm:m-3 sm:max-h-none sm:w-[30rem] sm:rounded-4xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
              <div className="min-w-0">
                <h2 className="truncate text-lg font-semibold tracking-tight text-ink">{title}</h2>
                {subtitle && <div className="mt-1 text-sm text-muted">{subtitle}</div>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-ink shadow-soft hover:bg-tint-sand"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">{children}</div>
            {footer && (
              <div className="flex flex-wrap gap-2 border-t border-line bg-white px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:rounded-b-4xl">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* ---------- Popover and toast ---------- */

const within = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));

/**
 * A small menu that opens beside whatever was just tapped or dropped, found by
 * a CSS selector. On phones it is a sheet along the bottom instead.
 */
export function Popover({
  anchor,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: {
  anchor: string;
  onClose: () => void;
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);

  const place = useCallback(() => {
    const el = panel.current;
    if (!el) return;
    if (window.innerWidth < 640) {
      el.style.left = "";
      el.style.top = "";
      return;
    }
    const target = [...document.querySelectorAll(anchor)].find((node) => node.getClientRects().length > 0)?.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    let x = (vw - w) / 2;
    let y = (vh - h) / 2;
    if (target) {
      const level = within(target.top - 16, 12, vh - h - 12);
      if (vw - target.right >= w + 24) [x, y] = [target.right + 12, level];
      else if (target.left >= w + 24) [x, y] = [target.left - 12 - w, level];
      else [x, y] = [within(target.left, 12, vw - w - 12), within(target.bottom + 12, 12, vh - h - 12)];
    }
    el.style.left = `${Math.round(x)}px`;
    el.style.top = `${Math.round(y)}px`;
  }, [anchor]);

  useLayoutEffect(() => {
    place();
    const observer = new ResizeObserver(place);
    if (panel.current) observer.observe(panel.current);
    window.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [place]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[70] animate-fade" role="dialog" aria-modal aria-label={title}>
      <div onClick={onClose} className="absolute inset-0 bg-ink/30 backdrop-blur-[1px]" />
      <div
        ref={panel}
        className="fixed flex max-h-[92dvh] flex-col rounded-t-4xl bg-paper shadow-lift max-sm:inset-x-0 max-sm:bottom-0 sm:max-h-[calc(100dvh-1.5rem)] sm:w-[23rem] sm:rounded-3xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold tracking-tight text-ink">{title}</h2>
            {subtitle && <div className="mt-0.5 text-sm text-muted">{subtitle}</div>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-ink shadow-soft hover:bg-tint-sand"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">{children}</div>
        {footer && (
          <div className="flex flex-wrap gap-2 border-t border-line bg-white px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:rounded-b-3xl">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

/** A short confirmation along the bottom that clears itself. Give each new message its own `key`. */
export function Toast({ children, onDone, duration = 7000 }: { children: ReactNode; onDone: () => void; duration?: number }) {
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  useEffect(() => {
    const timer = window.setTimeout(() => done.current(), duration);
    return () => window.clearTimeout(timer);
  }, [duration]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center px-4 lg:bottom-8 lg:left-64 print:hidden">
      <div
        role="status"
        className="pointer-events-auto flex animate-rise flex-wrap items-center justify-center gap-x-4 gap-y-1 rounded-3xl bg-navy px-5 py-3 text-sm font-medium text-white shadow-lift"
      >
        {children}
      </div>
    </div>
  );
}

export function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-6 py-2.5 text-sm">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="text-right font-medium text-ink">{children}</dd>
    </div>
  );
}
