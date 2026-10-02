"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { useHubState } from "@/components/hub/shell";
import { Button, Card, PageHeader } from "@/components/hub/ui";
import { hub } from "@/lib/hub/store";
import { business } from "@/lib/site/business";
import { services } from "@/lib/site/services";

export default function SettingsPage() {
  const state = useHubState();
  const [confirming, setConfirming] = useState(false);

  return (
    <>
      <PageHeader title="Settings" lead="Your price list and business details." />

      <div className="grid items-start gap-3 lg:grid-cols-2">
        <Card className="p-6 sm:p-7">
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

          <Card className="p-6 sm:p-7">
            <h2 className="text-lg font-semibold tracking-tight">Sample data</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              The hub currently holds {state.inspections.length} example inspections, {state.contacts.length} contacts
              and {state.leads.length} leads, stored only in this browser. Resetting puts everything back to the
              starting examples and erases anything you added.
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
        </div>
      </div>
    </>
  );
}
