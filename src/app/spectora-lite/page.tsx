import type { Metadata } from "next";
import { Logo } from "@/components/brand";
import { AndyCard } from "./andy-card";
import { CherylCard } from "./cheryl-card";

export const metadata: Metadata = {
  title: "Spectora-lite preview",
  robots: { index: false, follow: false },
};

export default function SpectoraLitePage() {
  return (
    <div className="min-h-full bg-paper text-ink">
      <header className="border-b border-line bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Logo />
          <p className="text-sm text-muted">
            Spectora-lite · an add-on that works alongside Spectora
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <h1 className="text-2xl font-bold tracking-tight text-navy">Good afternoon, Andy and Cheryl</h1>
        <p className="mt-1 max-w-2xl text-[15px] text-muted">
          Your reports and scheduling still live in Spectora. This page does the busywork around it: turning
          Andy&rsquo;s Plaud recording into a draft, and keeping Cheryl&rsquo;s day in one place.
        </p>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <AndyCard />
          <CherylCard />
        </div>

        <p className="mt-6 text-sm text-muted">Demo preview with sample data. Nothing here is sent or saved.</p>
      </main>

      <footer className="mt-auto border-t border-line bg-card">
        <div className="mx-auto max-w-6xl px-4 py-4 text-sm text-muted sm:px-6">
          513 Home Inspections · Fairfield, OH · Built by Operator Labs
        </div>
      </footer>
    </div>
  );
}
