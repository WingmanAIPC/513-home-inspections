import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/brand";
import { business } from "@/lib/site/business";
import { cities, cityPath, featuredCities } from "@/lib/site/cities";
import { services } from "@/lib/site/services";
import { ButtonLink } from "./ui";

export function CtaBand() {
  return (
    <section className="container-site pb-20 md:pb-28">
      <div className="blueprint relative overflow-hidden rounded-5xl bg-navy px-6 py-14 text-white sm:px-12 md:py-20">
        <div
          aria-hidden
          className="absolute -right-24 -top-32 size-[28rem] rounded-full bg-[radial-gradient(closest-side,rgb(200_55_45/0.55),transparent)]"
        />
        <div
          aria-hidden
          className="absolute -bottom-40 -left-20 size-[26rem] rounded-full bg-[radial-gradient(closest-side,rgb(60_105_190/0.5),transparent)]"
        />
        <div className="relative grid gap-8 md:grid-cols-[1.3fr_1fr] md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/60">Ready when you are</p>
            <h2 className="mt-4 text-balance text-3xl font-semibold leading-[1.1] tracking-tight sm:text-4xl md:text-5xl">
              Book in minutes. <span className="text-brand-300">Report the same day.</span>
            </h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/70">
              Pick a time online or call and talk to Andy or Cheryl directly. Your report arrives the same day as your
              inspection.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row md:justify-end">
            <ButtonLink href="/book" size="lg">
              Book an inspection
              <ArrowUpRight className="size-4" />
            </ButtonLink>
            <ButtonLink href={business.phoneHref} size="lg" variant="glass">
              <Phone className="size-4" />
              {business.phone}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const featured = cities.filter((city) => featuredCities.includes(city.name));
  return (
    <footer className="border-t border-line bg-white pb-24 md:pb-0">
      <div className="container-site grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo markClassName="size-12" />
          <p className="mt-5 text-base font-semibold tracking-tight text-ink">Modern inspections, old-school integrity.</p>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted">
            InterNACHI Certified Professional Inspector serving Greater Cincinnati to Dayton. Family owned and operated.
          </p>
          <ul className="mt-6 space-y-3 text-sm">
            <li>
              <a href={business.phoneHref} className="flex items-center gap-3 font-semibold text-ink hover:text-brand">
                <Phone className="size-4 text-brand" />
                {business.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${business.email}`} className="flex items-center gap-3 text-ink hover:text-brand">
                <Mail className="size-4 text-brand" />
                {business.email}
              </a>
            </li>
            <li className="flex items-center gap-3 text-muted">
              <MapPin className="size-4 text-brand" />
              {business.mailing}
            </li>
          </ul>
        </div>

        <FooterColumn title="Services">
          {services.map((service) => (
            <FooterLink key={service.slug} href={`/services/${service.slug}`}>
              {service.shortName}
            </FooterLink>
          ))}
        </FooterColumn>

        <FooterColumn title="Areas we serve">
          {featured.map((city) => (
            <FooterLink key={city.slug} href={cityPath(city)}>
              {city.name}, OH
            </FooterLink>
          ))}
          <FooterLink href="/service-area">All 100+ communities</FooterLink>
        </FooterColumn>

        <FooterColumn title="Company">
          <FooterLink href="/about">About</FooterLink>
          <FooterLink href="/service-area">Service Area</FooterLink>
          <FooterLink href="/blog">Blog</FooterLink>
          <FooterLink href="/contact">Contact</FooterLink>
          <FooterLink href="/book">Schedule</FooterLink>
          <li className="pt-4 text-xs font-semibold uppercase tracking-[0.14em] text-subtle">Follow</li>
          {Object.entries(business.social).map(([network, url]) => (
            <li key={network}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm capitalize text-muted transition hover:text-ink"
              >
                {network}
              </a>
            </li>
          ))}
        </FooterColumn>
      </div>

      <div className="border-t border-line">
        <div className="container-site flex flex-col gap-3 py-6 text-xs text-subtle md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {business.legalName}. Ohio Home Inspector License #OHI.2026000031 · Ohio Radon
            License #RT2127
          </p>
          <Link href="/hub" className="font-medium text-muted hover:text-ink">
            Owner login
          </Link>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-subtle">{title}</h3>
      <ul className="mt-4 space-y-2.5">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="text-sm text-muted transition hover:text-ink">
        {children}
      </Link>
    </li>
  );
}
