import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check, ChevronRight, Phone } from "lucide-react";
import { Reveal } from "@/components/site/motion";
import { BookingAside, Faq, JsonLd, PageHero } from "@/components/site/sections";
import { ButtonLink, SectionHeading, serviceIcons } from "@/components/site/ui";
import { business } from "@/lib/site/business";
import { faqSchema, serviceSchema } from "@/lib/site/schema";
import { getService, services } from "@/lib/site/services";

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const service = getService((await params).slug);
  if (!service) return {};
  return {
    title: { absolute: service.seoTitle },
    description: service.metaDescription,
    alternates: { canonical: `/services/${service.slug}` },
  };
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const service = getService((await params).slug);
  if (!service) notFound();

  const Icon = serviceIcons[service.icon];
  const others = services.filter((s) => s.slug !== service.slug).slice(0, 4);

  return (
    <>
      <JsonLd data={serviceSchema(service)} />
      <JsonLd data={faqSchema(service.faqs)} />

      <PageHero eyebrow={service.name} title={service.headline} lead={service.intro}>
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={`/book?service=${service.slug}`} size="lg">
            Book this inspection
            <ArrowUpRight className="size-4" />
          </ButtonLink>
          <ButtonLink href={business.phoneHref} size="lg" variant="outline">
            <Phone className="size-4 text-brand" />
            {business.phone}
          </ButtonLink>
        </div>
        <nav aria-label="Breadcrumb" className="mt-10 flex items-center gap-1.5 text-sm text-subtle">
          <Link href="/" className="hover:text-ink">
            Home
          </Link>
          <ChevronRight className="size-3.5" />
          <Link href="/services" className="hover:text-ink">
            Services
          </Link>
          <ChevronRight className="size-3.5" />
          <span className="text-ink">{service.name}</span>
        </nav>
      </PageHero>

      <section className="container-site grid gap-10 pb-20 md:pb-28 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
        <div className="space-y-6">
          <Reveal>
            <div className="rounded-4xl border border-line bg-white p-7 sm:p-10">
              <span className="grid size-12 place-items-center rounded-2xl bg-tint-blue text-navy">
                <Icon className="size-5.5" />
              </span>
              <h2 className="mt-6 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">What it is</h2>
              <p className="mt-4 text-lg leading-relaxed text-muted">{service.what}</p>
              <p className="mt-6 inline-flex rounded-full bg-paper px-4 py-2 text-sm font-medium text-ink">
                Best for: {service.audience}
              </p>
            </div>
          </Reveal>

          <Reveal>
            <div className="rounded-4xl border border-line bg-white p-7 sm:p-10">
              <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">What we look at</h2>
              <ul className="mt-7 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                {service.covers.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-ink/85">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-ink text-white">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal>
            <h2 className="mb-5 mt-10 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Questions we hear often
            </h2>
            <Faq items={service.faqs} />
          </Reveal>
        </div>

        <div className="space-y-5 lg:sticky lg:top-28 lg:self-start">
          <Reveal>
            <BookingAside />
          </Reveal>
          <Reveal delay={0.08}>
            <div className="rounded-4xl bg-tint-peach p-7">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-ink/60">Why it pays off</h2>
              <ul className="mt-5 space-y-3.5">
                {service.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-3 text-[15px] font-medium text-ink">
                    <Check className="mt-0.5 size-4.5 shrink-0 text-brand" strokeWidth={2.5} />
                    {benefit}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="container-site">
          <SectionHeading title="Often booked together" />
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((other) => {
              const OtherIcon = serviceIcons[other.icon];
              return (
                <Link
                  key={other.slug}
                  href={`/services/${other.slug}`}
                  className="group flex items-center gap-4 rounded-3xl border border-line bg-paper/50 p-5 transition hover:border-ink/20 hover:bg-white hover:shadow-soft"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-navy shadow-soft">
                    <OtherIcon className="size-4.5" />
                  </span>
                  <span className="font-semibold text-ink">{other.shortName}</span>
                  <ArrowUpRight className="ml-auto size-4 text-subtle transition group-hover:text-ink" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
