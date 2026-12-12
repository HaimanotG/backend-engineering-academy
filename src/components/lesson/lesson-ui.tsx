import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  NotebookPen,
  Target,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/data-display";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/overlay";
import { Textarea } from "@/components/ui/input";
import { Breadcrumbs, type Crumb } from "@/components/common";
import type { Lesson } from "@/types/academy";
import { formatDuration } from "@/lib/utils";
import { isBookmarked, noteForLesson, useAcademy } from "@/lib/store/academy-store";
import type { TocHeading } from "@/lib/use-reading";

export function LessonProgressBar({ value }: { value: number }) {
  return (
    <div className="fixed inset-x-0 top-14 z-30 h-0.5 bg-transparent">
      <div
        className="h-full bg-accent transition-[width] duration-150 ease-out"
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

export function LessonHeader({
  lesson,
  crumbs,
  href,
}: {
  lesson: Lesson;
  crumbs: Crumb[];
  href: string;
}) {
  const { state, actions } = useAcademy();
  const bookmarked = isBookmarked(state, lesson.id, "lesson");
  const complete = state.completedLessons.includes(lesson.id);

  return (
    <header>
      <Breadcrumbs items={crumbs} />
      <div className="mt-4 flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="accent">{lesson.module.code}</Badge>
          <Badge variant="outline">{lesson.stage.shortTitle}</Badge>
          {lesson.type === "lab" ? <Badge variant="info">Practical lab</Badge> : null}
          {lesson.status === "outline" ? <Badge variant="muted">Outline</Badge> : null}
        </div>
        <div>
          <h1 className="max-w-[22ch] text-[1.85rem] font-semibold leading-[1.12] tracking-[-0.03em] text-foreground sm:text-[2.25rem]">
            {lesson.title}
          </h1>
          <p className="mt-3 max-w-[62ch] text-[14.5px] leading-relaxed text-muted-foreground">
            {lesson.summary}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11.5px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            {formatDuration(lesson.durationMinutes)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5" />
            {lesson.module.title}
          </span>
          {complete ? (
            <span className="inline-flex items-center gap-1.5 text-success">
              <CheckCircle2 className="h-3.5 w-3.5" /> Completed
            </span>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
          <Button
            variant={complete ? "secondary" : "default"}
            size="sm"
            onClick={() =>
              actions.toggleLessonComplete({
                id: lesson.id,
                title: lesson.title,
                href,
              })
            }
          >
            {complete ? <CheckCircle2 /> : <Check />}
            {complete ? "Completed" : "Mark complete"}
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link to={`/learn/${lesson.stage.slug}/${lesson.module.slug}`}>
              Module overview
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              const added = actions.toggleBookmark({
                refType: "lesson",
                refId: lesson.id,
                title: lesson.title,
                subtitle: `${lesson.module.code} · ${lesson.stage.shortTitle}`,
                url: href,
              });
              toast(added ? "Bookmarked" : "Bookmark removed", { duration: 1800 });
            }}
          >
            {bookmarked ? <BookmarkCheck className="text-accent" /> : <Bookmark />}
            {bookmarked ? "Bookmarked" : "Bookmark"}
          </Button>
          <NotesSheet lesson={lesson} />
        </div>
      </div>
    </header>
  );
}

export function LearningObjectives({ objectives }: { objectives: string[] }) {
  return (
    <section className="my-8 rounded-lg border border-border bg-surface">
      <div className="flex items-center gap-2 border-b border-border bg-surface-2/50 px-4 py-2.5">
        <Target className="h-3.5 w-3.5 text-accent" />
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Learning objectives
        </p>
      </div>
      <ul className="grid gap-2 px-4 py-3.5 sm:grid-cols-2">
        {objectives.map((objective) => (
          <li key={objective} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-foreground-muted">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
            {objective}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function LessonRail({
  lesson,
  headings,
  activeId,
  readingProgress,
}: {
  lesson: Lesson;
  headings: TocHeading[];
  activeId: string;
  readingProgress: number;
}) {
  return (
    <aside className="hidden w-[228px] shrink-0 xl:block">
      <div className="sticky top-[4.75rem] space-y-6 pb-10">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              Reading progress
            </p>
            <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
              {Math.round(readingProgress)}%
            </span>
          </div>
          <Progress value={readingProgress} className="h-1" />
        </div>

        {headings.length > 0 ? (
          <div>
            <p className="mb-2 text-[9.5px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              On this page
            </p>
            <ul className="space-y-px border-l border-border">
              {headings.map((heading) => (
                <li key={heading.id}>
                  <a
                    href={`#${heading.id}`}
                    className={`-ml-px block border-l py-1 text-[11.5px] leading-snug transition-colors ${
                      heading.level === 3 ? "pl-6" : "pl-3"
                    } ${
                      activeId === heading.id
                        ? "border-accent text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {heading.text}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div>
          <p className="mb-2 text-[9.5px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
            Objectives
          </p>
          <ul className="space-y-2">
            {lesson.objectives.slice(0, 5).map((objective) => (
              <li key={objective} className="flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent/70" />
                {objective}
              </li>
            ))}
          </ul>
        </div>

        {lesson.relatedConcepts && lesson.relatedConcepts.length > 0 ? (
          <div>
            <p className="mb-2 text-[9.5px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              Related concepts
            </p>
            <div className="flex flex-wrap gap-1">
              {lesson.relatedConcepts.map((concept) => (
                <span
                  key={concept}
                  className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[9.5px] text-muted-foreground"
                >
                  {concept}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        {lesson.references && lesson.references.length > 0 ? (
          <div>
            <p className="mb-2 text-[9.5px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              References
            </p>
            <ul className="space-y-1.5">
              {lesson.references.map((reference) => (
                <li key={reference.url}>
                  <a
                    href={reference.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-start gap-1.5 text-[11px] leading-snug text-muted-foreground transition-colors hover:text-link"
                  >
                    {reference.label}
                    <ExternalLink className="mt-0.5 h-2.5 w-2.5 shrink-0 opacity-50" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </aside>
  );
}

export function LessonFooter({
  lesson,
  href,
  nextHref,
}: {
  lesson: Lesson;
  href: string;
  nextHref?: string;
}) {
  const { state, actions } = useAcademy();
  const navigate = useNavigate();
  const complete = state.completedLessons.includes(lesson.id);

  const completeAndContinue = () => {
    if (!complete) {
      actions.toggleLessonComplete({ id: lesson.id, title: lesson.title, href });
      toast.success("Lesson completed", { duration: 1800 });
    }
    if (nextHref) navigate(nextHref);
    else navigate(`/learn/${lesson.stage.slug}/${lesson.module.slug}`);
  };

  return (
    <div className="mt-12 border-t border-border pt-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[12px] font-medium text-foreground">
            {complete ? "You have completed this lesson." : "Finished reading?"}
          </p>
          <p className="mt-0.5 text-[11.5px] text-muted-foreground">
            {complete
              ? "Continue to the next lesson or review the module."
              : "Mark it complete to keep your progress accurate."}
          </p>
        </div>
        <Button onClick={completeAndContinue} size="sm">
          {complete ? "Continue" : "Mark complete & continue"}
          <ArrowRight />
        </Button>
      </div>

      <nav className="mt-8 grid gap-3 sm:grid-cols-2">
        {lesson.prev ? (
          <Link
            to={lesson.prev.href}
            className="group rounded-lg border border-border bg-surface p-3.5 transition-colors hover:border-border-strong hover:bg-surface-2/50"
          >
            <span className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
              <ArrowLeft className="h-3 w-3 transition-transform group-hover:-translate-x-0.5" />
              Previous
            </span>
            <span className="mt-1 block text-[12.5px] font-medium text-foreground">
              {lesson.prev.title}
            </span>
            <span className="mt-0.5 block truncate text-[10.5px] text-muted-foreground">
              {lesson.prev.moduleTitle}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {lesson.next ? (
          <Link
            to={lesson.next.href}
            className="group rounded-lg border border-border bg-surface p-3.5 text-right transition-colors hover:border-border-strong hover:bg-surface-2/50"
          >
            <span className="flex items-center justify-end gap-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
              Next
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
            </span>
            <span className="mt-1 block text-[12.5px] font-medium text-foreground">
              {lesson.next.title}
            </span>
            <span className="mt-0.5 block truncate text-[10.5px] text-muted-foreground">
              {lesson.next.moduleTitle}
            </span>
          </Link>
        ) : null}
      </nav>
    </div>
  );
}

function NotesSheet({ lesson }: { lesson: Lesson }) {
  const { state, actions } = useAcademy();
  const note = noteForLesson(state, lesson.id);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(note?.content ?? "");
  const href = `/learn/${lesson.stage.slug}/${lesson.module.slug}/${lesson.slug}`;

  useEffect(() => {
    if (open) setValue(note?.content ?? "");
  }, [open, note?.content]);

  useEffect(() => {
    if (!open) return;
    const current = noteForLesson(state, lesson.id)?.content ?? "";
    if (value === current) return;
    const timeout = window.setTimeout(() => {
      actions.saveNote({
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        lessonUrl: href,
        content: value,
      });
    }, 900);
    return () => window.clearTimeout(timeout);
  }, [value, open, lesson.id, lesson.title, href, actions, state]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm">
          <NotebookPen />
          {note ? "My note" : "Add note"}
        </Button>
      </SheetTrigger>
      <SheetContent title="Personal note" description="Notes are stored in this browser.">
        <div className="border-b border-border px-4 py-4 pr-12">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Personal note
          </p>
          <p className="mt-1 line-clamp-2 text-[13px] font-medium text-foreground">
            {lesson.title}
          </p>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <Textarea
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="Write down the mental model, the API you want to remember, or the question you still have…"
            className="min-h-[280px] border-border/80 bg-surface text-[13.5px]"
            autoFocus
          />
          <p className="mt-2 text-[10.5px] text-muted-foreground">
            Autosaves locally. Notes are visible on the My Notes page.
          </p>
        </div>
        <div className="flex items-center justify-between border-t border-border p-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              actions.saveNote({
                lessonId: lesson.id,
                lessonTitle: lesson.title,
                lessonUrl: href,
                content: "",
              });
              setValue("");
              toast("Note deleted", { duration: 1600 });
            }}
            disabled={!note && !value}
          >
            Delete
          </Button>
          <Button
            size="sm"
            onClick={() => {
              actions.saveNote({
                lessonId: lesson.id,
                lessonTitle: lesson.title,
                lessonUrl: href,
                content: value,
              });
              toast.success("Note saved", { duration: 1600 });
            }}
          >
            Save note
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function LessonSkeleton() {
  return (
    <div className="space-y-4 py-6">
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="space-y-2">
          <div className="h-3 w-2/5 animate-pulse rounded bg-surface-2" />
          <div className="h-3 w-full animate-pulse rounded bg-surface-2" />
          <div className="h-3 w-11/12 animate-pulse rounded bg-surface-2" />
          <div className="h-3 w-4/5 animate-pulse rounded bg-surface-2" />
        </div>
      ))}
    </div>
  );
}
