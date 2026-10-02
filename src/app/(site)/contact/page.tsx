import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { BookingForm } from "@/components/site/booking-form";
import { Credentials, PageHero } from "@/components/site/sections";
import { Accent } from "@/components/site/ui";
import { business } from "@/lib/site/business";

export const metadata: Metadata = {
  title: { absolute: "Contact 513 Home Inspections | Fairfield, OH | (513) 638-6893" },
  description:
    "Call, email or send a message to 513 Home Inspections in Fairfield, Ohio. Serving Greater Cincinnati and Dayton.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const rows = [
    { icon: Phone, label: "Call or text", value: business.phone, href: business.phoneHref },
    { icon: Mail, label: "Email", value: business.email, href: `mailto:${business.email}` },
    { icon: MapPin, label: "Based in", value: "Fairfield, OH 45018" },
  ];
  return (
    <>
      <PageHero
        eyebrow="Get in touch"
        title={
          <>
            Questions welcome. <Accent>Answers are free.</Accent>
          </>
        }
        lead="Reach out by phone, email or the form. Proudly serving Greater Cincinnati and Dayton, including Butler, Hamilton, Warren and surrounding counties."
      />
      <section className="container-site grid gap-6 pb-20 lg:grid-cols-[1fr_1.15fr] lg:gap-8">
        <div className="animate-rise space-y-5">
          <ul className="divide-y divide-line overflow-hidden rounded-4xl border border-line bg-white">
            {rows.map((row) => {
              const body = (
                <>
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-tint-blue text-navy">
                    <row.icon className="size-5" />
                  </span>
                  <span>
                    <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-subtle">
                      {row.label}
                    </span>
                    <span className="mt-0.5 block break-all text-lg font-semibold text-ink">{row.value}</span>
                  </span>
                </>
              );
              return (
                <li key={row.label}>
                  {row.href ? (
                    <a href={row.href} className="flex items-center gap-4 p-6 transition hover:bg-paper/60">
                      {body}
                    </a>
                  ) : (
                    <div className="flex items-center gap-4 p-6">{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="rounded-4xl bg-tint-sand p-7">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Clock className="size-4" />
              Office hours
            </h2>
            <ul className="mt-4 space-y-2 text-ink/80">
              {business.hours.map((slot) => (
                <li key={slot.days} className="flex justify-between gap-4">
                  <span className="font-semibold">{slot.days}</span>
                  {slot.time}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="animate-rise [animation-delay:120ms]">
          <BookingForm />
        </div>
      </section>
      <section className="container-site pb-20 md:pb-28">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">Licenses and certifications</h2>
        <Credentials className="mt-6" />
      </section>
    </>
  );
}
