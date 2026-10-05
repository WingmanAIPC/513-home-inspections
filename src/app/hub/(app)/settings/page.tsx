"use client";

import { Play, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Logo, Mark } from "@/components/brand";
import { useHubState } from "@/components/hub/shell";
import { useTour } from "@/components/hub/tour";
import { Button, Card, PageHeader } from "@/components/hub/ui";
import { hub, useHubSession } from "@/lib/hub/store";
import { tours } from "@/lib/hub/tours";
import { business } from "@/lib/site/business";
import { services } from "@/lib/site/services";

export default function SettingsPage() {
  const state = useHubState();

  return (
    <>
      <PageHeader title="Hub" accent="settings" lead="Your price list, brand kit and business details." />

      <BrandKit />

      <div className="mt-3 grid items-start gap-3 lg:grid-cols-2">
        <Card data-tour="settings-prices" className="p-6 sm:p-7">
          <h2 className="text-lg font-semibold tracking-tight">Price list</h2>
          <p className="mt-1 text-sm text-muted">
            These are placeholder amounts so orders can total up. Replace them with your real fees; changes save as you
            type.
          </p>
          <ul className="mt-5 divide-y divide-line">
            {services.map((service) => (
              <li key={service.slug} className="flex items-center justify-between gap-4 py-3">
                <label htmlFor={`fee-${service.slug}`} className="text-sm font-medium text-ink">
                  {service.name}
                </label>
                <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                  $
                  <input
                    id={`fee-${service.slug}`}
                    inputMode="numeric"
                    value={state.fees[service.slug] ?? 0}
                    onChange={(event) => hub.setFee(service.slug, Number(event.target.value.replace(/[^\d]/g, "")) || 0)}
                    className="h-10 w-24 rounded-xl border border-line px-3 text-right tabular-nums focus:border-navy-600 focus:outline-none focus:ring-4 focus:ring-navy-600/10"
                  />
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <div className="space-y-3">
          <Card className="p-6 sm:p-7">
            <h2 className="text-lg font-semibold tracking-tight">Business details</h2>
            <p className="mt-1 text-sm text-muted">Shown on the website. Ask your developer to change these.</p>
            <dl className="mt-4 divide-y divide-line text-sm">
              {[
                ["Business", business.legalName],
                ["Phone", business.phone],
                ["Email", business.email],
                ["Mailing address", business.mailing],
                ...business.licenses.map((license) => [license.label, license.value]),
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-6 py-2.5">
                  <dt className="text-muted">{label}</dt>
                  <dd className="text-right font-medium text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>

          {hub.remote ? <DatabaseCard /> : <DemoDataCard />}
          <ToursCard />
        </div>
      </div>
    </>
  );
}

/** Replays the guided tours that each tab shows the first time it is opened. */
function ToursCard() {
  const { toursSeen } = useHubState();
  const { startAll } = useTour();
  const [reset, setReset] = useState(false);
  const seen = tours.filter((tour) => toursSeen.includes(tour.id)).length;

  return (
    <Card data-tour="settings-tours" className="p-6 sm:p-7">
      <h2 className="text-lg font-semibold tracking-tight">Guided tours</h2>
      <p className="mt-1 text-sm leading-relaxed text-muted">
        Each tab shows a short tour the first time you open it. You have seen {seen} of {tours.length}. The question mark
        at the top of a tab replays that one.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button onClick={startAll}>
          <Play className="size-4" />
          Take the full tour
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            hub.resetTours();
            // This tab is already open, so its own tour would otherwise start straight away.
            hub.markToursSeen(["settings"]);
            setReset(true);
          }}
        >
          <RotateCcw className="size-4" />
          Show them all again
        </Button>
      </div>
      {reset && (
        <p role="status" className="mt-3 text-sm font-medium text-[#11794d]">
          Done. Each tab will show its tour the next time you open it.
        </p>
      )}
    </Card>
  );
}

/** Demo mode: everything is example data in this browser. */
function DemoDataCard() {
  const state = useHubState();
  const [confirming, setConfirming] = useState(false);
  return (
    <Card data-tour="settings-data" className="p-6 sm:p-7">
      <h2 className="text-lg font-semibold tracking-tight">Sample data</h2>
      <p className="mt-1 text-sm leading-relaxed text-muted">
        The hub currently holds {state.inspections.length} example inspections, {state.contacts.length} contacts and{" "}
        {state.leads.length} leads, stored only in this browser. Resetting puts everything back to the starting examples
        and erases anything you added.
      </p>
      {confirming ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            variant="brand"
            onClick={() => {
              hub.reset();
              setConfirming(false);
            }}
          >
            Yes, reset everything
          </Button>
          <Button variant="outline" onClick={() => setConfirming(false)}>
            Cancel
          </Button>
        </div>
      ) : (
        <Button variant="outline" className="mt-4" onClick={() => setConfirming(true)}>
          <RotateCcw className="size-4" />
          Reset sample data
        </Button>
      )}
    </Card>
  );
}

/** Database mode: the records are real and shared, so erasing takes a typed confirmation. */
function DatabaseCard() {
  const state = useHubState();
  const session = useHubSession();
  const [typed, setTyped] = useState("");
  const [erasing, setErasing] = useState(false);
  const total = state.inspections.length + state.contacts.length + state.leads.length;

  return (
    <Card data-tour="settings-data" className="p-6 sm:p-7">
      <h2 className="text-lg font-semibold tracking-tight">Your data</h2>
      <p className="mt-1 text-sm leading-relaxed text-muted">
        {state.inspections.length} inspections, {state.contacts.length} contacts and {state.leads.length} leads are stored
        in your database and shared between everyone on the member list.
        {session.status === "ready" && ` You are signed in as ${session.user.email}.`}
      </p>

      <div className="mt-5 rounded-2xl bg-paper p-4">
        <p className="text-sm font-semibold text-ink">Explore with example records</p>
        <p className="mt-1 text-sm text-muted">Adds made-up leads, contacts and inspections alongside anything already here. Nothing is removed.</p>
        <Button variant="outline" className="mt-3" onClick={() => hub.addSampleData()}>
          Add sample data
        </Button>
      </div>

      <div className="mt-3 rounded-2xl border border-brand/25 p-4">
        <p className="text-sm font-semibold text-ink">Erase all records</p>
        <p className="mt-1 text-sm text-muted">
          Permanently deletes all {total} leads, contacts and inspections for everyone. Prices and lesson progress stay. Use
          this to clear the examples before entering real clients.
        </p>
        {erasing ? (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <input
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              placeholder="Type ERASE to confirm"
              aria-label="Type ERASE to confirm"
              className="h-10 w-48 rounded-xl border border-line px-3 text-sm focus:border-brand focus:outline-none"
            />
            <Button
              variant="brand"
              disabled={typed !== "ERASE"}
              onClick={() => {
                hub.eraseAll();
                setErasing(false);
                setTyped("");
              }}
            >
              Erase everything
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setErasing(false);
                setTyped("");
              }}
            >
              Cancel
            </Button>
          </div>
        ) : (
          <Button variant="outline" className="mt-3" disabled={total === 0} onClick={() => setErasing(true)}>
            <RotateCcw className="size-4" />
            Erase all records
          </Button>
        )}
      </div>
    </Card>
  );
}

const PALETTE = [
  { name: "Navy", hex: "#14284B", className: "bg-navy", use: "Panels, sidebar, buttons" },
  { name: "Ink", hex: "#0E1A2B", className: "bg-ink", use: "Text" },
  { name: "Signal red", hex: "#C8372D", className: "bg-brand", use: "The one action that matters" },
  { name: "Paper", hex: "#F5F4F0", className: "bg-paper border border-line", use: "Backgrounds" },
  { name: "Sky", hex: "#E3E9F8", className: "bg-tint-blue", use: "Confirmed, calm" },
  { name: "Clay", hex: "#F9EADB", className: "bg-tint-peach", use: "Waiting on something" },
  { name: "Blush", hex: "#F7E1E8", className: "bg-tint-pink", use: "Needs attention" },
  { name: "Mint", hex: "#E0F1E8", className: "bg-tint-mint", use: "Done" },
];

/** The brand in one place, so anything made later (signs, shirts, flyers) matches the site and the hub. */
function BrandKit() {
  const [copied, setCopied] = useState("");
  const copy = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied(hex);
      setTimeout(() => setCopied(""), 1400);
    } catch {
      // Clipboard blocked; the hex is still printed on the swatch.
    }
  };

  return (
    <Card data-tour="settings-brand" className="overflow-hidden">
      <div className="grid lg:grid-cols-[1.1fr_1fr]">
        <div className="p-6 sm:p-7">
          <h2 className="text-lg font-semibold tracking-tight">Brand kit</h2>
          <p className="mt-1 text-sm text-muted">One roofline, one number, one typeface. The website and the hub share all of it.</p>

          <div className="mt-5 grid grid-cols-2 gap-2">
            <div className="blueprint-light grid place-items-center rounded-2xl border border-line bg-paper p-6">
              <Logo />
            </div>
            <div className="blueprint grid place-items-center rounded-2xl bg-navy p-6">
              <Logo onDark />
            </div>
          </div>
          <div className="mt-2 flex items-center gap-3 rounded-2xl border border-line p-4">
            <Mark className="size-12" />
            <Mark tone="red" className="size-12" />
            <span className="rounded-[14px] border border-line">
              <Mark tone="light" className="size-12" />
            </span>
            <p className="ml-2 text-sm text-muted">The mark on its own, for app icons, stamps and social profiles.</p>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-paper p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-subtle">The typeface</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-ink">Plus Jakarta Sans</p>
              <p className="text-sm text-muted">Clear and sturdy, like a good report.</p>
            </div>
            <div className="rounded-2xl bg-paper p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-subtle">The accent</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-ink">
                Know the home <span className="text-brand">before</span>
              </p>
              <p className="text-sm text-muted">Signal red, on the one or two words that matter.</p>
            </div>
          </div>
        </div>

        <div className="border-t border-line bg-paper/60 p-6 sm:p-7 lg:border-l lg:border-t-0">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-subtle">Colours (tap to copy)</p>
          <ul className="mt-3 grid grid-cols-2 gap-2">
            {PALETTE.map((color) => (
              <li key={color.hex}>
                <button
                  type="button"
                  onClick={() => copy(color.hex)}
                  className="flex w-full items-center gap-3 rounded-2xl bg-white p-2.5 text-left transition hover:shadow-soft"
                >
                  <span className={`size-11 shrink-0 rounded-xl ${color.className}`} />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-ink">{color.name}</span>
                    <span className="block font-mono text-xs text-muted">{copied === color.hex ? "Copied" : color.hex}</span>
                    <span className="block truncate text-[11px] text-subtle">{color.use}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.12em] text-subtle">The line</p>
          <p className="mt-1 text-xl font-semibold tracking-tight text-ink">Modern inspections, old-school integrity.</p>
        </div>
      </div>
    </Card>
  );
}
