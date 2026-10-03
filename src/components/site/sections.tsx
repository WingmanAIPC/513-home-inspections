import Link from "next/link";
import { ArrowUpRight, ChevronDown, Star } from "lucide-react";
import { business } from "@/lib/site/business";
import type { Service } from "@/lib/site/services";
import { cn } from "@/lib/utils";
import { ButtonLink, Eyebrow, serviceIcons } from "./ui";

/** Top-of-page banner for interior pages. */
export function PageHero({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden pt-32 sm:pt-40">
      <div
        aria-hidden
        className="blueprint-light pointer-events-none absolute inset-x-0 top-0 h-[32rem] [mask-image:linear-gradient(to_bottom,black_25%,transparent)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[32rem] bg-[radial-gradient(55%_60%_at_80%_0%,rgb(200_55_45/0.09),transparent_70%),radial-gradient(50%_60%_at_10%_0%,rgb(42_90_170/0.12),transparent_70%)]"
      />
      <div className="container-site relative pb-14 md:pb-20">
        <div className="animate-rise">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="mt-5 max-w-4xl text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl md:text-6xl">
            {title}
          </h1>
          {lead && <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted sm:text-xl">{lead}</p>}
          {children && <div className="mt-8">{children}</div>}
        </div>
      </div>
    </section>
  );
}

export function ServiceCard({ service, featured }: { service: Service; featured?: boolean }) {
  const Icon = serviceIcons[service.icon];
  return (
    <Link
      href={`/services/${service.slug}`}
      className={cn(
        "group relative flex h-full flex-col justify-between overflow-hidden rounded-4xl border p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-7",
        featured ? "blueprint border-navy bg-navy text-white" : "border-line bg-white text-ink hover:border-ink/15",
      )}
    >
      {featured && (
        <div
          aria-hidden
          className="absolute -right-16 -top-20 size-64 rounded-full bg-[radial-gradient(closest-side,rgb(200_55_45/0.5),transparent)]"
        />
      )}
      <div className="relative flex items-start justify-between">
        <span
          className={cn(
            "grid size-12 place-items-center rounded-2xl",
            featured ? "bg-white/10 text-white" : "bg-tint-blue text-navy",
          )}
        >
          <Icon className="size-5.5" />
        </span>
        <span
          className={cn(
            "grid size-9 place-items-center rounded-full border transition duration-300 group-hover:rotate-45",
            featured
              ? "border-white/20 text-white group-hover:bg-white group-hover:text-navy"
              : "border-line text-ink group-hover:border-ink group-hover:bg-ink group-hover:text-white",
          )}
        >
          <ArrowUpRight className="size-4" />
        </span>
      </div>
      <div className="relative mt-10">
        <h3 className={cn("font-semibold tracking-tight", featured ? "text-2xl sm:text-3xl" : "text-lg")}>
          {service.name}
        </h3>
        <p className={cn("mt-2 leading-relaxed", featured ? "max-w-md text-white/70" : "text-sm text-muted")}>
          {service.summary}
        </p>
      </div>
    </Link>
  );
}

/** Native <details> accordion: works without JavaScript and is keyboard accessible. */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-line overflow-hidden rounded-4xl border border-line bg-white">
      {items.map((item) => (
        <details key={item.q} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 px-6 py-5 text-left text-base font-semibold text-ink transition hover:bg-paper/60 sm:px-8 sm:text-lg [&::-webkit-details-marker]:hidden">
            {item.q}
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-paper text-ink transition group-open:rotate-180 group-open:bg-ink group-open:text-white">
              <ChevronDown className="size-4" />
            </span>
          </summary>
          <p className="px-6 pb-6 leading-relaxed text-muted sm:px-8">{item.a}</p>
        </details>
      ))}
    </div>
  );
}

export function Stars({ className }: { className?: string }) {
  return (
    <span className={cn("flex text-[#f5a524]", className)} role="img" aria-label="5 out of 5 stars">
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} className="size-4 fill-current" />
      ))}
    </span>
  );
}

export function Credentials({ className }: { className?: string }) {
  return (
    <dl className={cn("grid gap-3 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {business.licenses.map((license) => (
        <div key={license.label} className="rounded-3xl border border-line bg-white p-5">
          <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-subtle">{license.label}</dt>
          <dd className="mt-2 font-semibold text-ink">{license.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function BookingAside() {
  return (
    <aside className="blueprint rounded-4xl bg-navy p-7 text-white">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/55">Ready to book?</p>
      <p className="mt-3 text-2xl font-semibold leading-tight tracking-tight">Schedule online in minutes.</p>
      <p className="mt-3 text-sm leading-relaxed text-white/65">
        Andy personally handles every inspection. Cheryl confirms your appointment and keeps you posted.
      </p>
      <div className="mt-6 grid gap-2.5">
        <ButtonLink href="/book">
          Book online now
          <ArrowUpRight className="size-4" />
        </ButtonLink>
        <ButtonLink href={business.phoneHref} variant="glass">
          Call {business.phone}
        </ButtonLink>
      </div>
    </aside>
  );
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
