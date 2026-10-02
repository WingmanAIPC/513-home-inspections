"use client";

import Link from "next/link";
import { ArrowRight, Check, Clock, GraduationCap } from "lucide-react";
import { Meter } from "@/components/hub/charts";
import { useHubState } from "@/components/hub/shell";
import { btn, Card, PageHeader } from "@/components/hub/ui";
import { allLessons, tracks } from "@/lib/hub/academy";
import { cn } from "@/lib/utils";

export default function AcademyPage() {
  const { lessonsDone } = useHubState();
  const done = allLessons.filter((lesson) => lessonsDone.includes(lesson.id)).length;
  const next = allLessons.find((lesson) => !lessonsDone.includes(lesson.id));
  const minutesLeft = allLessons
    .filter((lesson) => !lessonsDone.includes(lesson.id))
    .reduce((sum, lesson) => sum + lesson.minutes, 0);

  return (
    <>
      <PageHeader title="AI Academy" lead="Short lessons on the hub and the AI tools you already own. Learn one, use it the same day." />

      <div className="relative overflow-hidden rounded-3xl bg-ink p-6 text-white sm:p-8">
        <div
          aria-hidden
          className="absolute -right-20 -top-28 size-80 rounded-full bg-[radial-gradient(closest-side,rgb(200_55_45/0.5),transparent)]"
        />
        <div className="relative grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-white/60">
              <GraduationCap className="size-4" />
              Your progress
            </p>
            <p className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
              {done} <span className="text-white/45">of {allLessons.length} lessons</span>
            </p>
            <div className="mt-5 h-2 max-w-md overflow-hidden rounded-full bg-white/15">
              <div className="h-full rounded-full bg-white transition-[width] duration-700" style={{ width: `${(done / allLessons.length) * 100}%` }} />
            </div>
            <p className="mt-3 text-sm text-white/60">
              {next ? `About ${minutesLeft} minutes of lessons left.` : "Every lesson complete. Well done."}
            </p>
          </div>
          {next && (
            <Link href={`/hub/academy/${next.id}`} className={btn("brand", "h-12 px-6")}>
              {done === 0 ? "Start the first lesson" : "Continue"}
              <ArrowRight className="size-4" />
            </Link>
          )}
        </div>
      </div>

      <div className="mt-3 space-y-3">
        {tracks.map((track, index) => {
          const trackDone = track.lessons.filter((lesson) => lessonsDone.includes(lesson.id)).length;
          return (
            <Card key={track.id} className="overflow-hidden">
              <div className={cn("flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6", track.tint)}>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/55">Track {index + 1}</p>
                  <h2 className="mt-1 text-xl font-semibold tracking-tight text-ink">{track.title}</h2>
                  <p className="mt-1 text-sm text-ink/70">{track.blurb}</p>
                </div>
                <div className="w-full sm:w-40">
                  <p className="mb-1.5 text-right text-xs font-semibold tabular-nums text-ink/70">
                    {trackDone}/{track.lessons.length}
                  </p>
                  <Meter value={trackDone} max={track.lessons.length} label={`${track.title} progress`} />
                </div>
              </div>
              <ol className="divide-y divide-line">
                {track.lessons.map((lesson) => {
                  const complete = lessonsDone.includes(lesson.id);
                  return (
                    <li key={lesson.id}>
                      <Link href={`/hub/academy/${lesson.id}`} className="group flex items-center gap-4 px-5 py-4 transition hover:bg-paper/70 sm:px-6">
                        <span
                          className={cn(
                            "grid size-7 shrink-0 place-items-center rounded-full border-2",
                            complete ? "border-ink bg-ink text-white" : "border-line text-transparent",
                          )}
                        >
                          <Check className="size-3.5" strokeWidth={3} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className={cn("block font-semibold", complete ? "text-muted" : "text-ink")}>{lesson.title}</span>
                          <span className="block truncate text-sm text-muted">{lesson.goal}</span>
                        </span>
                        <span className="hidden shrink-0 rounded-full bg-tint-sand px-2.5 py-1 text-xs font-semibold text-ink/70 sm:block">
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
    </>
  );
}
