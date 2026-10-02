import type { Metadata } from "next";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { Reveal } from "@/components/site/motion";
import { PageHero } from "@/components/site/sections";
import { Accent } from "@/components/site/ui";
import { business } from "@/lib/site/business";
import { cities, cityPath } from "@/lib/site/cities";

export const metadata: Metadata = {
  title: { absolute: "Service Area | 513 Home Inspections — Fairfield, Cincinnati & Dayton, OH" },
  description:
    "513 Home Inspections serves 100+ communities across Butler, Hamilton, Warren, Clermont, Montgomery and surrounding Ohio counties.",
  alternates: { canonical: "/service-area" },
};

export default function ServiceAreaPage() {
  return (
    <>
      <PageHero
        eyebrow="Southwest Ohio's trusted home inspector"
        title={
          <>
            Our service area: <Accent>Cincinnati to Dayton.</Accent>
          </>
        }
        lead="Home buyers, sellers and investors in more than 100 communities across seven counties. If your town is not listed, call us. We probably still cover it."
      >
        <ul className="flex flex-wrap gap-2">
          {business.counties.map((county) => (
            <li
              key={county}
              className="flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-ink"
            >
              <MapPin className="size-3.5 text-brand" />
              {county} County
            </li>
          ))}
        </ul>
      </PageHero>

      <section className="container-site pb-20 md:pb-28">
        <Reveal>
          <div className="rounded-4xl border border-line bg-white p-6 sm:p-10">
            <h2 className="text-2xl font-semibold tracking-tight text-ink">Cities and communities we serve</h2>
            <p className="mt-2 text-muted">
              Choose your community for local details, or call{" "}
              <a href={business.phoneHref} className="font-semibold text-ink underline decoration-brand underline-offset-4">
                {business.phone}
              </a>{" "}
              to schedule directly.
            </p>
            <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-3 lg:grid-cols-4">
              {cities.map((city) => (
                <li key={city.slug}>
                  <Link
                    href={cityPath(city)}
                    className="-mx-3 block rounded-xl px-3 py-2 text-[15px] text-ink/80 transition hover:bg-paper hover:text-ink"
                  >
                    {city.name}, OH
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>
    </>
  );
}
