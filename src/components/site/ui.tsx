import Link from "next/link";
import {
  Bug,
  CalendarClock,
  ChartNoAxesCombined,
  Cctv,
  ClipboardCheck,
  FlaskConical,
  Frame,
  House,
  Radiation,
  Waves,
  type LucideIcon,
} from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import type { ServiceIcon } from "@/lib/site/services";
import { cn } from "@/lib/utils";

export const serviceIcons: Record<ServiceIcon, LucideIcon> = {
  home: House,
  frame: Frame,
  bug: Bug,
  chart: ChartNoAxesCombined,
  radon: Radiation,
  calendar: CalendarClock,
  scope: Cctv,
  flask: FlaskConical,
  waves: Waves,
  clipboard: ClipboardCheck,
};

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";

const buttonVariants = {
  primary: "bg-brand text-white shadow-[0_8px_20px_-8px_rgb(200_55_45/0.7)] hover:bg-brand-600",
  dark: "bg-ink text-white hover:bg-navy",
  outline: "border border-ink/15 bg-white/70 text-ink hover:border-ink/30 hover:bg-white",
  ghost: "text-ink hover:bg-ink/5",
  light: "bg-white text-ink hover:bg-white/90",
  glass: "border border-white/25 bg-white/10 text-white backdrop-blur hover:bg-white/20",
} as const;

const buttonSizes = {
  sm: "h-10 px-4 text-sm",
  md: "h-12 px-6 text-[15px]",
  lg: "h-14 px-7 text-base",
} as const;

type ButtonStyle = { variant?: keyof typeof buttonVariants; size?: keyof typeof buttonSizes };

export const buttonClass = ({ variant = "primary", size = "md" }: ButtonStyle = {}, className?: string) =>
  cn(buttonBase, buttonVariants[variant], buttonSizes[size], className);

/** Internal routes use next/link; tel:, mailto: and external URLs use a plain anchor. */
export function ButtonLink({
  href,
  variant,
  size,
  className,
  children,
  ...rest
}: ButtonStyle & { href: string; className?: string; children: ReactNode } & Omit<ComponentProps<"a">, "href">) {
  const classes = buttonClass({ variant, size }, className);
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={classes} {...rest}>
        {children}
      </Link>
    );
  }
  const external = href.startsWith("http");
  return (
    <a href={href} className={classes} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
      {children}
    </a>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand", className)}>
      <span aria-hidden className="h-px w-6 bg-brand" />
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && <Eyebrow className={align === "center" ? "justify-center" : undefined}>{eyebrow}</Eyebrow>}
      <h2 className="mt-4 text-balance text-3xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-4xl md:text-[2.75rem]">
        {title}
      </h2>
      {lead && <p className="mt-5 text-pretty text-lg leading-relaxed text-muted">{lead}</p>}
    </div>
  );
}

/** Serif italic accent used inside headings. */
export function Accent({ children }: { children: ReactNode }) {
  return <em className="font-serif font-normal italic tracking-normal text-brand">{children}</em>;
}
