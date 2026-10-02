import type { Metadata } from "next";
import { Reveal } from "@/components/site/motion";
import { PageHero, ServiceCard } from "@/components/site/sections";
import { Accent } from "@/components/site/ui";
import { services } from "@/lib/site/services";

export const metadata: Metadata = {
  title: { absolute: "Home Inspection Services | Fairfield, Cincinnati & Dayton OH | 513 Home Inspections" },
  description:
    "Residential, pre-drywall, radon, sewer scope, termite, mold, pool and investor inspections across Greater Cincinnati and Dayton. Same-day digital reports.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="What we offer"
        title={
          <>
            Every inspection a home needs, <Accent>from one inspector.</Accent>
          </>
        }
        lead="Full inspections for buyers, sellers and investors across Greater Cincinnati and Dayton, with specialty testing done in the same visit."
      />
      <section className="container-site pb-20 md:pb-28">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <Reveal key={service.slug} delay={0.04 * (index % 3)} className={index === 0 ? "sm:col-span-2 lg:col-span-1" : undefined}>
              <ServiceCard service={service} />
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
