import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Check, Phone } from "lucide-react";
import { Reveal } from "@/components/site/motion";
import { BookingAside, PageHero, ServiceCard } from "@/components/site/sections";
import { Accent, ButtonLink, SectionHeading } from "@/components/site/ui";
import { formatDate, getPost, getPosts, type Post } from "@/lib/site/blog";
import { business } from "@/lib/site/business";
import { cities, cityFromPathSlug, cityPath, type City } from "@/lib/site/cities";
import { services } from "@/lib/site/services";

// Root-level slugs serve two kinds of page, both at the addresses the current
// site already uses: city pages (/home-inspector-{city}-oh) and blog posts.

export const dynamicParams = false;

export function generateStaticParams() {
  return [
    ...cities.map((city) => ({ slug: cityPath(city).slice(1) })),
    ...getPosts().map((post) => ({ slug: post.slug })),
  ];
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const city = cityFromPathSlug(slug);
  if (city) {
    return {
      title: { absolute: `Home Inspector in ${city.name}, OH | 513 Home Inspections` },
      description: `Certified home inspections in ${city.name}, Ohio. InterNACHI Certified Professional Inspector, same-day digital reports. Call ${business.phone}.`,
      alternates: { canonical: `/${slug}` },
    };
  }
  const post = getPost(slug);
  if (post) {
    return {
      title: { absolute: `${post.title.split(":")[0]} | 513 Home Inspections` },
      description: post.description,
      alternates: { canonical: `/${slug}` },
      openGraph: { type: "article", publishedTime: post.date, authors: [post.author] },
    };
  }
  return {};
}

export default async function RootSlugPage({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const city = cityFromPathSlug(slug);
  if (city) return <CityPage city={city} />;
  const post = getPost(slug);
  if (post) return <PostPage post={post} />;
  notFound();
}

function CityPage({ city }: { city: City }) {
  const where = city.county ? `${city.name} and the rest of ${city.county} County` : `${city.name} and nearby communities`;
  const points = [
    "Same-day digital report with photos",
    "On-site walkthrough with the inspector",
    "Radon, termite, sewer scope and mold testing in one visit",
    "Licensed and insured in Ohio",
  ];
  return (
    <>
      <PageHero
        eyebrow={city.county ? `${city.county} County, Ohio` : "Southwest Ohio"}
        title={
          <>
            Home inspector in <Accent>{city.name}, OH</Accent>
          </>
        }
        lead={`513 Home Inspections serves ${where}. Andy Waldner, an InterNACHI Certified Professional Inspector with 25+ years in construction, inspects every home personally.`}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/book" size="lg">
            Book in {city.name}
            <ArrowUpRight className="size-4" />
          </ButtonLink>
          <ButtonLink href={business.phoneHref} size="lg" variant="outline">
            <Phone className="size-4 text-brand" />
            {business.phone}
          </ButtonLink>
        </div>
      </PageHero>

      <section className="container-site grid gap-10 pb-20 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
        <Reveal>
          <div className="rounded-4xl border border-line bg-white p-7 sm:p-10">
            <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              What {city.name} buyers and sellers get
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-muted">
              Whether you are buying your first home, selling one you have lived in for decades or adding a rental to
              your portfolio, the goal is the same: a clear picture of the property before money changes hands. We are
              based in Fairfield and {city.name} is part of our regular service area.
            </p>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {points.map((point) => (
                <li key={point} className="flex items-start gap-3 font-medium text-ink/85">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-ink text-white">
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <BookingAside />
        </Reveal>
      </section>

      <section className="container-site pb-20 md:pb-28">
        <SectionHeading title={`Inspection services in ${city.name}`} />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.slice(0, 6).map((service) => (
            <ServiceCard key={service.slug} service={service} />
          ))}
        </div>
        <Link
          href="/service-area"
          className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-ink underline decoration-brand underline-offset-4"
        >
          <ArrowLeft className="size-4" />
          All communities we serve
        </Link>
      </section>
    </>
  );
}

function PostPage({ post }: { post: Post }) {
  return (
    <article className="pt-32 sm:pt-40">
      <div className="container-site max-w-3xl pb-20 md:pb-28">
        <Link href="/blog" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-ink">
          <ArrowLeft className="size-4" />
          All articles
        </Link>
        <p className="mt-8 text-xs font-semibold uppercase tracking-[0.18em] text-brand">{post.category}</p>
        <h1 className="mt-4 text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-ink sm:text-5xl">
          {post.title}
        </h1>
        <p className="mt-5 text-sm text-muted">
          By {post.author} · {formatDate(post.date)} · {post.minutes} min read
        </p>

        <div className="mt-10 space-y-6 text-lg leading-relaxed text-ink/80">
          {post.blocks.map((block, index) => {
            if (block.type === "h2")
              return (
                <h2 key={index} className="pt-6 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                  {block.text}
                </h2>
              );
            if (block.type === "h3")
              return (
                <h3 key={index} className="pt-2 text-xl font-semibold tracking-tight text-ink">
                  {block.text}
                </h3>
              );
            if (block.type === "ul")
              return (
                <ul key={index} className="space-y-3">
                  {block.items.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span className="mt-3 size-1.5 shrink-0 rounded-full bg-brand" />
                      {item}
                    </li>
                  ))}
                </ul>
              );
            return <p key={index}>{block.text}</p>;
          })}
        </div>

        <div className="mt-14">
          <BookingAside />
        </div>
      </div>
    </article>
  );
}
