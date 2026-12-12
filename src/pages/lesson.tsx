import { Suspense, lazy, useEffect, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { Construction, FileQuestion } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/common";
import {
  LearningObjectives,
  LessonFooter,
  LessonHeader,
  LessonProgressBar,
  LessonRail,
  LessonSkeleton,
} from "@/components/lesson/lesson-ui";
import { useCodeEnhancement } from "@/components/mdx/code-enhancer";
import { useAcademy } from "@/lib/store/academy-store";
import { getLesson, lessonHref } from "@/lib/content/loaders";
import { useReadingProgress, useTableOfContents } from "@/lib/use-reading";
import { NotFoundPage } from "@/pages/not-found";

export function LessonPage() {
  const { stageSlug = "", moduleSlug = "", lessonSlug = "" } = useParams();
  const lesson = getLesson(stageSlug, moduleSlug, lessonSlug);
  const { state, actions } = useAcademy();
  const contentRef = useRef<HTMLDivElement>(null);
  const reading = useReadingProgress(lesson?.id ?? lessonSlug);
  const { headings, activeId } = useTableOfContents(contentRef, lesson?.id ?? lessonSlug);

  useCodeEnhancement(contentRef, lesson?.id ?? lessonSlug);

  const lessonId = lesson?.id;

  useEffect(() => {
    if (lessonId) actions.setCurrentLesson(lessonId);
  }, [lessonId, actions]);

  useEffect(() => {
    if (!lessonId) return;
    const rounded = Math.round(reading / 5) * 5;
    if (rounded < 5) return;
    const previous = state.reading[lessonId] ?? 0;
    if (rounded <= previous) return;
    const timeout = window.setTimeout(() => actions.setReading(lessonId, rounded), 800);
    return () => window.clearTimeout(timeout);
  }, [reading, lessonId, state.reading, actions]);

  if (!lesson) return <NotFoundPage />;

  const href = lessonHref(lesson.module, lesson);
  const Body = lesson.body;

  return (
    <>
      <LessonProgressBar value={reading} />
      <div className="mx-auto flex w-full max-w-[1240px] gap-10 px-5 py-8 sm:px-8 lg:px-10">
        <article className="min-w-0 flex-1 pb-16">
          <LessonHeader
            lesson={lesson}
            href={href}
            crumbs={[
              { label: "Roadmap", href: "/roadmap" },
              { label: `Stage ${lesson.stage.number}`, href: `/roadmap#stage-${lesson.stage.number}` },
              { label: lesson.module.title, href: `/learn/${lesson.stage.slug}/${lesson.module.slug}` },
              { label: lesson.title },
            ]}
          />

          <div className="mt-8">
            <LearningObjectives objectives={lesson.objectives} />
          </div>

          {lesson.status === "outline" ? (
            <div className="mt-8 rounded-lg border border-border bg-surface p-6">
              <Badge variant="muted">Outline lesson</Badge>
              <h2 className="mt-3 flex items-center gap-2 text-[1.1rem] font-semibold text-foreground">
                <Construction className="h-4 w-4 text-accent" /> This lesson body is still being written
              </h2>
              <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-muted-foreground">
                The curriculum specification for this lesson is complete — objectives, topics and
                outcomes are fixed. The full body, code walkthroughs and exercises will be published
                in a later release. Modules 01–10 are fully authored today.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-md border border-border bg-surface-2/50 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">
                    What you will learn
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {lesson.objectives.map((objective) => (
                      <li key={objective} className="text-[12px] leading-relaxed text-foreground-muted">
                        • {objective}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-md border border-border bg-surface-2/50 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">
                    Topics covered
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {(lesson.topics ?? lesson.relatedConcepts ?? []).map((topic) => (
                      <span
                        key={topic}
                        className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[9.5px] text-muted-foreground"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button size="sm" asChild>
                  <Link to={`/learn/${lesson.stage.slug}/${lesson.module.slug}`}>
                    Back to module overview
                  </Link>
                </Button>
                <Button size="sm" variant="outline" asChild>
                  <Link to="/learn/advanced-architecture/domain-architecture/solid">
                    Study Module 10 instead
                  </Link>
                </Button>
              </div>
            </div>
          ) : Body ? (
            <div ref={contentRef} className="prose-academy mt-9">
              <Suspense fallback={<LessonSkeleton />}>
                <Body />
              </Suspense>
            </div>
          ) : (
            <div className="mt-9 rounded-lg border border-dashed border-border p-8 text-center">
              <FileQuestion className="mx-auto h-5 w-5 text-muted-foreground" />
              <p className="mt-2 text-[13px] text-muted-foreground">
                The lesson body could not be loaded.
              </p>
            </div>
          )}

          <LessonFooter lesson={lesson} href={href} />
        </article>

        <LessonRail
          lesson={lesson}
          headings={headings}
          activeId={activeId}
          readingProgress={Math.max(reading, state.reading[lesson.id] ?? 0)}
        />
      </div>
    </>
  );
}
