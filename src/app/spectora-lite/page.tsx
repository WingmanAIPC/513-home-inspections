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
      <header className="border-b-4 border-brand bg-navy">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Logo onDark />
          <p className="text-sm text-white/85">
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

        <div className="mt-6 grid gap-6">
          <AndyCard />
          <CherylCard />
        </div>

        <p className="mt-6 text-sm text-muted">Demo preview with sample data. Nothing here is sent or saved.</p>
      </main>

      <footer className="mt-auto border-t border-line bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-4 py-4 text-xs text-muted sm:px-6">
          <span>513 Home Inspections · Fairfield, OH</span>
          <span>Built by Operator Labs</span>
        </div>
      </footer>
    </div>
  );
}
