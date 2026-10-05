"use client";

import Link from "next/link";
import { ArrowRight, Award, Bot, Check, Clock, Compass, Mic, PenLine, Search, Sprout, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { LessonVisual } from "@/components/hub/academy-visuals";
import { useHubState } from "@/components/hub/shell";
import { btn, Card, Chip, CopyButton, PageHeader, Segmented } from "@/components/hub/ui";
import { allLessons, tracks, type TrackIcon } from "@/lib/hub/academy";
import { cn } from "@/lib/utils";

const trackIcons: Record<TrackIcon, LucideIcon> = { compass: Compass, mic: Mic, pen: PenLine, bot: Bot, sprout: Sprout };

const ASSISTANTS = [
  { name: "Claude", url: "https://claude.ai/new" },
  { name: "ChatGPT", url: "https://chatgpt.com/" },
  { name: "Grok", url: "https://grok.com/" },
];

export default function AcademyPage() {
  const { lessonsDone } = useHubState();
  const [view, setView] = useState<"path" | "library">("path");
  const [query, setQuery] = useState("");

  const isDone = (id: string) => lessonsDone.includes(id);
  const done = allLessons.filter((lesson) => isDone(lesson.id)).length;
  const next = allLessons.find((lesson) => !isDone(lesson.id));
  const minutesLeft = allLessons.filter((lesson) => !isDone(lesson.id)).reduce((sum, lesson) => sum + lesson.minutes, 0);
  const pct = Math.round((done / allLessons.length) * 100);

  const prompts = allLessons.filter((lesson) => lesson.prompt);
  const q = query.trim().toLowerCase();
  const shownPrompts = prompts.filter((lesson) => !q || [lesson.title, lesson.prompt!.label, lesson.prompt!.text].some((v) => v.toLowerCase().includes(q)));

  return (
    <>
      <PageHeader title="AI" accent="Academy" lead="Short lessons on the hub and the AI tools you already own. Learn one, use it the same day." />

      {/* Progress and what to do next */}
      <div data-tour="academy-progress" className="blueprint relative overflow-hidden rounded-3xl bg-navy p-6 text-white sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-32 size-96 rounded-full bg-[radial-gradient(closest-side,rgb(200_55_45/0.45),transparent)]"
        />
        <div className="relative grid gap-8 xl:grid-cols-[1fr_1.1fr] xl:items-center">
          <div>
            <div className="flex items-center gap-5">
              <ProgressRing pct={pct} />
              <div>
                <p className="text-4xl font-semibold tracking-tight sm:text-5xl">
                  {done}
                  <span className="text-white/45"> / {allLessons.length}</span>
                </p>
                <p className="mt-1 text-sm text-white/65">
                  {next ? `lessons done · about ${minutesLeft} minutes left` : "Every lesson complete. Well done."}
                </p>
              </div>
            </div>
            {next && (
              <div className="mt-7">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/50">{done === 0 ? "Start here" : "Up next"}</p>
                <p className="mt-2 text-2xl font-semibold tracking-tight">{next.title}</p>
                <p className="mt-1 max-w-md text-white/70">{next.goal}</p>
                <Link href={`/hub/academy/${next.id}`} className={btn("brand", "mt-5 h-12 px-6 text-[15px]")}>
                  {done === 0 ? "Start the first lesson" : "Continue"}
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            )}
          </div>
          {next && (
            <Link href={`/hub/academy/${next.id}`} aria-label={`Open ${next.title}`} className="hidden transition hover:scale-[1.01] xl:block">
              <LessonVisual visual={next.visual} step={0} />
            </Link>
          )}
        </div>
      </div>

      {/* Badges */}
      <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {tracks.map((track) => {
          const earned = track.lessons.every((lesson) => isDone(lesson.id));
          const count = track.lessons.filter((lesson) => isDone(lesson.id)).length;
          return (
            <li
              key={track.id}
              className={cn("flex items-center gap-3 rounded-2xl border p-3 transition", earned ? "border-navy bg-white shadow-soft" : "border-line bg-white/60")}
            >
              <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", earned ? "bg-navy text-white" : "bg-tint-sand text-subtle")}>
                <Award className="size-5" />
              </span>
              <span className="min-w-0">
                <span className={cn("block truncate text-sm font-semibold", earned ? "text-ink" : "text-muted")}>{track.badge}</span>
                <span className="block text-xs text-subtle">{earned ? "Earned" : `${count} of ${track.lessons.length}`}</span>
              </span>
            </li>
          );
        })}
      </ul>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Segmented
          data-tour="academy-views"
          value={view}
          onChange={setView}
          options={[
            { value: "path", label: "Learning path", count: allLessons.length },
            { value: "library", label: "Prompt library", count: prompts.length },
          ]}
        />
        {view === "library" && (
          <label className="relative block sm:w-72">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-subtle" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search prompts"
              aria-label="Search prompts"
              className="h-11 w-full rounded-full border border-line bg-white pl-11 pr-4 text-[15px] focus:border-navy-600 focus:outline-none focus:ring-4 focus:ring-navy-600/10"
            />
          </label>
        )}
      </div>

      {view === "path" ? (
        <div className="mt-3 space-y-3">
          {tracks.map((track, index) => {
            const Icon = trackIcons[track.icon];
            const trackDone = track.lessons.filter((lesson) => isDone(lesson.id)).length;
            return (
              <Card key={track.id} data-tour={index === 0 ? "academy-path" : undefined} className="overflow-hidden">
                <div className={cn("flex items-center gap-4 p-5 sm:p-6", track.tint)}>
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white text-navy shadow-soft">
                    <Icon className="size-6" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/55">Track {index + 1}</p>
                    <h2 className="text-xl font-semibold tracking-tight text-ink">{track.title}</h2>
                    <p className="mt-0.5 text-sm text-ink/70">{track.blurb}</p>
                  </div>
                  <div className="hidden w-32 shrink-0 sm:block">
                    <p className="mb-1.5 text-right text-xs font-semibold tabular-nums text-ink/70">
                      {trackDone}/{track.lessons.length}
                    </p>
                    <div
                      role="meter"
                      aria-label={`${track.title} progress`}
                      aria-valuemin={0}
                      aria-valuemax={track.lessons.length}
                      aria-valuenow={trackDone}
                      className="h-1.5 overflow-hidden rounded-full bg-ink/10"
                    >
                      <div className="h-full rounded-full bg-navy transition-[width] duration-700" style={{ width: `${(trackDone / track.lessons.length) * 100}%` }} />
                    </div>
                  </div>
                </div>

                {/* The path: numbered stops joined by a line */}
                <ol className="relative px-5 py-3 sm:px-6">
                  <span aria-hidden className="absolute bottom-9 left-[2.15rem] top-9 w-0.5 bg-line sm:left-[2.4rem]" />
                  {track.lessons.map((lesson, i) => {
                    const complete = isDone(lesson.id);
                    const current = next?.id === lesson.id;
                    return (
                      <li key={lesson.id}>
                        <Link
                          href={`/hub/academy/${lesson.id}`}
                          className="group relative flex items-center gap-4 rounded-2xl py-3 pr-2 transition hover:bg-paper/70"
                        >
                          <span
                            className={cn(
                              "relative z-10 grid size-8 shrink-0 place-items-center rounded-full border-2 text-xs font-bold transition",
                              complete ? "border-navy bg-navy text-white" : current ? "border-brand bg-white text-brand" : "border-line bg-white text-subtle",
                            )}
                          >
                            {complete ? <Check className="size-4" strokeWidth={3} /> : i + 1}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-center gap-2">
                              <span className={cn("font-semibold", complete ? "text-muted" : "text-ink")}>{lesson.title}</span>
                              {current && <Chip className="bg-brand text-white">Up next</Chip>}
                              {lesson.practice && <Chip className="bg-tint-blue text-navy">Practice inside</Chip>}
                            </span>
                            <span className="block truncate text-sm text-muted">{lesson.goal}</span>
                          </span>
                          <span className="hidden shrink-0 rounded-full bg-tint-sand px-2.5 py-1 text-xs font-semibold text-ink/70 md:block">
                            {lesson.tool}
                          </span>
                          <span className="flex shrink-0 items-center gap-1 text-xs tabular-nums text-subtle">
                            <Clock className="size-3.5" />
                            {lesson.minutes}m
                          </span>
                          <ArrowRight className="size-4 shrink-0 text-subtle transition group-hover:translate-x-0.5 group-hover:text-ink" />
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              </Card>
            );
          })}
        </div>
      ) : (
        <ul className="mt-3 grid gap-3 lg:grid-cols-2">
          {shownPrompts.map((lesson) => (
            <li key={lesson.id}>
              <Card className="flex h-full flex-col p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold text-ink">{lesson.prompt!.label}</h2>
                    <Link href={`/hub/academy/${lesson.id}`} className="text-sm text-muted underline decoration-line underline-offset-4 hover:text-ink">
                      From: {lesson.title}
                    </Link>
                  </div>
                  <Chip className={cn(lesson.track.tint, "text-ink/80")}>{lesson.tool}</Chip>
                </div>
                <pre className="mt-4 max-h-44 flex-1 overflow-auto whitespace-pre-wrap rounded-2xl bg-paper p-4 font-mono text-xs leading-relaxed text-ink/80">
                  {lesson.prompt!.text}
                </pre>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <CopyButton text={lesson.prompt!.text} label="Copy prompt" />
                  <span className="text-xs text-subtle">then open</span>
                  {ASSISTANTS.map((assistant) => (
                    <a key={assistant.name} href={assistant.url} target="_blank" rel="noopener noreferrer" className={btn("soft", "h-9 px-3")}>
                      {assistant.name}
                    </a>
                  ))}
                </div>
              </Card>
            </li>
          ))}
          {shownPrompts.length === 0 && <li className="rounded-3xl border border-dashed border-line p-10 text-center text-sm text-muted lg:col-span-2">No prompts match that search.</li>}
        </ul>
      )}
    </>
  );
}

function ProgressRing({ pct }: { pct: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 84 84" role="img" aria-label={`${pct}% complete`} className="size-24 shrink-0">
      <circle cx="42" cy="42" r={r} fill="none" stroke="rgb(255 255 255 / 0.15)" strokeWidth="7" />
      <circle
        cx="42"
        cy="42"
        r={r}
        fill="none"
        stroke="#fff"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c - (pct / 100) * c}
        transform="rotate(-90 42 42)"
        className="transition-[stroke-dashoffset] duration-700"
      />
      <text x="42" y="47" textAnchor="middle" fontSize="16" fontWeight="700" fill="#fff" style={{ fontFamily: "var(--font-jakarta), system-ui, sans-serif" }}>
        {pct}%
      </text>
    </svg>
  );
}
