import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  Clock,
  ClipboardCheck,
  FlaskConical,
  FolderKanban,
  GraduationCap,
  Layers,
  Target,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/data-display";
import { Breadcrumbs, PageContainer, SectionLabel, StatusNote } from "@/components/common";
import {
  assessmentForModule,
  getModule,
  getStage,
  labsForModule,
  lessonHref,
  moduleHref,
  modulesForStage,
} from "@/lib/content/loaders";
import { courseMilestones } from "@/lib/content/loaders";
import { moduleStats } from "@/lib/progress";
import { isBookmarked, useAcademy } from "@/lib/store/academy-store";
import { formatDuration, formatHours, formatPercent } from "@/lib/utils";
import { NotFoundPage } from "@/pages/not-found";

export function ModulePage() {
  const { stageSlug = "", moduleSlug = "" } = useParams();
  const module = getModule(moduleSlug);
  const stage = getStage(stageSlug);
  const { state, actions } = useAcademy();

  if (!module || !stage || module.stageSlug !== stage.slug) return <NotFoundPage />;

  const completed = new Set(state.completedLessons);
  const stats = moduleStats(module, completed);
  const labList = labsForModule(module.slug);
  const assessment = assessmentForModule(module);
  const milestones = courseMilestones.filter((milestone) => module.milestoneIds.includes(milestone.id));
  const siblings = modulesForStage(stage.slug);
  const index = siblings.findIndex((item) => item.slug === module.slug);
  const prev = siblings[index - 1];
  const next = siblings[index + 1];
  const bookmarked = isBookmarked(state, module.slug, "lesson");
  const firstAvailable = module.lessons.find((lesson) => lesson.status === "available");

  return (
    <PageContainer>
      <Breadcrumbs
        items={[
          { label: "Roadmap", href: "/roadmap" },
          { label: `Stage ${stage.number} — ${stage.shortTitle}`, href: `/roadmap#stage-${stage.number}` },
          { label: module.title },
        ]}
      />

      <header className="mt-5 mb-8 border-b border-border pb-7">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="accent">{module.code}</Badge>
          <Badge variant={module.status === "available" ? "success" : "muted"}>
            {module.status === "available" ? "Fully authored" : "Outline"}
          </Badge>
          <Badge variant="outline">Stage {stage.number}</Badge>
          <Badge variant="outline" className="capitalize">
            {module.level}
          </Badge>
        </div>
        <h1 className="mt-4 max-w-3xl text-[1.85rem] font-semibold leading-[1.13] tracking-[-0.03em] text-foreground sm:text-[2.2rem]">
          {module.title}
        </h1>
        <p className="mt-3 max-w-3xl text-[14px] leading-relaxed text-muted-foreground">
          {module.description}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5" /> {module.lessons.length} lessons
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" /> {formatHours(module.estimatedHours)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FlaskConical className="h-3.5 w-3.5" /> {labList.length} labs
          </span>
          <span className="inline-flex items-center gap-1.5">
            <GraduationCap className="h-3.5 w-3.5" /> {module.lessons.reduce((sum, l) => sum + l.durationMinutes, 0)} min reading
          </span>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {firstAvailable ? (
            <Button size="sm" asChild>
              <Link to={lessonHref(module, firstAvailable)}>
                Start module <ArrowRight />
              </Link>
            </Button>
          ) : (
            <Button size="sm" disabled>
              Lessons in development
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              const added = actions.toggleBookmark({
                refType: "lesson",
                refId: module.slug,
                title: module.title,
                subtitle: `${module.code} · ${stage.shortTitle}`,
                url: moduleHref(module),
              });
              toast(added ? "Module bookmarked" : "Bookmark removed", { duration: 1800 });
            }}
          >
            {bookmarked ? <BookmarkCheck className="text-accent" /> : <Bookmark />}
            {bookmarked ? "Bookmarked" : "Bookmark"}
          </Button>
          {stats.percent !== null ? (
            <span className="ml-auto flex items-center gap-2 text-[11px] text-muted-foreground">
              <Progress value={stats.percent} className="w-24" />
              {formatPercent(stats.percent)} complete
            </span>
          ) : null}
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-8">
          <section>
            <SectionLabel>Lessons</SectionLabel>
            <div className="surface-card divide-y divide-border overflow-hidden">
              {module.lessons.map((lesson, index) => {
                const done = completed.has(lesson.id);
                return (
                  <Link
                    key={lesson.id}
                    to={lessonHref(module, lesson)}
                    className="group flex items-start gap-3.5 px-4 py-4 transition-colors hover:bg-surface-2/40"
                  >
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border font-mono text-[10px] ${
                        done
                          ? "border-accent/40 bg-accent-soft/50 text-accent-strong"
                          : "border-border bg-surface-2 text-muted-foreground"
                      }`}
                    >
                      {done ? <Check className="h-3.5 w-3.5" /> : String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-[13.5px] font-medium text-foreground">
                          {lesson.title}
                        </span>
                        {lesson.type === "lab" ? <Badge variant="info">Lab</Badge> : null}
                        {lesson.status === "outline" ? <Badge variant="muted">Outline</Badge> : null}
                      </span>
                      <span className="mt-0.5 block text-[12px] leading-relaxed text-muted-foreground">
                        {lesson.summary}
                      </span>
                      <span className="mt-1.5 flex flex-wrap items-center gap-3 text-[10.5px] text-muted-foreground/80">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {formatDuration(lesson.durationMinutes)}
                        </span>
                        <span>{lesson.objectives.length} objectives</span>
                        {done ? (
                          <span className="inline-flex items-center gap-1 text-success">
                            <CheckCircle2 className="h-3 w-3" /> Complete
                          </span>
                        ) : null}
                      </span>
                    </span>
                    <ArrowRight className="mt-1.5 h-3.5 w-3.5 shrink-0 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                  </Link>
                );
              })}
            </div>
          </section>

          {labList.length > 0 ? (
            <section>
              <SectionLabel>Related practical labs</SectionLabel>
              <div className="grid gap-3 sm:grid-cols-2">
                {labList.map((lab) => (
                  <Link
                    key={lab.slug}
                    to={`/labs/${lab.slug}`}
                    className="surface-card group p-4 transition-colors hover:border-border-strong hover:bg-surface-2/30"
                  >
                    <div className="flex items-center gap-2">
                      <FlaskConical className="h-3.5 w-3.5 text-accent" />
                      <Badge variant="outline" className="capitalize">
                        {lab.difficulty}
                      </Badge>
                      <ArrowRight className="ml-auto h-3.5 w-3.5 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5" />
                    </div>
                    <p className="mt-2 text-[13px] font-medium text-foreground">{lab.title}</p>
                    <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-muted-foreground">
                      {lab.summary}
                    </p>
                    <p className="mt-2 font-mono text-[10px] text-muted-foreground/80">
                      {formatDuration(lab.estimatedMinutes)}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          <section>
            <SectionLabel>Objectives</SectionLabel>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {module.objectives.map((objective) => (
                <div
                  key={objective}
                  className="flex items-start gap-2.5 rounded-md border border-border bg-surface px-3 py-2.5 text-[12.5px] leading-relaxed text-foreground-muted"
                >
                  <Target className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                  {objective}
                </div>
              ))}
            </div>
          </section>

          <section>
            <SectionLabel>Topics</SectionLabel>
            <div className="flex flex-wrap gap-1.5">
              {module.topics.map((topic) => (
                <span
                  key={topic}
                  className="rounded-md border border-border bg-surface px-2 py-1 font-mono text-[10.5px] text-muted-foreground"
                >
                  {topic}
                </span>
              ))}
            </div>
          </section>

          <nav className="grid gap-3 border-t border-border pt-6 sm:grid-cols-2">
            {prev ? (
              <Link
                to={moduleHref(prev)}
                className="group rounded-lg border border-border bg-surface p-3.5 transition-colors hover:bg-surface-2/50"
              >
                <span className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  <ArrowLeft className="h-3 w-3 transition-transform group-hover:-translate-x-0.5" />
                  Previous module
                </span>
                <span className="mt-1 block text-[12.5px] font-medium text-foreground">{prev.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                to={moduleHref(next)}
                className="group rounded-lg border border-border bg-surface p-3.5 text-right transition-colors hover:bg-surface-2/50"
              >
                <span className="flex items-center justify-end gap-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  Next module
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="mt-1 block text-[12.5px] font-medium text-foreground">{next.title}</span>
              </Link>
            ) : null}
          </nav>
        </div>

        <aside className="space-y-5">
          <section className="surface-card p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Module details
            </p>
            <dl className="mt-3 space-y-2.5 text-[12px]">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-muted-foreground">Stage</dt>
                <dd className="text-right text-foreground-muted">
                  {stage.number} · {stage.shortTitle}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-muted-foreground">Level</dt>
                <dd className="capitalize text-foreground-muted">{module.level}</dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-muted-foreground">Estimated time</dt>
                <dd className="text-foreground-muted">{formatHours(module.estimatedHours)}</dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-muted-foreground">Lessons</dt>
                <dd className="text-foreground-muted">{module.lessons.length}</dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-muted-foreground">Available</dt>
                <dd className="text-foreground-muted">
                  {module.lessons.filter((lesson) => lesson.status === "available").length}
                </dd>
              </div>
            </dl>
          </section>

          <section className="surface-card p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Prerequisites
            </p>
            {module.prerequisites.length > 0 ? (
              <ul className="mt-2.5 space-y-1.5">
                {module.prerequisites.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[11.5px] leading-relaxed text-foreground-muted">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-[11.5px] text-muted-foreground">No prerequisites.</p>
            )}
          </section>

          {assessment ? (
            <section className="surface-card p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Module assessment
              </p>
              <p className="mt-2 flex items-center gap-2 text-[12.5px] font-medium text-foreground">
                <ClipboardCheck className="h-3.5 w-3.5 text-accent" />
                {assessment.title}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {assessment.status === "available"
                  ? `${assessment.questions.length} questions · pass at ${assessment.passScore}%`
                  : "Assessment blueprint in development"}
              </p>
              <Button variant="outline" size="sm" className="mt-3 w-full" asChild>
                <Link to={assessment.status === "available" ? `/assessments/${assessment.slug}` : "/assessments"}>
                  {assessment.status === "available" ? "Open assessment" : "View blueprint"}
                </Link>
              </Button>
            </section>
          ) : null}

          {milestones.length > 0 ? (
            <section className="surface-card p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Project milestones
              </p>
              <ul className="mt-2.5 space-y-2">
                {milestones.map((milestone) => (
                  <li key={milestone.id} className="flex items-start gap-2 text-[11.5px] text-foreground-muted">
                    <FolderKanban className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    <Link to="/project" className="hover:text-foreground">
                      {milestone.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {module.status === "outline" ? (
            <StatusNote title="Outline module" variant="development">
              Lesson bodies for this module are part of a later release. The specification,
              objectives and project connections are final.
            </StatusNote>
          ) : null}
        </aside>
      </div>
    </PageContainer>
  );
}
