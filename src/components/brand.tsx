import { cn } from "@/lib/utils";

// The 513 brand marks. One roofline, one number, two typefaces: used
// identically on the public website and inside the hub.

type MarkTone = "navy" | "light" | "red";

const MARK: Record<MarkTone, { tile: string; ink: string; roof: string }> = {
  navy: { tile: "#14284b", ink: "#ffffff", roof: "#e2574c" },
  light: { tile: "#ffffff", ink: "#14284b", roof: "#c8372d" },
  red: { tile: "#c8372d", ink: "#ffffff", roof: "#ffffff" },
};

/** The symbol: a roofline with a chimney over the 513 area code. */
export function Mark({ tone = "navy", className, title = "513 Home Inspections" }: { tone?: MarkTone; className?: string; title?: string }) {
  const c = MARK[tone];
  return (
    <svg viewBox="0 0 64 64" role="img" aria-label={title} className={cn("size-10 shrink-0", className)}>
      <rect width="64" height="64" rx="18" fill={c.tile} />
      <path d="M43.5 17v7" fill="none" stroke={c.roof} strokeWidth="4.5" strokeLinecap="round" />
      <path d="M12.5 30 32 14l19.5 16" fill="none" stroke={c.roof} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <text
        x="32"
        y="51"
        textAnchor="middle"
        fontSize="19.5"
        fontWeight="700"
        letterSpacing="-0.6"
        fill={c.ink}
        style={{ fontFamily: "var(--font-jakarta), Arial, sans-serif" }}
      >
        513
      </text>
    </svg>
  );
}

/**
 * The full lockup. `variant="site"` reads "513 Home Inspections";
 * `variant="hub"` reads "513 Hub". `onDark` flips it for navy backgrounds.
 */
export function Logo({
  variant = "site",
  onDark = false,
  className,
  markClassName,
}: {
  variant?: "site" | "hub";
  onDark?: boolean;
  className?: string;
  markClassName?: string;
}) {
  return (
    <span className={cn("flex items-center gap-2.5", onDark ? "text-white" : "text-ink", className)}>
      <Mark tone={onDark ? "light" : "navy"} className={markClassName} />
      <span className="leading-none">
        <span className="block whitespace-nowrap text-[17px] font-bold tracking-tight">
          513{" "}
          <em className={cn("font-serif text-[1.2em] font-normal italic", onDark ? "text-white" : "text-brand")}>
            {variant === "hub" ? "Hub" : "Home Inspections"}
          </em>
        </span>
        <span className={cn("mt-1 block text-[9.5px] font-semibold uppercase tracking-[0.2em]", onDark ? "text-white/55" : "text-subtle")}>
          {variant === "hub" ? "Home Inspections" : "Fairfield, Ohio"}
        </span>
      </span>
    </span>
  );
}
