"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, LoaderCircle, Phone } from "lucide-react";
import { useState, type FormEvent } from "react";
import { hub } from "@/lib/hub/store";
import { business } from "@/lib/site/business";
import { services } from "@/lib/site/services";
import { cn, todayISO } from "@/lib/utils";
import { ButtonLink, buttonClass } from "./ui";

const field =
  "h-12 w-full rounded-2xl border border-line bg-paper/60 px-4 text-[15px] text-ink placeholder:text-subtle transition focus:border-navy-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-navy-600/10";

type Result = { delivered: boolean; name: string };

export function BookingForm({ defaultService }: { defaultService?: string }) {
  const [picked, setPicked] = useState<string[]>(defaultService ? [defaultService] : []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  const toggle = (slug: string) =>
    setPicked((current) => (current.includes(slug) ? current.filter((s) => s !== slug) : [...current, slug]));

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    const lead = {
      name: text("name"),
      phone: text("phone"),
      email: text("email"),
      address: text("address"),
      city: text("city"),
      preferredDate: text("preferredDate"),
      message: text("message"),
      services: picked,
    };

    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...lead, company: text("company") }),
      });
      const json = (await res.json()) as { ok: boolean; delivered?: boolean; error?: string };
      if (!json.ok) throw new Error(json.error ?? "Something went wrong.");
      // Also drop the request into the hub's lead inbox (this browser only until a database is connected).
      hub.addLead({ ...lead, source: "Website", preferredDate: lead.preferredDate || undefined });
      setResult({ delivered: Boolean(json.delivered), name: lead.name.split(" ")[0] ?? "" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please call us instead.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-4xl border border-line bg-white p-6 shadow-soft sm:p-9">
      <AnimatePresence mode="wait" initial={false}>
        {result ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex min-h-[26rem] flex-col items-center justify-center text-center"
            role="status"
          >
            <span className="grid size-16 place-items-center rounded-full bg-tint-mint text-[#11794d]">
              <Check className="size-7" strokeWidth={2.5} />
            </span>
            <h3 className="mt-6 text-2xl font-semibold tracking-tight text-ink">
              {result.delivered ? `Thanks, ${result.name}. Your request is in.` : `Thanks, ${result.name}.`}
            </h3>
            {result.delivered ? (
              <p className="mt-3 max-w-sm leading-relaxed text-muted">
                Cheryl will reach out to confirm a time. If your inspection window is tight, a call is the quickest
                way to lock it in.
              </p>
            ) : (
              <p className="mt-3 max-w-sm rounded-2xl bg-tint-peach px-4 py-3 text-sm leading-relaxed text-ink/80">
                Demo mode: this request was saved to the hub in this browser, but it has not been sent to anyone yet.
                Set <code className="font-mono text-xs">LEAD_WEBHOOK_URL</code> to deliver requests.
              </p>
            )}
            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
              <ButtonLink href={business.bookingUrl} variant="dark">
                Pick a time online
                <ArrowUpRight className="size-4" />
              </ButtonLink>
              <ButtonLink href={business.phoneHref} variant="outline">
                <Phone className="size-4" />
                {business.phone}
              </ButtonLink>
            </div>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={onSubmit} exit={{ opacity: 0 }} className="grid gap-5">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-ink">Request a call back</h2>
              <p className="mt-1.5 text-muted">Tell us about the property and we will confirm a time with you.</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Label text="Your name" required>
                <input name="name" required autoComplete="name" placeholder="Jane Smith" className={field} />
              </Label>
              <Label text="Phone" required>
                <input
                  name="phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="(513) 555-0123"
                  className={field}
                />
              </Label>
            </div>
            <Label text="Email">
              <input name="email" type="email" autoComplete="email" placeholder="you@email.com" className={field} />
            </Label>
            <div className="grid gap-4 sm:grid-cols-[1.6fr_1fr]">
              <Label text="Property address">
                <input name="address" autoComplete="off" placeholder="123 Main St" className={field} />
              </Label>
              <Label text="City">
                <input name="city" autoComplete="off" placeholder="Fairfield" className={field} />
              </Label>
            </div>

            <fieldset>
              <legend className="text-sm font-semibold text-ink">What do you need?</legend>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {services.map((service) => {
                  const active = picked.includes(service.slug);
                  return (
                    <button
                      key={service.slug}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggle(service.slug)}
                      className={cn(
                        "rounded-full border px-4 py-2 text-sm font-medium transition",
                        active
                          ? "border-ink bg-ink text-white"
                          : "border-line bg-white text-ink/80 hover:border-ink/30",
                      )}
                    >
                      {service.shortName}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="grid gap-4 sm:grid-cols-[1fr_1.6fr]">
              <Label text="Preferred date">
                <input name="preferredDate" type="date" min={todayISO()} className={field} />
              </Label>
              <Label text="Anything we should know?">
                <input name="message" placeholder="Closing date, access, concerns" className={field} />
              </Label>
            </div>

            {/* Honeypot for bots */}
            <input name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

            {error && (
              <p role="alert" className="rounded-2xl bg-tint-pink px-4 py-3 text-sm font-medium text-brand-600">
                {error}
              </p>
            )}

            <button type="submit" disabled={busy} className={buttonClass({ size: "lg" }, "w-full")}>
              {busy ? <LoaderCircle className="size-5 animate-spin" /> : "Send my request"}
            </button>
            <p className="text-center text-xs text-subtle">
              Your details are used only to schedule your inspection.
            </p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

function Label({ text, required, children }: { text: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="grid gap-1.5 text-sm font-semibold text-ink">
      <span>
        {text}
        {required && <span className="text-brand"> *</span>}
      </span>
      {children}
    </label>
  );
}
