import { ArrowUpRight, Check, FileCheck2, Phone, ShieldCheck, Star } from "lucide-react";
import type { CSSProperties } from "react";
import { business, media } from "@/lib/site/business";
import { Photo } from "./photo";
import { ButtonLink } from "./ui";

const SYSTEMS = ["Roof & attic", "Electrical", "Plumbing", "Heating & cooling", "Foundation"];

const delay = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` });

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-28 sm:pt-36">
      <div
        aria-hidden
        className="blueprint-light pointer-events-none absolute inset-x-0 top-0 h-[44rem] [mask-image:linear-gradient(to_bottom,black_30%,transparent)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[44rem] bg-[radial-gradient(60%_60%_at_85%_10%,rgb(200_55_45/0.10),transparent_70%),radial-gradient(50%_50%_at_10%_0%,rgb(42_90_170/0.12),transparent_70%)]"
      />

      <div className="container-site relative grid items-center gap-14 pb-16 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10 lg:pb-24">
        <div>
          <div className="inline-flex animate-rise items-center gap-2 rounded-full border border-line bg-white/80 py-1.5 pl-2 pr-4 text-xs font-semibold text-ink shadow-soft backdrop-blur">
            <span className="grid size-6 place-items-center rounded-full bg-navy text-white">
              <ShieldCheck className="size-3.5" />
            </span>
            InterNACHI Certified Professional Inspector
            <span aria-hidden className="h-3 w-px bg-line max-sm:hidden" />
            <span className="text-muted max-sm:hidden">Fairfield, OH</span>
          </div>

          <h1
            style={delay(80)}
            className="mt-6 animate-rise text-balance text-[2.75rem] font-semibold leading-[1.02] tracking-[-0.035em] text-ink sm:text-6xl lg:text-[4.5rem]"
          >
            Know the home <em className="font-serif font-normal italic tracking-[-0.01em] text-brand">before</em> you
            own it.
          </h1>

          <p style={delay(160)} className="mt-6 max-w-xl animate-rise text-pretty text-lg leading-relaxed text-muted sm:text-xl">
            Thorough, honest home inspections from Cincinnati to Dayton, led by a builder with 25+ years in the trades.
            Your report lands the same day.
          </p>

          <div style={delay(240)} className="mt-9 flex animate-rise flex-col gap-3 sm:flex-row">
            <ButtonLink href="/book" size="lg">
              Book an inspection
              <ArrowUpRight className="size-4" />
            </ButtonLink>
            <ButtonLink href={business.phoneHref} size="lg" variant="outline">
              <Phone className="size-4 text-brand" />
              {business.phone}
            </ButtonLink>
          </div>

          <ul
            style={delay(320)}
            className="mt-10 flex animate-rise flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium text-ink/80"
          >
            <li className="flex items-center gap-2">
              <span className="flex text-[#f5a524]" aria-hidden>
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} className="size-4 fill-current" />
                ))}
              </span>
              5.0 on Google
            </li>
            <li className="flex items-center gap-2">
              <Check className="size-4 text-brand" />
              Same-day digital report
            </li>
            <li className="flex items-center gap-2">
              <Check className="size-4 text-brand" />
              Licensed &amp; insured in Ohio
            </li>
          </ul>
        </div>

        <div style={delay(150)} className="relative mx-auto w-full max-w-md animate-rise lg:max-w-none">
          <div className="relative aspect-[4/5] overflow-hidden rounded-5xl bg-navy shadow-lift">
            <Photo
              src={media.hero}
              alt="Andy Waldner inspecting a home's mechanical systems"
              eager
              className="absolute inset-0 size-full"
            />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/5 to-transparent" />
            <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4 text-white">
              <div>
                <p className="text-lg font-semibold leading-tight">Andy Waldner</p>
                <p className="text-sm text-white/75">Owner &amp; lead inspector</p>
              </div>
              <span className="rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-xs font-semibold backdrop-blur">
                On every inspection
              </span>
            </div>
          </div>

          {/* Floating report card */}
          <div style={delay(700)} className="absolute -left-3 top-8 w-56 animate-rise sm:-left-10 sm:top-12 sm:w-60">
            <div className="animate-float rounded-3xl border border-line bg-white p-4 shadow-lift">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-2xl bg-tint-blue text-navy">
                  <FileCheck2 className="size-4.5" />
                </span>
                <div>
                  <p className="text-sm font-semibold leading-tight text-ink">Inspection report</p>
                  <p className="text-xs text-muted">Delivered same day</p>
                </div>
              </div>
              <ul className="mt-3.5 space-y-2">
                {SYSTEMS.map((system, index) => (
                  <li
                    key={system}
                    style={delay(1100 + index * 180)}
                    className="flex animate-rise items-center justify-between text-xs font-medium text-ink/80"
                  >
                    {system}
                    <span className="grid size-4 place-items-center rounded-full bg-ink text-white">
                      <Check className="size-2.5" strokeWidth={3.5} />
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-3.5 h-1.5 overflow-hidden rounded-full bg-tint-sand">
                <div style={delay(1100)} className="h-full w-full animate-fill rounded-full bg-brand" />
              </div>
              <p className="mt-2 text-[11px] font-medium text-muted">400+ points checked per home</p>
            </div>
          </div>

          {/* Floating rating chip */}
          <div style={delay(900)} className="absolute -right-2 top-[46%] animate-rise sm:-right-6">
            <div className="flex animate-float items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-white shadow-lift [animation-delay:-3s]">
              <p className="text-2xl font-semibold leading-none">5.0</p>
              <div>
                <span className="flex text-[#f5a524]" aria-hidden>
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} className="size-3 fill-current" />
                  ))}
                </span>
                <p className="mt-1 text-[11px] font-medium text-white/70">Google rating</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
