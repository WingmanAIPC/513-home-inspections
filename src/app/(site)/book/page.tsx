import type { Metadata } from "next";
import { ArrowUpRight, CalendarCheck, Clock, Phone } from "lucide-react";
import { BookingForm } from "@/components/site/booking-form";
import { PageHero } from "@/components/site/sections";
import { Accent, ButtonLink } from "@/components/site/ui";
import { business } from "@/lib/site/business";
import { getService } from "@/lib/site/services";

export const metadata: Metadata = {
  title: "Book a Home Inspection",
  description:
    "Schedule a home inspection online in minutes, or request a call back. Serving Fairfield, Cincinnati, Dayton and Southwest Ohio.",
  alternates: { canonical: "/book" },
};

export default async function BookPage({ searchParams }: PageProps<"/book">) {
  const { service } = await searchParams;
  const preselected = typeof service === "string" && getService(service) ? service : undefined;

  return (
    <>
      <PageHero
        eyebrow="Schedule with us"
        title={
          <>
            Two ways to book. <Accent>Both take minutes.</Accent>
          </>
        }
      />
      <section className="container-site grid gap-6 pb-20 md:pb-28 lg:grid-cols-[1fr_1.15fr] lg:gap-8">
        <div className="animate-rise space-y-5">
          <div className="relative overflow-hidden rounded-4xl bg-navy p-7 text-white sm:p-9">
            <div
              aria-hidden
              className="absolute -right-20 -top-24 size-72 rounded-full bg-[radial-gradient(closest-side,rgb(200_55_45/0.5),transparent)]"
            />
            <span className="relative grid size-12 place-items-center rounded-2xl bg-white/10">
              <CalendarCheck className="size-5" />
            </span>
            <h2 className="relative mt-6 text-2xl font-semibold tracking-tight sm:text-3xl">Book online now</h2>
            <p className="relative mt-3 leading-relaxed text-white/70">
              See open times, choose your services and confirm on the spot. Your agreement and confirmation arrive by
              email.
            </p>
            <ButtonLink href={business.bookingUrl} size="lg" className="relative mt-7 w-full sm:w-auto">
              Open the scheduler
              <ArrowUpRight className="size-4" />
            </ButtonLink>
          </div>

          <div className="rounded-4xl border border-line bg-white p-7 sm:p-9">
            <span className="grid size-12 place-items-center rounded-2xl bg-tint-peach text-brand">
              <Phone className="size-5" />
            </span>
            <h2 className="mt-6 text-2xl font-semibold tracking-tight text-ink">Rather talk it through?</h2>
            <p className="mt-3 leading-relaxed text-muted">
              Call and you will reach Andy or Cheryl. Good for tight deadlines and unusual properties.
            </p>
            <a
              href={business.phoneHref}
              className="mt-5 block text-3xl font-semibold tracking-tight text-ink hover:text-brand"
            >
              {business.phone}
            </a>
            <ul className="mt-6 space-y-2 border-t border-line pt-5 text-sm text-muted">
              {business.hours.map((slot) => (
                <li key={slot.days} className="flex items-center gap-3">
                  <Clock className="size-4 text-subtle" />
                  <span className="w-24 font-semibold text-ink">{slot.days}</span>
                  {slot.time}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="animate-rise [animation-delay:120ms]">
          <BookingForm defaultService={preselected} />
        </div>
      </section>
    </>
  );
}
