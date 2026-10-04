import Link from "next/link";
import { ArrowUpRight, CalendarCheck, FileText, Footprints, HardHat, MessageSquareText, ScanSearch } from "lucide-react";
import { Hero } from "@/components/site/hero";
import { CountUp, Marquee, Reveal } from "@/components/site/motion";
import { Photo } from "@/components/site/photo";
import { Faq, JsonLd, ServiceCard, Stars } from "@/components/site/sections";
import { Accent, ButtonLink, Eyebrow, SectionHeading } from "@/components/site/ui";
import { business, media } from "@/lib/site/business";
import { cities, cityPath } from "@/lib/site/cities";
import { businessSchema, faqSchema } from "@/lib/site/schema";
import { services } from "@/lib/site/services";

const STATS = [
  { value: 25, suffix: "+", label: "Years in construction and remodeling" },
  { value: 400, suffix: "+", label: "Points checked on every home" },
  { value: 100, suffix: "+", label: "Southwest Ohio communities served" },
  { value: 10, suffix: "", label: "Inspection services under one roof" },
];

const STEPS = [
  {
    icon: CalendarCheck,
    title: "Book online or call",
    body: "Choose a time in the online scheduler, or call and talk to Cheryl. You will get a confirmation and your agreement by email.",
  },
  {
    icon: Footprints,
    title: "Walk the home with Andy",
    body: "Come for the last part of the inspection. Andy shows you what he found, in person, and stays until your questions are answered.",
  },
  {
    icon: FileText,
    title: "Get your report the same day",
    body: "A clear digital report with photos arrives that evening, organized so you and your agent know what matters most.",
  },
];

const REASONS = [
  {
    icon: HardHat,
    title: "A builder's eye",
    body: "Andy framed, remodeled and built homes for 25 years before inspecting them. He knows how a house goes together and where it tends to fail.",
  },
  {
    icon: ScanSearch,
    title: "Modern tools, used well",
    body: "Thermal imaging, moisture meters, continuous radon monitors and a sewer camera, backed by the judgment to read what they show.",
  },
  {
    icon: MessageSquareText,
    title: "Plain answers",
    body: "No alarmism and no sugarcoating. You hear what is serious, what is routine, and roughly what each item means for you.",
  },
];

const HOME_FAQ = [
  {
    q: "How soon can you inspect?",
    a: "Availability changes week to week. The online scheduler shows open times, and a phone call is the fastest route when your inspection window is tight.",
  },
  {
    q: "How long does a home inspection take?",
    a: "Usually 2.5 to 4 hours, depending on the size and age of the house and any add-on services such as radon or a sewer scope.",
  },
  {
    q: "When will I get the report?",
    a: "The same day as your inspection. It is a digital report with photos that you can share with your agent in one click.",
  },
  {
    q: "Do you inspect outside Fairfield?",
    a: "Yes. We cover Butler, Hamilton, Warren, Clermont, Montgomery and surrounding counties, from Cincinnati up to Dayton.",
  },
  {
    q: "Can I add radon, termite or sewer scope to my inspection?",
    a: "Yes. Add-ons are done during the same visit, so you make one appointment and receive everything together.",
  },
];

export default function HomePage() {
  const [residential, ...rest] = services;

  return (
    <>
      <JsonLd data={businessSchema} />
      <JsonLd data={faqSchema(HOME_FAQ)} />
      <Hero />

      {/* Proof strip */}
      <section className="container-site">
        <Reveal>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-4xl border border-line bg-line lg:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.label} className="bg-white p-6 sm:p-8">
                <dd className="text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
                  <CountUp value={stat.value} suffix={stat.suffix} />
                </dd>
                <dt className="mt-2 text-sm leading-snug text-muted">{stat.label}</dt>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      {/* Credentials */}
      <section className="container-site pt-6">
        <Reveal>
          <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
            {business.licenses.slice(0, 5).map((license) => (
              <li key={license.label} className="flex items-center gap-2">
                <span aria-hidden className="size-1.5 rounded-full bg-brand" />
                {license.label}
                <span className="font-normal normal-case tracking-normal text-subtle">{license.value}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      {/* Services */}
      <section id="services" className="container-site py-20 md:py-28">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <Reveal>
            <SectionHeading
              eyebrow="What we inspect"
              title={
                <>
                  One call covers <Accent>the whole house.</Accent>
                </>
              }
              lead="Full inspections for buyers and sellers, plus the specialty testing that usually means a second company and a second appointment."
            />
          </Reveal>
          <Reveal delay={0.1}>
            <ButtonLink href="/services" variant="outline">
              All services
              <ArrowUpRight className="size-4" />
            </ButtonLink>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Reveal className="sm:col-span-2 lg:row-span-2">
            <ServiceCard service={residential!} featured />
          </Reveal>
          {rest.map((service, index) => (
            <Reveal key={service.slug} delay={0.04 * (index % 3)}>
              <ServiceCard service={service} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* Process */}
      <section className="bg-white py-20 md:py-28">
        <div className="container-site">
          <Reveal>
            <SectionHeading
              align="center"
              eyebrow="How it works"
              title={
                <>
                  From booking to report in <Accent>three steps.</Accent>
                </>
              }
            />
          </Reveal>
          <ol className="mt-14 grid gap-5 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <Reveal key={step.title} delay={index * 0.1}>
                <li className="relative h-full rounded-4xl bg-paper p-7 sm:p-8">
                  <span className="absolute right-7 top-6 text-6xl font-bold leading-none tracking-tight text-ink/10">
                    {index + 1}
                  </span>
                  <span className="grid size-12 place-items-center rounded-2xl bg-ink text-white">
                    <step.icon className="size-5" />
                  </span>
                  <h3 className="mt-8 text-xl font-semibold tracking-tight text-ink">{step.title}</h3>
                  <p className="mt-3 leading-relaxed text-muted">{step.body}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Why us */}
      <section className="container-site py-20 md:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal className="relative">
            <div className="grid grid-cols-5 gap-4">
              <div className="col-span-3 aspect-[3/4] overflow-hidden rounded-4xl bg-navy">
                <Photo src={media.andyPanel} alt="Andy Waldner inspecting an electrical panel" className="size-full" />
              </div>
              <div className="col-span-2 mt-12 aspect-[3/4] overflow-hidden rounded-4xl bg-navy">
                <Photo src={media.reportTablet} alt="Digital inspection report on a tablet" className="size-full" />
              </div>
            </div>
            <div className="absolute -bottom-6 left-6 flex items-center gap-4 rounded-3xl border border-line bg-white p-4 pr-6 shadow-lift">
              <Photo src={media.internachi} alt="InterNACHI Certified" contain className="size-14" />
              <div>
                <p className="text-sm font-semibold text-ink">Certified Professional Inspector</p>
                <p className="text-xs text-muted">InterNACHI CPI and AHIT certified</p>
              </div>
            </div>
          </Reveal>

          <div>
            <Reveal>
              <SectionHeading
                eyebrow="Why 513"
                title={
                  <>
                    Modern inspections, <Accent>old-school integrity.</Accent>
                  </>
                }
                lead="513 Home Inspections is Andy and Cheryl Waldner. When you call, one of them answers. When the inspection starts, Andy is the one on the roof."
              />
            </Reveal>
            <ul className="mt-10 space-y-6">
              {REASONS.map((reason, index) => (
                <Reveal key={reason.title} delay={index * 0.08}>
                  <li className="flex gap-5">
                    <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-tint-peach text-brand">
                      <reason.icon className="size-5" />
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold tracking-tight text-ink">{reason.title}</h3>
                      <p className="mt-1.5 leading-relaxed text-muted">{reason.body}</p>
                    </div>
                  </li>
                </Reveal>
              ))}
            </ul>
            <Reveal delay={0.2} className="mt-10">
              <ButtonLink href="/about" variant="dark">
                Meet Andy and Cheryl
                <ArrowUpRight className="size-4" />
              </ButtonLink>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="container-site pb-20 md:pb-28">
        <Reveal>
          <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="flex flex-col justify-between rounded-4xl bg-tint-blue p-8 sm:p-10">
              <div>
                <Eyebrow className="text-navy [&>span]:bg-navy">Google reviews</Eyebrow>
                <p className="mt-8 text-7xl font-semibold tracking-tight text-ink sm:text-8xl">5.0</p>
                <Stars className="mt-3 [&_svg]:size-5" />
              </div>
              <p className="mt-10 leading-relaxed text-ink/70">
                Rated five stars by the buyers, sellers and investors we have worked with across Southwest Ohio.
              </p>
            </div>
            <div className="flex flex-col justify-between rounded-4xl border border-line bg-white p-8 sm:p-10">
              <figure>
                <span aria-hidden className="text-7xl font-bold leading-none text-brand">
                  “
                </span>
                <blockquote className="-mt-4 text-balance text-2xl font-medium leading-snug tracking-tight text-ink sm:text-3xl">
                  Andy is a very detailed inspector with a strong construction background.
                </blockquote>
                <figcaption className="mt-6 text-sm text-muted">Mike K. · Google review</figcaption>
              </figure>
              <div className="mt-10 border-t border-line pt-6">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-subtle">
                  What clients mention most
                </p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {["Thorough", "Explains everything", "Professional", "Takes his time", "Easy to understand"].map(
                    (theme) => (
                      <li key={theme} className="rounded-full bg-paper px-4 py-2 text-sm font-medium text-ink">
                        {theme}
                      </li>
                    ),
                  )}
                </ul>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Service area */}
      <section className="bg-white py-20 md:py-28">
        <div className="container-site">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <Reveal>
              <SectionHeading
                eyebrow="Where we work"
                title={
                  <>
                    Cincinnati to Dayton, <Accent>and everywhere between.</Accent>
                  </>
                }
                lead={`Based in Fairfield and serving ${business.counties.slice(0, 5).join(", ")} and surrounding counties.`}
              />
            </Reveal>
            <Reveal delay={0.1}>
              <ButtonLink href="/service-area" variant="outline">
                See all communities
                <ArrowUpRight className="size-4" />
              </ButtonLink>
            </Reveal>
          </div>
        </div>
        <div className="mt-12 space-y-3">
          <Marquee>
            {cities.slice(0, 52).map((city) => (
              <Link
                key={city.slug}
                href={cityPath(city)}
                className="shrink-0 rounded-full border border-line bg-paper px-5 py-2.5 text-sm font-medium text-ink transition hover:border-ink hover:bg-ink hover:text-white"
              >
                {city.name}
              </Link>
            ))}
          </Marquee>
          <Marquee className="[&>div]:[animation-direction:reverse]">
            {cities.slice(52).map((city) => (
              <Link
                key={city.slug}
                href={cityPath(city)}
                className="shrink-0 rounded-full border border-line bg-paper px-5 py-2.5 text-sm font-medium text-ink transition hover:border-ink hover:bg-ink hover:text-white"
              >
                {city.name}
              </Link>
            ))}
          </Marquee>
        </div>
      </section>

      {/* FAQ */}
      <section className="container-site py-20 md:py-28">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <SectionHeading
              eyebrow="Good questions"
              title={
                <>
                  What buyers ask <Accent>before they book.</Accent>
                </>
              }
              lead={
                <>
                  Something else on your mind? Call{" "}
                  <a href={business.phoneHref} className="font-semibold text-ink underline decoration-brand underline-offset-4">
                    {business.phone}
                  </a>{" "}
                  and ask Andy or Cheryl directly.
                </>
              }
            />
          </Reveal>
          <Reveal delay={0.1}>
            <Faq items={HOME_FAQ} />
          </Reveal>
        </div>
      </section>
    </>
  );
}
