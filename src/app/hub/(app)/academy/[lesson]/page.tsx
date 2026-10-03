"use client";

import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Award, Check, ChevronLeft, ChevronRight, CircleCheck, Clock, Lightbulb, LoaderCircle, Play, RotateCcw, X } from "lucide-react";
import { use, useRef, useState } from "react";
import { LessonVisual } from "@/components/hub/academy-visuals";
import { useHubState } from "@/components/hub/shell";
import { btn, Button, Card, Chip, CopyButton } from "@/components/hub/ui";
import { allLessons, findLesson } from "@/lib/hub/academy";
import { weeklyBrief } from "@/lib/hub/derive";
import { hub, useContactMap } from "@/lib/hub/store";
import { cn } from "@/lib/utils";

type LessonWithTrack = (typeof allLessons)[number];

const ASSISTANTS = [
  { name: "Claude", url: "https://claude.ai/new" },
  { name: "ChatGPT", url: "https://chatgpt.com/" },
  { name: "Grok", url: "https://grok.com/" },
];

export default function LessonPage({ params }: PageProps<"/hub/academy/[lesson]">) {
  const { lesson: id } = use(params);
  const lesson = findLesson(id);
  if (!lesson) notFound();
  // Keyed so the step, quiz and practice box start fresh on every lesson.
  return <LessonView key={lesson.id} lesson={lesson} />;
}

function LessonView({ lesson }: { lesson: LessonWithTrack }) {
  const state = useHubState();
  const contacts = useContactMap(state);
  const quizRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  const index = allLessons.findIndex((item) => item.id === lesson.id);
  const next = allLessons[index + 1];
  const complete = state.lessonsDone.includes(lesson.id);
  const last = lesson.steps.length - 1;
  const correct = picked === lesson.quiz.answer;
  const trackEarned = lesson.track.lessons.every((item) => state.lessonsDone.includes(item.id));

  function choose(option: number) {
    setPicked(option);
    if (option === lesson.quiz.answer && !complete) hub.toggleLesson(lesson.id);
  }

  return (
    <div className="mx-auto max-w-6xl">
      <Link href="/hub/academy" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft className="size-4" />
        AI Academy
      </Link>

      <div className={cn("mt-4 rounded-3xl p-6 sm:p-8", lesson.track.tint)}>
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-ink/60">
          <span className="uppercase tracking-[0.14em]">{lesson.track.title}</span>
          <span>·</span>
          <span>
            Lesson {index + 1} of {allLessons.length}
          </span>
          {complete && (
            <Chip className="bg-navy text-white">
              <Check className="size-3" strokeWidth={3} />
              Completed
            </Chip>
          )}
        </div>
        <h1 className="mt-3 text-balance text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{lesson.title}</h1>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink/75">{lesson.goal}</p>
        <p className="mt-5 flex flex-wrap items-center gap-2 text-xs font-semibold text-ink/70">
          <span className="flex items-center gap-1 rounded-full bg-white/70 px-3 py-1.5">
            <Clock className="size-3.5" />
            {lesson.minutes} minutes
          </span>
          <span className="rounded-full bg-white/70 px-3 py-1.5">{lesson.tool}</span>
        </p>
      </div>

      {/* Walkthrough: the picture follows the step */}
      <div className="mt-3 grid gap-3 xl:grid-cols-[1.1fr_1fr] xl:items-start">
        <div className="xl:sticky xl:top-20">
          <LessonVisual visual={lesson.visual} step={step} />
          <div className="mt-3 flex items-center gap-3">
            <Button variant="outline" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))} aria-label="Previous step" className="size-10 px-0">
              <ChevronLeft className="size-4" />
            </Button>
            <div className="flex flex-1 gap-1.5" aria-hidden>
              {lesson.steps.map((_, i) => (
                <span key={i} className={cn("h-1.5 flex-1 rounded-full transition-colors duration-300", i <= step ? "bg-navy" : "bg-line")} />
              ))}
            </div>
            {step < last ? (
              <Button onClick={() => setStep((s) => Math.min(last, s + 1))}>
                Next step
                <ChevronRight className="size-4" />
              </Button>
            ) : (
              <Button variant="brand" onClick={() => quizRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })}>
                Quick check
                <ArrowRight className="size-4" />
              </Button>
            )}
          </div>
        </div>

        <Card className="p-3 sm:p-4">
          <p className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-[0.12em] text-subtle">
            Step {step + 1} of {lesson.steps.length}
          </p>
          <ol className="space-y-1">
            {lesson.steps.map((text, i) => (
              <li key={text}>
                <button
                  type="button"
                  onClick={() => setStep(i)}
                  aria-current={i === step ? "step" : undefined}
                  className={cn("flex w-full gap-4 rounded-2xl p-3 text-left transition", i === step ? "bg-paper" : "hover:bg-paper/60")}
                >
                  <span
                    className={cn(
                      "grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold transition",
                      i === step ? "bg-navy text-white" : i < step ? "bg-tint-mint text-[#11603f]" : "bg-tint-sand text-muted",
                    )}
                  >
                    {i < step ? <Check className="size-4" strokeWidth={3} /> : i + 1}
                  </span>
                  <span className={cn("pt-1 leading-relaxed", i === step ? "font-medium text-ink" : "text-muted")}>{text}</span>
                </button>
              </li>
            ))}
          </ol>
          {lesson.link && (
            <Link href={lesson.link.href} className={btn("soft", "m-3 mt-2")}>
              {lesson.link.label}
              <ArrowRight className="size-4" />
            </Link>
          )}
        </Card>
      </div>

      {lesson.prompt && (
        <Card className="mt-3 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold tracking-tight text-ink">{lesson.prompt.label}</h2>
            <div className="flex flex-wrap items-center gap-2">
              <CopyButton text={lesson.prompt.text} label="Copy prompt" />
              <span className="text-xs text-subtle">then open</span>
              {ASSISTANTS.map((assistant) => (
                <a key={assistant.name} href={assistant.url} target="_blank" rel="noopener noreferrer" className={btn("soft", "h-9 px-3")}>
                  {assistant.name}
                </a>
              ))}
            </div>
          </div>
          <pre className="mt-4 whitespace-pre-wrap rounded-2xl bg-paper p-4 font-mono text-[13px] leading-relaxed text-ink/80">{lesson.prompt.text}</pre>
        </Card>
      )}

      {lesson.practice && (
        <Practice
          lessonId={lesson.id}
          intro={lesson.practice.intro}
          inputLabel={lesson.practice.inputLabel}
          sample={lesson.practice.sample === "brief" ? weeklyBrief(state, contacts) : lesson.practice.sample}
        />
      )}

      {/* Quick check */}
      <div ref={quizRef}>
        <Card className="mt-3 p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand">Quick check</p>
          <h2 className="mt-2 text-xl font-semibold tracking-tight text-ink">{lesson.quiz.q}</h2>
          <div className="mt-5 grid gap-2">
            {lesson.quiz.options.map((option, i) => {
              const chosen = picked === i;
              const right = i === lesson.quiz.answer;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => choose(i)}
                  disabled={correct}
                  aria-pressed={chosen}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl border-2 p-4 text-left text-[15px] font-medium transition",
                    chosen && right && "border-[#11794d] bg-tint-mint text-[#0c4a30]",
                    chosen && !right && "border-brand bg-tint-pink text-brand-600",
                    !chosen && "border-line bg-white text-ink hover:border-navy/40",
                    correct && !chosen && "opacity-50",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-6 shrink-0 place-items-center rounded-full border-2 text-white",
                      chosen && right ? "border-[#11794d] bg-[#11794d]" : chosen ? "border-brand bg-brand" : "border-line",
                    )}
                  >
                    {chosen && (right ? <Check className="size-3.5" strokeWidth={3} /> : <X className="size-3.5" strokeWidth={3} />)}
                  </span>
                  {option}
                </button>
              );
            })}
          </div>
          {picked !== null && (
            <p role="status" className={cn("mt-4 animate-rise rounded-2xl px-4 py-3 leading-relaxed", correct ? "bg-tint-mint text-[#0c4a30]" : "bg-paper text-ink/80")}>
              <span className="font-semibold">{correct ? "That is it. " : "Not quite. "}</span>
              {correct ? lesson.quiz.why : "Have another look at the steps above and try again."}
            </p>
          )}
        </Card>
      </div>

      {lesson.tip && (
        <div className="mt-3 flex gap-4 rounded-3xl bg-tint-peach p-6">
          <Lightbulb className="mt-0.5 size-5 shrink-0 text-[#8a4b12]" />
          <p className="leading-relaxed text-ink/85">{lesson.tip}</p>
        </div>
      )}

      {/* Finish */}
      {complete ? (
        <div className="blueprint relative mt-3 overflow-hidden rounded-3xl bg-navy p-6 text-white sm:p-8">
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
            <span className="grid size-14 shrink-0 animate-pop place-items-center rounded-full bg-white text-navy">
              {trackEarned ? <Award className="size-7" /> : <CircleCheck className="size-7" />}
            </span>
            <div className="flex-1">
              <p className="text-xl font-semibold tracking-tight">
                {trackEarned ? `Badge earned: ${lesson.track.badge}` : "Lesson complete"}
              </p>
              <p className="mt-0.5 text-sm text-white/65">
                {trackEarned ? `You finished every lesson in ${lesson.track.title}.` : "Use it once today and it will stick."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="ghost" className="text-white hover:bg-white/10" onClick={() => hub.toggleLesson(lesson.id)}>
                <RotateCcw className="size-4" />
                Mark as not done
              </Button>
              {next ? (
                <Link href={`/hub/academy/${next.id}`} className={btn("brand", "h-11 px-5")}>
                  Next: {next.title}
                  <ArrowRight className="size-4" />
                </Link>
              ) : (
                <Link href="/hub/academy" className={btn("brand", "h-11 px-5")}>
                  Back to the Academy
                </Link>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
          <Button variant="outline" className="h-11 px-5" onClick={() => hub.toggleLesson(lesson.id)}>
            <Check className="size-4" />
            Mark complete without the check
          </Button>
          {next && (
            <Link href={`/hub/academy/${next.id}`} className={btn("soft", "h-11 px-5")}>
              Skip to next lesson
              <ArrowRight className="size-4" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

/** Runs the lesson's prompt on the learner's own text through the hub AI. */
function Practice({ lessonId, intro, inputLabel, sample }: { lessonId: string; intro: string; inputLabel: string; sample: string }) {
  const [text, setText] = useState(sample);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ tone: "ok" | "off" | "error"; text: string } | null>(null);

  async function run() {
    setBusy(true);
    setResult(null);
    try {
      const res = await fetch("/api/ai/practice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId, input: text }),
      });
      const json = (await res.json()) as { mode?: "ai" | "off"; text?: string; error?: string };
      if (!res.ok) throw new Error(json.error ?? "The practice run did not work.");
      if (json.mode === "off" || !json.text) {
        setResult({ tone: "off", text: "The hub AI is not switched on yet. Copy the prompt above and try it in Claude, ChatGPT or Grok instead." });
      } else {
        setResult({ tone: "ok", text: json.text });
        hub.logActivity("ai", "Ran an Academy practice exercise through the AI");
      }
    } catch (err) {
      setResult({ tone: "error", text: err instanceof Error ? err.message : "The practice run did not work." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="blueprint relative mt-3 overflow-hidden rounded-3xl bg-navy p-6 text-white sm:p-8">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-white/60">
        <Play className="size-3.5" />
        Practice right here
      </p>
      <h2 className="mt-2 text-xl font-semibold tracking-tight">See what the prompt produces</h2>
      <p className="mt-1 max-w-2xl text-sm text-white/65">{intro}</p>

      <div className="mt-5 grid gap-3 lg:grid-cols-2">
        <label className="grid content-start gap-2 text-[13px] font-semibold text-white/80">
          {inputLabel}
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={9}
            className="w-full resize-y rounded-2xl border border-white/10 bg-white/[0.07] p-4 text-sm font-normal leading-relaxed text-white placeholder:text-white/35 focus:border-white/30 focus:outline-none"
          />
          <span className="flex flex-wrap items-center gap-3">
            <Button variant="brand" onClick={run} disabled={busy || text.trim().length < 10}>
              {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Play className="size-4" />}
              {busy ? "Running…" : "Run the prompt"}
            </Button>
            {text !== sample && (
              <button type="button" onClick={() => setText(sample)} className="text-sm font-medium text-white/60 underline underline-offset-4 hover:text-white">
                Reset to the sample
              </button>
            )}
          </span>
        </label>

        <div className="grid content-start gap-2">
          <p className="text-[13px] font-semibold text-white/80">Result</p>
          <div
            role="status"
            className={cn(
              "min-h-52 whitespace-pre-wrap rounded-2xl p-4 text-sm leading-relaxed",
              result?.tone === "ok" ? "animate-rise bg-white text-ink" : "border border-dashed border-white/20 text-white/55",
              result?.tone === "error" && "text-[#ffb4ab]",
            )}
          >
            {result ? result.text : "The AI's answer appears here. Compare it with the limits in the prompt: did it stay inside them?"}
          </div>
        </div>
      </div>
      <p className="mt-4 text-xs text-white/50">Runs through the hub&apos;s AI. Leave out client names and contact details when you paste your own text.</p>
    </div>
  );
}
