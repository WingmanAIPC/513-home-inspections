"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, CalendarCheck, ChevronDown, Menu, Phone, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { business, media } from "@/lib/site/business";
import { services } from "@/lib/site/services";
import { cn } from "@/lib/utils";
import { ButtonLink, serviceIcons } from "./ui";

const NAV = [
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/service-area", label: "Service Area" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

export function Logo({ className }: { className?: string }) {
  const ref = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed) {
    return (
      <span className={cn("flex items-baseline gap-1.5 font-semibold tracking-tight", className)}>
        <span className="text-2xl text-brand">513</span>
        <span className="text-sm uppercase tracking-[0.14em] text-navy">Home Inspections</span>
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={media.logo}
      alt="513 Home Inspections, LLC"
      width={296}
      height={154}
      onError={() => setFailed(true)}
      className={cn("h-11 w-auto", className)}
    />
  );
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div
        className={cn(
          "mx-auto flex h-16 max-w-[76rem] items-center justify-between gap-4 rounded-full border px-3 pl-5 transition-all duration-300",
          scrolled || open
            ? "border-line bg-white/90 shadow-soft backdrop-blur-xl"
            : "border-transparent bg-white/60 backdrop-blur-md",
        )}
      >
        <Link href="/" aria-label="513 Home Inspections home" className="shrink-0">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) =>
            item.href === "/services" ? (
              <div key={item.href} className="group relative">
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium text-ink/75 transition hover:bg-ink/5 hover:text-ink",
                    pathname.startsWith("/services") && "text-ink",
                  )}
                >
                  {item.label}
                  <ChevronDown className="size-3.5 transition group-hover:rotate-180" />
                </Link>
                <div className="invisible absolute left-1/2 top-full w-[34rem] -translate-x-1/2 pt-3 opacity-0 transition-all duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  <div className="grid grid-cols-2 gap-1 rounded-3xl border border-line bg-white p-3 shadow-lift">
                    {services.map((service) => {
                      const Icon = serviceIcons[service.icon];
                      return (
                        <Link
                          key={service.slug}
                          href={`/services/${service.slug}`}
                          className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium text-ink/80 transition hover:bg-paper hover:text-ink"
                        >
                          <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-tint-blue text-navy">
                            <Icon className="size-4" />
                          </span>
                          {service.shortName}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium text-ink/75 transition hover:bg-ink/5 hover:text-ink",
                  pathname === item.href && "text-ink",
                )}
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={business.phoneHref}
            className="hidden items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-ink transition hover:bg-ink/5 md:flex"
          >
            <Phone className="size-4 text-brand" />
            {business.phone}
          </a>
          <ButtonLink href="/book" size="sm" className="max-sm:hidden">
            <CalendarCheck className="size-4" />
            Book inspection
          </ButtonLink>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid size-10 place-items-center rounded-full bg-ink text-white lg:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="mx-auto mt-2 max-h-[calc(100dvh-6rem)] max-w-[76rem] overflow-y-auto rounded-4xl border border-line bg-white p-4 shadow-lift lg:hidden"
          >
            <nav aria-label="Mobile" className="grid" onClick={() => setOpen(false)}>
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center justify-between rounded-2xl px-4 py-3.5 text-lg font-semibold text-ink active:bg-paper"
                >
                  {item.label}
                  <ArrowUpRight className="size-4 text-subtle" />
                </Link>
              ))}
            </nav>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-4" onClick={() => setOpen(false)}>
              <ButtonLink href={business.phoneHref} variant="outline">
                <Phone className="size-4" />
                Call
              </ButtonLink>
              <ButtonLink href="/book">
                <CalendarCheck className="size-4" />
                Book
              </ButtonLink>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

/** Thumb-reach call and book bar on phones. */
export function MobileCta() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
      <div className="grid grid-cols-2 gap-2">
        <ButtonLink href={business.phoneHref} variant="dark">
          <Phone className="size-4" />
          Call now
        </ButtonLink>
        <ButtonLink href="/book">
          <CalendarCheck className="size-4" />
          Book online
        </ButtonLink>
      </div>
    </div>
  );
}
