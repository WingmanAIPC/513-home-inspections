import type { Metadata } from "next";
import { ArrowUpRight, HeartHandshake, Phone, Wrench } from "lucide-react";
import { CountUp, Reveal } from "@/components/site/motion";
import { Photo } from "@/components/site/photo";
import { Credentials, PageHero } from "@/components/site/sections";
import { Accent, ButtonLink, SectionHeading } from "@/components/site/ui";
import { business, media } from "@/lib/site/business";

export const metadata: Metadata = {
  title: { absolute: "About Andy Waldner | 513 Home Inspections – Fairfield, OH" },
  description:
    "Meet Andy and Cheryl Waldner, the husband-and-wife team behind 513 Home Inspections. 25+ years of construction experience, InterNACHI certified, based in Fairfield, Ohio.",
  alternates: { canonical: "/about" },
};

const STORY = [
  {
    title: "Construction roots",
    body: "Before he inspected homes, Andy spent more than 25 years building and remodeling them across Greater Cincinnati. That time on job sites is why he can tell a cosmetic crack from a structural one, and why he looks in the places where shortcuts usually hide.",
  },
  {
    title: "How he inspects",
    body: "Andy explains the cause of a defect, how serious it is and what fixing it realistically involves. Thermal imaging and moisture meters help, but the judgment comes from having done the work. He stays on site until you have no questions left.",
  },
  {
    title: "Why the company exists",
    body: "A home purchase deserves honest information, delivered without pressure or an agenda. You get a thorough report and a real conversation about what it means, so you can go to closing with confidence.",
  },
];

const FACTS = [
  { value: 25, suffix: "+", label: "years of hands-on construction experience" },
  { value: 400, suffix: "+", label: "inspection points per home" },
  { value: 10, suffix: "", label: "inspection services offered" },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About 513 Home Inspections"
        title={
          <>
            Built on experience, <Accent>driven by integrity.</Accent>
          </>
        }
        lead="A family-owned home inspection company serving Cincinnati to Dayton with honesty, thoroughness and a builder's understanding of how homes work."
      />

      <section className="container-site grid items-start gap-10 pb-20 md:pb-28 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <Reveal className="lg:sticky lg:top-28">
          <div className="relative aspect-[4/5] overflow-hidden rounded-5xl bg-navy shadow-lift">
            <Photo src={media.andyPortrait} alt="Andy Waldner, owner and lead inspector" eager className="size-full" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/75 via-transparent to-transparent" />
            <div className="absolute inset-x-6 bottom-6 text-white">
              <p className="text-2xl font-semibold tracking-tight">Andy Waldner</p>
              <p className="text-sm text-white/75">Owner &amp; Lead Inspector · InterNACHI CPI</p>
            </div>
          </div>
        </Reveal>

        <div>
          <Reveal>
            <p className="text-balance text-2xl font-semibold leading-snug tracking-tight text-ink sm:text-3xl">
              Every inspection gets the same care Andy would give a home his own family was about to buy.
            </p>
          </Reveal>
          <ol className="mt-12 space-y-4">
            {STORY.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.08}>
                <li className="rounded-4xl border border-line bg-white p-7 sm:p-8">
                  <span className="text-sm font-semibold text-brand">0{index + 1}</span>
                  <h2 className="mt-2 text-xl font-semibold tracking-tight text-ink sm:text-2xl">{item.title}</h2>
                  <p className="mt-3 leading-relaxed text-muted">{item.body}</p>
                </li>
              </Reveal>
            ))}
          </ol>
          <Reveal className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/book" size="lg">
              Schedule your inspection
              <ArrowUpRight className="size-4" />
            </ButtonLink>
            <ButtonLink href={business.phoneHref} size="lg" variant="outline">
              <Phone className="size-4 text-brand" />
              {business.phone}
            </ButtonLink>
          </Reveal>
        </div>
      </section>

      <section className="bg-navy py-16 text-white md:py-20">
        <dl className="container-site grid gap-10 sm:grid-cols-3">
          {FACTS.map((fact) => (
            <Reveal key={fact.label}>
              <dd className="text-5xl font-semibold tracking-tight sm:text-6xl">
                <CountUp value={fact.value} suffix={fact.suffix} />
              </dd>
              <dt className="mt-3 max-w-[16rem] text-white/65">{fact.label}</dt>
            </Reveal>
          ))}
        </dl>
      </section>

      <section className="container-site py-20 md:py-28">
        <Reveal>
          <SectionHeading
            eyebrow="Family owned and operated"
            title={
              <>
                Real people, <Accent>real answers.</Accent>
              </>
            }
            lead="Call our number and you reach Andy or Cheryl. There is no call center and no franchise script, just two people who know your name and your property."
          />
        </Reveal>
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {business.team.map((person, index) => {
            const Icon = index === 0 ? Wrench : HeartHandshake;
            return (
              <Reveal key={person.name} delay={index * 0.1}>
                <div className="h-full rounded-4xl border border-line bg-white p-8 sm:p-10">
                  <span className={`grid size-14 place-items-center rounded-2xl ${index === 0 ? "bg-tint-blue text-navy" : "bg-tint-pink text-brand"}`}>
                    <Icon className="size-6" />
                  </span>
                  <h3 className="mt-7 text-2xl font-semibold tracking-tight text-ink">{person.name}</h3>
                  <p className="mt-1 text-sm font-semibold uppercase tracking-[0.12em] text-subtle">{person.role}</p>
                  <p className="mt-4 text-lg leading-relaxed text-muted">{person.blurb}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="container-site pb-20 md:pb-28">
        <Reveal>
          <SectionHeading eyebrow="Credentials and licenses" title="Licensed, certified and insured." />
          <Credentials className="mt-10" />
        </Reveal>
      </section>
    </>
  );
}
