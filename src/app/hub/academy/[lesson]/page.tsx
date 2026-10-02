"use client";

import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Clock, Lightbulb } from "lucide-react";
import { use } from "react";
import { useHubState } from "@/components/hub/shell";
import { btn, Button, Card, CopyButton } from "@/components/hub/ui";
import { allLessons, findLesson } from "@/lib/hub/academy";
import { hub } from "@/lib/hub/store";

export default function LessonPage({ params }: PageProps<"/hub/academy/[lesson]">) {
  const { lesson: id } = use(params);
  const { lessonsDone } = useHubState();
  const lesson = findLesson(id);
  if (!lesson) notFound();

  const index = allLessons.findIndex((item) => item.id === lesson.id);
  const next = allLessons[index + 1];
  const complete = lessonsDone.includes(lesson.id);

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/hub/academy" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft className="size-4" />
        AI Academy
      </Link>

      <div className={`mt-4 rounded-3xl p-6 sm:p-8 ${lesson.track.tint}`}>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/55">
          {lesson.track.title} · Lesson {index + 1} of {allLessons.length}
        </p>
        <h1 className="mt-3 text-balance text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{lesson.title}</h1>
        <p className="mt-3 text-lg leading-relaxed text-ink/75">{lesson.goal}</p>
        <p className="mt-5 flex flex-wrap items-center gap-2 text-xs font-semibold text-ink/70">
          <span className="flex items-center gap-1 rounded-full bg-white/70 px-3 py-1.5">
            <Clock className="size-3.5" />
            {lesson.minutes} minutes
          </span>
          <span className="rounded-full bg-white/70 px-3 py-1.5">{lesson.tool}</span>
        </p>
      </div>

      <Card className="mt-3 p-6 sm:p-8">
        <h2 className="font-semibold text-ink">Steps</h2>
        <ol className="mt-5 space-y-5">
          {lesson.steps.map((step, i) => (
            <li key={step} className="flex gap-4">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-sm font-semibold text-white">{i + 1}</span>
              <p className="pt-1 leading-relaxed text-ink/85">{step}</p>
            </li>
          ))}
        </ol>
      </Card>

      {lesson.prompt && (
        <Card className="mt-3 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold text-ink">{lesson.prompt.label}</h2>
            <CopyButton text={lesson.prompt.text} label="Copy prompt" />
          </div>
          <pre className="mt-4 whitespace-pre-wrap rounded-2xl bg-paper p-4 font-mono text-[13px] leading-relaxed text-ink/80">{lesson.prompt.text}</pre>
        </Card>
      )}

      {lesson.tip && (
        <div className="mt-3 flex gap-4 rounded-3xl bg-tint-peach p-6">
          <Lightbulb className="mt-0.5 size-5 shrink-0 text-[#8a4b12]" />
          <p className="leading-relaxed text-ink/85">{lesson.tip}</p>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center">
        {lesson.link && (
          <Link href={lesson.link.href} className={btn("outline", "h-12 px-5")}>
            {lesson.link.label}
          </Link>
        )}
        <Button variant={complete ? "soft" : "primary"} className="h-12 px-5 sm:ml-auto" onClick={() => hub.toggleLesson(lesson.id)}>
          <Check className="size-4" />
          {complete ? "Completed" : "Mark complete"}
        </Button>
        {next && (
          <Link href={`/hub/academy/${next.id}`} className={btn(complete ? "primary" : "outline", "h-12 px-5")}>
            Next lesson
            <ArrowRight className="size-4" />
          </Link>
        )}
      </div>
    </div>
  );
}
