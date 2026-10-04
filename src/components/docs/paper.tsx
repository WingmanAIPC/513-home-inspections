import { Mark } from "@/components/brand";
import { blocks, MERGE_FIELDS, tokenize, type Doc, type MergeContext, type Template } from "@/lib/hub/documents";
import { business } from "@/lib/site/business";
import { cn } from "@/lib/utils";

// The printed-page look shared by the hub, the client's signing page and the
// template preview. Kept free of hub state so the public page can use it too.

/** A document as the public may see it: everything except the signing key. */
export type PublicDoc = Omit<Doc, "token">;

const stamp = (iso: string) =>
  new Date(iso).toLocaleString("en-US", { month: "long", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });

function Sheet({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <article
      className={cn(
        "doc-sheet mx-auto w-full max-w-3xl rounded-3xl border border-line bg-white px-6 py-8 shadow-soft sm:px-12 sm:py-12",
        className,
      )}
    >
      {children}
    </article>
  );
}

function Letterhead() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
      <span className="flex items-center gap-3">
        <Mark className="size-11" />
        <span>
          <span className="block text-base font-bold tracking-tight text-ink">{business.legalName}</span>
          <span className="block text-xs text-muted">{business.mailing}</span>
        </span>
      </span>
      <span className="text-right text-xs leading-relaxed text-muted">
        {business.phone}
        <br />
        {business.email}
      </span>
    </header>
  );
}

function Body({ body, context }: { body: string; context?: MergeContext }) {
  // With a context, merge fields are filled in and tinted so the editor shows what is automatic.
  const render = (text: string) =>
    context
      ? tokenize(text, context).map((token, i) =>
          token.field ? (
            <mark
              key={i}
              title={MERGE_FIELDS.find((field) => field.key === token.field)?.label}
              className={cn("rounded px-1", token.missing ? "bg-tint-pink text-brand-600" : "bg-tint-blue text-navy")}
            >
              {token.text}
            </mark>
          ) : (
            token.text
          ),
        )
      : text;

  return (
    <div className="mt-2 space-y-3 text-[15px] leading-relaxed text-ink/85">
      {blocks(body).map((block, i) =>
        block.type === "ul" ? (
          <ul key={i} className="space-y-1.5 pl-1">
            {block.items.map((item) => (
              <li key={item} className="flex gap-3">
                <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand" />
                <span>{render(item)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p key={i} className={cn(/\[ATTORNEY REVIEW NEEDED/i.test(block.text) && "rounded-xl bg-tint-peach px-3 py-2 font-medium text-[#8a4b12]")}>
            {render(block.text)}
          </p>
        ),
      )}
    </div>
  );
}

function Sections({ sections, context }: { sections: { heading: string; body: string }[]; context?: MergeContext }) {
  return (
    <ol className="mt-8 space-y-7">
      {sections.map((section, index) => (
        <li key={`${index}-${section.heading}`}>
          <h2 className="flex items-baseline gap-3 text-lg font-semibold tracking-tight text-ink">
            <span className="text-sm font-bold tabular-nums text-brand">{String(index + 1).padStart(2, "0")}</span>
            {context ? tokenize(section.heading, context).map((token) => token.text).join("") : section.heading}
          </h2>
          <Body body={section.body} context={context} />
        </li>
      ))}
    </ol>
  );
}

function SignatureBox({ role, name, image, when, note }: { role: string; name?: string; image?: string; when?: string; note?: string }) {
  return (
    <div className="rounded-2xl border border-line p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-subtle">{role}</p>
      <div className="mt-2 flex h-20 items-end border-b border-ink/30 pb-1">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={`Signature of ${name}`} className="max-h-full max-w-full object-contain object-left" />
        ) : name ? (
          <span className="text-xl font-semibold tracking-tight text-ink">{name}</span>
        ) : (
          <span className="pb-1 text-sm text-subtle">Awaiting signature</span>
        )}
      </div>
      <p className="mt-2 text-sm font-semibold text-ink">{name || " "}</p>
      <p className="text-xs text-muted">{when ? `Signed electronically ${stamp(when)}` : " "}</p>
      {note && <p className="text-xs text-muted">{note}</p>}
    </div>
  );
}

/** A finished agreement: frozen wording, both signature blocks, and the signing record. */
export function DocumentPaper({ doc, className }: { doc: PublicDoc; className?: string }) {
  const facts = [
    ["Client", doc.meta.clientName],
    ["Property", doc.meta.address],
    ["Inspection date", doc.meta.inspectionDate],
    ["Services", doc.meta.services],
  ];
  return (
    <Sheet className={className}>
      <Letterhead />
      <p className="mt-8 text-xs font-semibold uppercase tracking-[0.16em] text-brand">{doc.kind === "addendum" ? "Addendum" : "Agreement"}</p>
      <h1 className="mt-2 text-balance text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{doc.title}</h1>
      <dl className="mt-6 grid gap-x-8 gap-y-2.5 rounded-2xl bg-paper p-4 text-sm sm:grid-cols-2">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="font-semibold text-ink">{value || "–"}</dd>
          </div>
        ))}
      </dl>

      <Sections sections={doc.sections} />

      <section className="mt-10 grid gap-3 sm:grid-cols-2" aria-label="Signatures">
        <SignatureBox role="Client" name={doc.signature?.name} image={doc.signature?.image} when={doc.signature?.signedAt} />
        <SignatureBox
          role="Inspector"
          name={doc.inspector.name}
          image={doc.inspector.image}
          when={doc.inspector.signedAt}
          note={doc.inspector.license ? `Ohio Home Inspector License ${doc.inspector.license}` : undefined}
        />
      </section>

      <footer className="mt-8 border-t border-line pt-4 text-[11px] leading-relaxed text-subtle">
        Document {doc.id}
        {doc.signature && (
          <>
            {" "}
            · Signed {doc.signature.method === "in-person" ? "in person on the inspector's device" : "through a private link"}
            {doc.signature.ip ? ` from ${doc.signature.ip}` : ""} · Record {doc.signature.hash.slice(0, 16)}
          </>
        )}
      </footer>
    </Sheet>
  );
}

/** A template shown with example details filled in, for the editor's live preview. */
export function TemplatePaper({ template, context }: { template: Pick<Template, "name" | "kind" | "sections">; context: MergeContext }) {
  return (
    <Sheet>
      <Letterhead />
      <p className="mt-8 text-xs font-semibold uppercase tracking-[0.16em] text-brand">{template.kind === "addendum" ? "Addendum" : "Agreement"}</p>
      <h1 className="mt-2 text-balance text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{template.name || "Untitled template"}</h1>
      <Sections sections={template.sections} context={context} />
    </Sheet>
  );
}
