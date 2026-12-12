import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bookmark,
  Check,
  Circle,
  ClipboardCheck,
  Clock,
  FlaskConical,
  FolderKanban,
  Layers,
  NotebookPen,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress, ProgressRing } from "@/components/ui/data-display";
import { PageContainer, SectionLabel, Stat } from "@/components/common";
import { course, courseStats, stages, modulesForStage, project } from "@/lib/content/loaders";
import { continueLesson, learningProgress } from "@/lib/progress";
import { useAcademy } from "@/lib/store/academy-store";
import { formatDuration, relativeTime } from "@/lib/utils";
import type { ActivityKind } from "@/types/academy";

const activityIcon: Record<ActivityKind, React.ElementType> = {
  "lesson-completed": Check,
  "lesson-reopened": BookOpen,
  "bookmark-added": Bookmark,
  "note-saved": NotebookPen,
  "assessment-passed": ClipboardCheck,
  "assessment-attempted": ClipboardCheck,
  "milestone-updated": FolderKanban,
  "adr-saved": Layers,
  "lab-updated": FlaskConical,
};

function statusLabel(status: string) {
  return status.replace(/-/g, " ");
}

export function DashboardPage() {
  const { state } = useAcademy();
  const progress = learningProgress(state);
  const next = continueLesson(state);
  const stats = courseStats();
  const currentLesson = progress.currentLesson;
  const currentModule = currentLesson?.module;
  const milestones = project?.milestones ?? [];
  const nextMilestones = milestones
    .filter((milestone) => (state.milestones[milestone.id] ?? "not-started") !== "complete")
    .slice(0, 3);

  return (
    <PageContainer>
      <section className="hero-panel mb-9 p-6 sm:p-8">
        <div className="max-w-3xl">
          <p className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-accent/20 bg-accent-soft/60 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-accent-strong">
            <Sparkles className="h-3 w-3" />
            Welcome back
          </p>
          <h1 className="text-[2rem] font-semibold leading-[1.08] tracking-[-0.03em] text-foreground sm:text-[2.55rem]">
            Your journey to becoming a production-ready backend engineer.
          </h1>
          <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-muted-foreground">
            A project-based curriculum in Laravel, PHP and backend engineering. You are building{" "}
            <span className="font-medium text-foreground">RetailOS</span>, a multi-tenant inventory
            and procurement platform, one production concern at a time.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-accent" /> {stages.length} stages
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FolderKanban className="h-3.5 w-3.5 text-accent" /> Project-based
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Target className="h-3.5 w-3.5 text-accent" /> Local-first progress
            </span>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_310px]">
        <div className="min-w-0 space-y-6">
          {next ? (
            <section className="surface-card overflow-hidden">
              <div className="flex items-center justify-between border-b border-border bg-surface-2/40 px-5 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                  Continue learning
                </p>
                <Badge variant="accent">Stage {currentLesson?.stage.number} of 6</Badge>
              </div>
              <div className="p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
                    {currentModule?.code}
                  </span>
                  <span className="text-muted-foreground/40">·</span>
                  <span className="text-[11px] text-muted-foreground">{currentModule?.title}</span>
                </div>
                <h2 className="mt-2 text-[1.35rem] font-semibold leading-snug tracking-[-0.02em] text-foreground">
                  {next.lesson.title}
                </h2>
                <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
                  {next.lesson.summary}
                </p>

                <div className="mt-5 flex items-center gap-3">
                  <Progress value={progress.coursePercent} className="max-w-[260px]" />
                  <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                    {Math.round(progress.coursePercent)}%
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {progress.lessonsCompleted} of {progress.lessonsAvailable} authored lessons
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <Button size="sm" asChild>
                    <Link to={next.href}>
                      Continue lesson <ArrowRight />
                    </Link>
                  </Button>
                  <Button size="sm" variant="outline" asChild>
                    <Link to={`/learn/${next.lesson.stage.slug}/${next.lesson.module.slug}`}>
                      Module overview
                    </Link>
                  </Button>
                  <span className="ml-auto inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" />
                    {formatDuration(next.lesson.durationMinutes)}
                  </span>
                </div>
              </div>
            </section>
          ) : null}

          <section>
            <SectionLabel
              action={
                <Link
                  to="/roadmap"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  Full roadmap <ArrowUpRight className="h-3 w-3" />
                </Link>
              }
            >
              Learning roadmap
            </SectionLabel>
            <div className="surface-card divide-y divide-border overflow-hidden">
              {progress.stageProgress.map(({ stage, completed, available, percent }) => {
                const stageModules = modulesForStage(stage.slug);
                return (
                  <Link
                    key={stage.slug}
                    to={`/roadmap#stage-${stage.number}`}
                    className="group flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-surface-2/50"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-surface-2 font-mono text-[11px] font-semibold text-muted-foreground">
                      {String(stage.number).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-baseline gap-x-2">
                        <span className="text-[13px] font-medium text-foreground">{stage.title}</span>
                        <span className="text-[10.5px] text-muted-foreground">
                          {stageModules.length} modules
                        </span>
                      </span>
                      <span className="mt-0.5 block truncate text-[11.5px] text-muted-foreground">
                        {stage.tagline}
                      </span>
                    </span>
                    <span className="hidden w-28 items-center gap-2 sm:flex">
                      <Progress value={percent ?? 0} className="h-1" />
                      <span className="w-8 text-right font-mono text-[10px] tabular-nums text-muted-foreground">
                        {percent === null ? "—" : `${Math.round(percent)}%`}
                      </span>
                    </span>
                    <span className="hidden font-mono text-[10px] text-muted-foreground/70 md:inline">
                      {completed}/{available}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                  </Link>
                );
              })}
            </div>
          </section>

          <section>
            <SectionLabel
              action={
                <Link
                  to="/project"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  Project tracker <ArrowUpRight className="h-3 w-3" />
                </Link>
              }
            >
              Current project
            </SectionLabel>
            <div className="surface-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-2 text-[15px] font-semibold text-foreground">
                    <FolderKanban className="h-4 w-4 text-accent" />
                    RetailOS
                  </p>
                  <p className="mt-1 text-[12px] text-muted-foreground">{project?.tagline}</p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-[12px] tabular-nums text-foreground">
                    {progress.milestonesCompleted}/{progress.milestonesTotal}
                  </p>
                  <p className="text-[9.5px] uppercase tracking-[0.12em] text-muted-foreground">
                    milestones
                  </p>
                </div>
              </div>
              <Progress
                value={
                  progress.milestonesTotal === 0
                    ? 0
                    : (progress.milestonesCompleted / progress.milestonesTotal) * 100
                }
                className="mt-4"
              />
              <ul className="mt-4 space-y-2">
                {nextMilestones.length > 0 ? (
                  nextMilestones.map((milestone) => {
                    const status = state.milestones[milestone.id] ?? "not-started";
                    return (
                      <li
                        key={milestone.id}
                        className="flex items-center gap-2.5 rounded-md border border-border/70 px-3 py-2"
                      >
                        {status === "in-progress" ? (
                          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                        ) : (
                          <Circle className="h-2.5 w-2.5 text-muted-foreground/40" />
                        )}
                        <span className="min-w-0 flex-1 truncate text-[12px] text-foreground-muted">
                          {milestone.title}
                        </span>
                        <span className="font-mono text-[9.5px] uppercase tracking-wide text-muted-foreground/80">
                          {statusLabel(status)}
                        </span>
                      </li>
                    );
                  })
                ) : (
                  <li className="flex items-center gap-2 text-[12px] text-success">
                    <Check className="h-3.5 w-3.5" /> All milestones complete
                  </li>
                )}
              </ul>
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="surface-card p-5">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                Learning statistics
              </p>
              <ProgressRing value={progress.coursePercent} size={26} />
            </div>
            <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5">
              <Stat
                value={
                  <>
                    {progress.lessonsCompleted}
                    <span className="text-[0.75rem] font-normal text-muted-foreground">
                      /{progress.lessonsAvailable}
                    </span>
                  </>
                }
                label="Lessons"
                detail="authored lessons complete"
              />
              <Stat
                value={
                  <>
                    {progress.modulesCompleted}
                    <span className="text-[0.75rem] font-normal text-muted-foreground">
                      /{progress.modulesAvailable}
                    </span>
                  </>
                }
                label="Modules"
                detail={`${stats.availableModules} available now`}
              />
              <Stat
                value={`S${progress.currentStage?.number ?? 1}`}
                label="Current stage"
                detail={progress.currentStage?.shortTitle}
              />
              <Stat
                value={progress.averageScore === null ? "—" : `${progress.averageScore}%`}
                label="Assessments"
                detail="best scores"
              />
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
              <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <Target className="h-3.5 w-3.5" />
                RetailOS milestones
              </span>
              <span className="font-mono text-[11px] tabular-nums text-foreground">
                {progress.milestonesCompleted}/{progress.milestonesTotal}
              </span>
            </div>
          </section>

          <section className="surface-card overflow-hidden">
            <div className="border-b border-border px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                Recent activity
              </p>
            </div>
            {state.activity.length > 0 ? (
              <ul className="divide-y divide-border">
                {state.activity.slice(0, 6).map((event) => {
                  const Icon = activityIcon[event.kind] ?? Sparkles;
                  return (
                    <li key={event.id}>
                      <Link
                        to={event.href ?? "#"}
                        className="flex items-start gap-2.5 px-4 py-2.5 transition-colors hover:bg-surface-2/50"
                      >
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-border bg-surface-2 text-muted-foreground">
                          <Icon className="h-2.5 w-2.5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[11.5px] leading-snug text-foreground-muted">
                            {event.label}
                          </span>
                          <span className="mt-0.5 block text-[9.5px] text-muted-foreground/70">
                            {relativeTime(event.at)}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="px-4 py-8 text-center">
                <p className="text-[12px] text-muted-foreground">No activity yet.</p>
                <p className="mt-1 text-[11px] text-muted-foreground/80">
                  Complete a lesson to start your history.
                </p>
              </div>
            )}
          </section>

          <section className="rounded-lg border border-border bg-surface-2/40 p-4">
            <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              <TrendingUp className="h-3.5 w-3.5 text-accent" />
              Where to go next
            </p>
            <div className="mt-2 space-y-1.5">
              <Link
                to="/labs"
                className="group flex items-center justify-between rounded px-1 py-1 text-[12px] text-foreground-muted transition-colors hover:text-foreground"
              >
                Practice with a lab
                <ArrowRight className="h-3 w-3 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/assessments"
                className="group flex items-center justify-between rounded px-1 py-1 text-[12px] text-foreground-muted transition-colors hover:text-foreground"
              >
                Test your understanding
                <ArrowRight className="h-3 w-3 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/reference/php"
                className="group flex items-center justify-between rounded px-1 py-1 text-[12px] text-foreground-muted transition-colors hover:text-foreground"
              >
                Review the PHP handbook
                <ArrowRight className="h-3 w-3 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </section>
        </aside>
      </div>

      <p className="mt-10 text-[11px] text-muted-foreground/70">
        {course.projectName} · {stages.length} stages · {stats.lessons} lessons specified ·{" "}
        {stats.referenceEntries} reference entries
      </p>
    </PageContainer>
  );
}
