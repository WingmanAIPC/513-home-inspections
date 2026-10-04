"use client";

import { ArrowDown, CalendarDays, Check, FileText, MapPin, Phone, Printer, ShieldCheck } from "lucide-react";
import { use, useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand";
import { DocumentPaper, type PublicDoc } from "@/components/docs/paper";
import { SignPanel } from "@/components/docs/sign-panel";
import { business } from "@/lib/site/business";

type View = { phase: "loading" } | { phase: "error"; message: string } | { phase: "ready"; docs: PublicDoc[] };

/** The page a client lands on from their private signing link. */
export default function SignPage({ params }: PageProps<"/sign/[id]">) {
  const { id } = use(params);
  const signRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>({ phase: "loading" });

  useEffect(() => {
    // The key travels after the "#", so it is never sent in the page address to any server or log.
    fetch(`/api/sign/${id}`, { headers: { "x-sign-key": window.location.hash.slice(1) }, cache: "no-store" })
      .then(async (res) => {
        const json = (await res.json()) as { docs?: PublicDoc[]; error?: string };
        setView(res.ok && json.docs ? { phase: "ready", docs: json.docs } : { phase: "error", message: json.error ?? "This signing link is not valid." });
      })
      .catch(() => setView({ phase: "error", message: "We could not load your documents. Check your connection and try again." }));
  }, [id]);

  async function sign(name: string, image: string) {
    const res = await fetch(`/api/sign/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: window.location.hash.slice(1), name, image, agreed: true }),
    });
    const json = (await res.json()) as { docs?: PublicDoc[]; error?: string };
    if (!res.ok || !json.docs) throw new Error(json.error ?? "Your signature could not be saved. Please try again.");
    setView({ phase: "ready", docs: json.docs });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const docs = view.phase === "ready" ? view.docs : [];
  const waiting = docs.filter((doc) => doc.status !== "signed");
  const allSigned = docs.length > 0 && waiting.length === 0;
  const first = docs[0];

  return (
    <div className="min-h-dvh bg-paper">
      <header className="blueprint bg-navy px-5 py-5 print:hidden">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <Logo onDark />
          <span className="flex items-center gap-1.5 text-xs font-semibold text-white/70">
            <ShieldCheck className="size-4" />
            Private link
          </span>
        </div>
      </header>

      <main className="px-4 pb-28 pt-8 sm:px-6 print:p-0">
        {view.phase === "loading" && (
          <div className="mx-auto max-w-3xl animate-pulse space-y-4" aria-busy aria-label="Loading your documents">
            <div className="h-28 rounded-3xl bg-white" />
            <div className="h-[32rem] rounded-3xl bg-white" />
          </div>
        )}

        {view.phase === "error" && (
          <div className="mx-auto mt-10 max-w-md rounded-4xl border border-line bg-white p-8 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-tint-peach text-[#8a4b12]">
              <FileText className="size-6" />
            </span>
            <h1 className="mt-5 text-xl font-semibold tracking-tight text-ink">We could not open these documents</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">{view.message}</p>
            <a href={business.phoneHref} className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-navy px-6 text-[15px] font-semibold text-white">
              <Phone className="size-4" />
              Call {business.phone}
            </a>
          </div>
        )}

        {view.phase === "ready" && first && (
          <>
            {/* Summary */}
            <section className="mx-auto mb-4 max-w-3xl rounded-3xl border border-line bg-white p-6 sm:p-8 print:hidden">
              {allSigned ? (
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                  <span className="grid size-14 shrink-0 animate-pop place-items-center rounded-full bg-[#11794d] text-white">
                    <Check className="size-7" strokeWidth={3} />
                  </span>
                  <div className="flex-1">
                    <h1 className="text-2xl font-semibold tracking-tight text-ink">
                      All signed. <span className="text-brand">Thank you.</span>
                    </h1>
                    <p className="mt-1 text-muted">
                      Your signed {docs.length === 1 ? "copy is" : "copies are"} below. This link will always show{" "}
                      {docs.length === 1 ? "it" : "them"}, so keep it somewhere safe.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-navy px-6 text-[15px] font-semibold text-white"
                  >
                    <Printer className="size-4" />
                    Print or save a copy
                  </button>
                </div>
              ) : (
                <>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">Ready for your signature</p>
                  <h1 className="mt-2 text-balance text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                    Hi {first.meta.clientName.split(" ")[0] || "there"}, please review and sign.
                  </h1>
                  <ul className="mt-5 grid gap-3 text-sm sm:grid-cols-3">
                    <li className="flex items-start gap-2.5 rounded-2xl bg-paper p-3.5">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-brand" />
                      <span className="font-medium text-ink">{first.meta.address}</span>
                    </li>
                    <li className="flex items-start gap-2.5 rounded-2xl bg-paper p-3.5">
                      <CalendarDays className="mt-0.5 size-4 shrink-0 text-brand" />
                      <span className="font-medium text-ink">{first.meta.inspectionDate}</span>
                    </li>
                    <li className="flex items-start gap-2.5 rounded-2xl bg-paper p-3.5">
                      <FileText className="mt-0.5 size-4 shrink-0 text-brand" />
                      <span className="font-medium text-ink">
                        {docs.length} {docs.length === 1 ? "document" : "documents"}, one signature
                      </span>
                    </li>
                  </ul>
                </>
              )}
            </section>

            <div className="space-y-4">
              {docs.map((doc) => (
                <DocumentPaper key={doc.id} doc={doc} />
              ))}
            </div>

            {!allSigned && (
              <div ref={signRef} className="mt-4 scroll-mt-6">
                <SignPanel titles={waiting.map((doc) => doc.title)} expectedName={first.meta.clientName} onSign={sign} />
              </div>
            )}

            <p className="mx-auto mt-8 max-w-3xl text-center text-xs text-subtle print:hidden">
              Questions before you sign? Call {business.phone} and talk to Andy or Cheryl.
            </p>
          </>
        )}
      </main>

      {view.phase === "ready" && !allSigned && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur print:hidden">
          <button
            type="button"
            onClick={() => signRef.current?.scrollIntoView({ behavior: "smooth" })}
            className="mx-auto flex h-12 w-full max-w-3xl items-center justify-center gap-2 rounded-full bg-brand text-[15px] font-semibold text-white"
          >
            Go to signature
            <ArrowDown className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
