"use client";

import Link from "next/link";
import { notFound, useRouter } from "next/navigation";
import { ArrowDown, ArrowLeft, ArrowUp, BadgeCheck, ClipboardPaste, Plus, Save, Trash2, TriangleAlert, Undo2 } from "lucide-react";
import { use, useRef, useState } from "react";
import { ServicePicker } from "@/components/hub/ai-draft";
import { TemplatePaper } from "@/components/docs/paper";
import { useHubState } from "@/components/hub/shell";
import { Button, Card, Field, input, PageHeader, Segmented, Toggle } from "@/components/hub/ui";
import { isStarter, MERGE_FIELDS, mergeTemplates, needsReview, sampleContext, starterTemplates, type Template, type TemplateSection } from "@/lib/hub/documents";
import { sectionsFromText } from "@/lib/hub/packets";
import { hub } from "@/lib/hub/store";
import { cn, newId } from "@/lib/utils";

const blank = (): Template => ({
  id: newId("t"),
  name: "",
  description: "",
  kind: "addendum",
  appliesTo: [],
  approved: false,
  updatedAt: new Date().toISOString(),
  sections: [{ id: newId("s"), heading: "", body: "" }],
});

export default function TemplateEditorPage({ params }: PageProps<"/hub/documents/templates/[id]">) {
  const { id } = use(params);
  const state = useHubState();
  const stored = mergeTemplates(state.templates).find((template) => template.id === id);
  if (id !== "new" && !stored) notFound();
  // Keyed so switching templates starts the editor fresh.
  return <Editor key={id} initial={stored ?? blank()} isNew={id === "new"} hasSavedCopy={state.templates.some((template) => template.id === id)} />;
}

function Editor({ initial, isNew, hasSavedCopy }: { initial: Template; isNew: boolean; hasSavedCopy: boolean }) {
  const router = useRouter();
  const [draft, setDraft] = useState(initial);
  const [dirty, setDirty] = useState(isNew);
  const [pane, setPane] = useState<"edit" | "preview">("edit");
  const [pasting, setPasting] = useState(false);
  const [pasted, setPasted] = useState("");
  // Remembers which box was last typed in, so a field chip knows where to go.
  const focus = useRef<{ sectionId: string; part: "heading" | "body"; start: number; end: number } | null>(null);

  const change = (patch: Partial<Template>) => {
    setDraft((current) => ({ ...current, ...patch }));
    setDirty(true);
  };
  const changeSection = (sectionId: string, patch: Partial<TemplateSection>) =>
    change({ sections: draft.sections.map((section) => (section.id === sectionId ? { ...section, ...patch } : section)) });
  const move = (index: number, by: number) => {
    const sections = [...draft.sections];
    const [section] = sections.splice(index, 1);
    sections.splice(index + by, 0, section!);
    change({ sections });
  };

  function insertField(key: string) {
    const target = focus.current ?? { sectionId: draft.sections.at(-1)?.id ?? "", part: "body" as const, start: Infinity, end: Infinity };
    const section = draft.sections.find((item) => item.id === target.sectionId);
    if (!section) return;
    const text = section[target.part];
    const start = Math.min(target.start, text.length);
    const end = Math.min(target.end, text.length);
    const token = `{{${key}}}`;
    changeSection(section.id, { [target.part]: text.slice(0, start) + token + text.slice(end) });
    focus.current = { ...target, start: start + token.length, end: start + token.length };
  }

  const review = needsReview(draft);
  const canSave = draft.name.trim() && draft.sections.some((section) => section.body.trim());

  function save(approved = draft.approved) {
    const next = { ...draft, name: draft.name.trim(), approved: approved && !review };
    hub.saveTemplate(next);
    setDraft(next);
    setDirty(false);
    if (isNew) router.replace(`/hub/documents/templates/${next.id}`);
  }

  const track = (sectionId: string, part: "heading" | "body") => (event: { currentTarget: HTMLInputElement | HTMLTextAreaElement }) => {
    focus.current = { sectionId, part, start: event.currentTarget.selectionStart ?? 0, end: event.currentTarget.selectionEnd ?? 0 };
  };

  return (
    <>
      <Link href="/hub/documents?tab=templates" className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft className="size-4" />
        Templates
      </Link>
      <PageHeader title={isNew ? "New" : "Edit"} accent="template" lead="Write the wording once. The highlighted fields fill themselves in for every inspection.">
        {dirty && <span className="rounded-full bg-tint-peach px-3 py-1.5 text-xs font-semibold text-[#8a4b12]">Unsaved changes</span>}
        <Button disabled={!canSave || !dirty} onClick={() => save()}>
          <Save className="size-4" />
          Save
        </Button>
      </PageHeader>

      <Segmented
        className="mb-3 xl:hidden"
        value={pane}
        onChange={setPane}
        options={[
          { value: "edit", label: "Edit" },
          { value: "preview", label: "Preview" },
        ]}
      />

      <div className="grid items-start gap-3 xl:grid-cols-2">
        <div className={cn("space-y-3", pane === "preview" && "max-xl:hidden")}>
          {/* Approval */}
          <div className={cn("rounded-3xl p-5", draft.approved ? "bg-tint-mint" : "bg-tint-peach")}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="flex items-center gap-2 font-semibold text-ink">
                  {draft.approved ? <BadgeCheck className="size-5 text-[#11794d]" /> : <TriangleAlert className="size-5 text-[#8a4b12]" />}
                  {draft.approved ? "Approved for use" : "Not approved yet"}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-ink/75">
                  {review
                    ? "This wording still has a highlighted note asking for attorney review. Replace or delete that paragraph before approving."
                    : draft.approved
                      ? "This template can be added to inspections and sent for signature."
                      : "Turn this on once the wording is what you want clients to sign. Only approved templates can be sent."}
                </p>
              </div>
              <Toggle
                checked={draft.approved}
                label="Approved for use"
                onChange={() => {
                  if (review && !draft.approved) return;
                  if (canSave) save(!draft.approved);
                }}
              />
            </div>
          </div>

          <Card className="p-5 sm:p-6">
            <div className="grid gap-4">
              <Field label="Name">
                <input value={draft.name} onChange={(event) => change({ name: event.target.value })} placeholder="Home Inspection Agreement" className={input} />
              </Field>
              <Field label="What it is for">
                <input value={draft.description} onChange={(event) => change({ description: event.target.value })} placeholder="One line to remind you when to use it" className={input} />
              </Field>
              <Field label="Type" hint="An inspection gets one main agreement, plus an addendum for each add-on service.">
                <Segmented
                  value={draft.kind}
                  onChange={(kind) => change({ kind })}
                  options={[
                    { value: "agreement", label: "Main agreement" },
                    { value: "addendum", label: "Addendum" },
                  ]}
                />
              </Field>
              <Field label="Add it automatically for these services">
                <ServicePicker value={draft.appliesTo} onChange={(appliesTo) => change({ appliesTo })} />
              </Field>
            </div>
          </Card>

          {/* Fields */}
          <Card className="p-5 sm:p-6">
            <h2 className="font-semibold text-ink">Fields that fill themselves in</h2>
            <p className="mt-1 text-sm text-muted">Click in the wording where you want one, then tap it here.</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {MERGE_FIELDS.map((field) => (
                <button
                  key={field.key}
                  type="button"
                  // Keep the text box focused so the caret position is not lost.
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => insertField(field.key)}
                  className="rounded-full bg-tint-blue px-3 py-1.5 text-xs font-semibold text-navy transition hover:bg-navy hover:text-white"
                >
                  {field.label}
                </button>
              ))}
            </div>
          </Card>

          {/* Sections */}
          {draft.sections.map((section, index) => (
            <Card key={section.id} className="p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold tabular-nums text-brand">{String(index + 1).padStart(2, "0")}</span>
                <input
                  value={section.heading}
                  onChange={(event) => changeSection(section.id, { heading: event.target.value })}
                  onSelect={track(section.id, "heading")}
                  onFocus={track(section.id, "heading")}
                  placeholder="Section heading"
                  aria-label={`Heading for section ${index + 1}`}
                  className="h-10 min-w-0 flex-1 rounded-xl border border-transparent bg-paper px-3 text-base font-semibold text-ink focus:border-navy-600 focus:bg-white focus:outline-none"
                />
                <button type="button" disabled={index === 0} onClick={() => move(index, -1)} aria-label="Move section up" className="grid size-9 place-items-center rounded-full text-muted hover:bg-paper disabled:opacity-30">
                  <ArrowUp className="size-4" />
                </button>
                <button
                  type="button"
                  disabled={index === draft.sections.length - 1}
                  onClick={() => move(index, 1)}
                  aria-label="Move section down"
                  className="grid size-9 place-items-center rounded-full text-muted hover:bg-paper disabled:opacity-30"
                >
                  <ArrowDown className="size-4" />
                </button>
                <button
                  type="button"
                  disabled={draft.sections.length === 1}
                  onClick={() => change({ sections: draft.sections.filter((item) => item.id !== section.id) })}
                  aria-label="Delete section"
                  className="grid size-9 place-items-center rounded-full text-muted hover:bg-tint-pink hover:text-brand disabled:opacity-30"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
              <textarea
                value={section.body}
                onChange={(event) => changeSection(section.id, { body: event.target.value })}
                onSelect={track(section.id, "body")}
                onFocus={track(section.id, "body")}
                rows={Math.min(16, Math.max(4, Math.ceil(section.body.length / 70) + section.body.split("\n").length))}
                placeholder="The wording. Leave a blank line between paragraphs. Start lines with a dash for a bullet list."
                aria-label={`Wording for section ${index + 1}`}
                className="mt-3 w-full resize-y rounded-2xl border border-line bg-white p-3.5 text-[15px] leading-relaxed text-ink focus:border-navy-600 focus:outline-none focus:ring-4 focus:ring-navy-600/10"
              />
            </Card>
          ))}

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => change({ sections: [...draft.sections, { id: newId("s"), heading: "", body: "" }] })}>
              <Plus className="size-4" />
              Add a section
            </Button>
            <Button variant="outline" onClick={() => setPasting((value) => !value)}>
              <ClipboardPaste className="size-4" />
              Paste my own agreement
            </Button>
          </div>

          {pasting && (
            <Card className="p-5 sm:p-6">
              <h2 className="font-semibold text-ink">Paste the agreement you already use</h2>
              <p className="mt-1 text-sm text-muted">
                Copy the full text from Spectora, Word or your association&apos;s template and paste it here. The hub splits it into sections at each
                heading. This replaces the sections above; add the fields afterwards.
              </p>
              <textarea
                value={pasted}
                onChange={(event) => setPasted(event.target.value)}
                rows={8}
                placeholder="Paste the whole agreement…"
                aria-label="Agreement text to import"
                className="mt-3 w-full resize-y rounded-2xl border border-line bg-white p-3.5 text-sm leading-relaxed text-ink focus:border-navy-600 focus:outline-none"
              />
              <div className="mt-3 flex gap-2">
                <Button
                  disabled={pasted.trim().length < 40}
                  onClick={() => {
                    change({ sections: sectionsFromText(pasted) });
                    setPasted("");
                    setPasting(false);
                  }}
                >
                  Replace the sections
                </Button>
                <Button variant="outline" onClick={() => setPasting(false)}>
                  Cancel
                </Button>
              </div>
            </Card>
          )}

          {/* Housekeeping */}
          {!isNew && (
            <div className="flex flex-wrap gap-2 pt-2">
              {isStarter(draft.id) ? (
                hasSavedCopy && (
                  <Button
                    variant="ghost"
                    className="text-muted"
                    onClick={() => {
                      hub.removeTemplate(draft.id);
                      setDraft(starterTemplates.find((template) => template.id === draft.id)!);
                      setDirty(false);
                    }}
                  >
                    <Undo2 className="size-4" />
                    Go back to the starter wording
                  </Button>
                )
              ) : (
                <Button
                  variant="ghost"
                  className="text-muted hover:text-brand"
                  onClick={() => {
                    hub.removeTemplate(draft.id);
                    router.replace("/hub/documents?tab=templates");
                  }}
                >
                  <Trash2 className="size-4" />
                  Delete this template
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Live preview */}
        <div className={cn("xl:sticky xl:top-20", pane === "edit" && "max-xl:hidden")}>
          <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-[0.12em] text-subtle">Preview with example details</p>
          <div className="xl:max-h-[calc(100dvh-8rem)] xl:overflow-y-auto xl:rounded-3xl">
            <TemplatePaper template={draft} context={sampleContext} />
          </div>
        </div>
      </div>
    </>
  );
}
