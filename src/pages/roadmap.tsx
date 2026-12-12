import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, ClipboardCheck, Clock, FlaskConical, Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/data-display";
import { PageContainer, SectionLabel } from "@/components/common";
import {
  assessmentsForStage,
  course,
  courseStats,
  getAssessment,
  moduleHref,
  modulesForStage,
  stages,
} from "@/lib/content/loaders";
import { moduleStats, stageStats } from "@/lib/progress";
import { useAcademy } from "@/lib/store/academy-store";
import { formatHours, formatPercent } from "@/lib/utils";

export function RoadmapPage() {
  const { state } = useAcademy();
  const stats = courseStats();
  const completed = new Set(state.completedLessons);

  return (
    <PageContainer>
      <header className="mb-8 max-w-3xl">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-strong">
          Curriculum
        </p>
        <h1 className="text-[1.9rem] font-semibold leading-[1.12] tracking-[-0.03em] text-foreground sm:text-[2.2rem]">
          Course roadmap
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
          Six stages, {stats.modules} modules and {stats.lessons} specified lessons. Modules 01–10
          are fully authored; the rest of the curriculum is published as a detailed outline and
          expands over time. Progress only counts authored lessons, so the numbers stay honest.
        </p>
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[11.5px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5" /> {stats.stages} stages · {stats.modules} modules
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5" /> {stats.lessons} lessons
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FlaskConical className="h-3.5 w-3.5" /> {stats.labs} labs
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" /> ~{formatHours(stats.estimatedHours)} of guided study
          </span>
        </div>
      </header>

      <div className="surface-card mb-10 grid grid-cols-2 divide-x divide-y divide-border overflow-hidden sm:grid-cols-4 sm:divide-y-0">
        {[
          ["Fully authored", "Modules 01–10", "54 deep lessons"],
          ["Available lessons", String(stats.availableLessons), "counted in progress"],
          ["Practical labs", String(stats.labs), "independent challenges"],
          ["Reference entries", String(stats.referenceEntries), "across 4 handbooks"],
        ].map(([label, value, detail]) => (
          <div key={label} className="px-4 py-4">
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">
              {label}
            </p>
            <p className="mt-1.5 text-[16px] font-semibold text-foreground">{value}</p>
            <p className="mt-0.5 text-[10.5px] text-muted-foreground/80">{detail}</p>
          </div>
        ))}
      </div>

      <div className="space-y-12">
        {stages.map((stage) => {
          const stageInfo = stageStats(stage, state);
          const stageModules = modulesForStage(stage.slug);
          const stageAssessment = assessmentsForStage(stage.slug)[0];
          return (
            <section key={stage.slug} id={`stage-${stage.number}`} className="scroll-mt-20">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface font-mono text-[12px] font-semibold text-muted-foreground">
                    S{stage.number}
                  </span>
                  <div>
                    <h2 className="text-[1.25rem] font-semibold tracking-[-0.02em] text-foreground">
                      {stage.title}
                    </h2>
                    <p className="mt-0.5 max-w-2xl text-[12.5px] text-muted-foreground">
                      {stage.tagline}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 sm:pt-1">
                  <div className="w-28">
                    <Progress value={stageInfo.percent ?? 0} className="h-1" />
                  </div>
                  <span className="w-10 text-right font-mono text-[11px] tabular-nums text-muted-foreground">
                    {stageInfo.percent === null ? "—" : `${Math.round(stageInfo.percent)}%`}
                  </span>
                  <Badge variant="outline">{stage.estimatedWeeks} weeks</Badge>
                </div>
              </div>

              <p className="mb-4 max-w-3xl text-[13px] leading-relaxed text-muted-foreground">
                {stage.description}
              </p>

              <div className="mb-5 grid gap-x-8 gap-y-2 sm:grid-cols-2">
                {stage.outcomes.map((outcome) => (
                  <div key={outcome} className="flex items-start gap-2 text-[11.5px] leading-relaxed text-muted-foreground">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                    {outcome}
                  </div>
                ))}
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {stageModules.map((module) => {
                  const mStats = moduleStats(module, completed);
                  return (
                    <Link
                      key={module.slug}
                      to={moduleHref(module)}
                      className="group surface-card flex flex-col p-4 transition-colors hover:border-border-strong hover:bg-surface-2/30"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[9.5px] uppercase tracking-wide text-muted-foreground">
                          {module.code}
                        </span>
                        {module.status === "available" ? (
                          <Badge variant="accent">Available</Badge>
                        ) : (
                          <Badge variant="muted">Outline</Badge>
                        )}
                        <ArrowRight className="ml-auto h-3.5 w-3.5 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                      </div>
                      <h3 className="mt-2 text-[14px] font-semibold leading-snug text-foreground">
                        {module.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-muted-foreground">
                        {module.summary}
                      </p>
                      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-3 text-[10.5px] text-muted-foreground/80">
                        <span>{module.lessons.length} lessons</span>
                        <span>·</span>
                        <span>{formatHours(module.estimatedHours)}</span>
                        <span>·</span>
                        <span className="capitalize">{module.level}</span>
                        {mStats.percent !== null ? (
                          <>
                            <span>·</span>
                            <span className="font-mono">{formatPercent(mStats.percent)} complete</span>
                          </>
                        ) : null}
                      </div>
                      {mStats.percent !== null ? (
                        <Progress value={mStats.percent} className="mt-2 h-0.5" />
                      ) : null}
                    </Link>
                  );
                })}
              </div>

              {stageAssessment ? (
                <div className="mt-4 flex flex-col gap-3 rounded-lg border border-border bg-surface-2/40 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2.5">
                    <ClipboardCheck className="h-4 w-4 text-accent" />
                    <div>
                      <p className="text-[12px] font-medium text-foreground">{stageAssessment.title}</p>
                      <p className="text-[10.5px] text-muted-foreground">
                        {stageAssessment.status === "available"
                          ? `${stageAssessment.questions.length} questions · ${stageAssessment.durationMinutes} min · ${stageAssessment.passScore}% to pass`
                          : "Assessment blueprint — questions in development"}
                      </p>
                    </div>
                  </div>
                  <Link
                    to={stageAssessment.status === "available" ? `/assessments/${stageAssessment.slug}` : "/assessments"}
                    className="inline-flex items-center gap-1 text-[11.5px] font-medium text-link hover:underline"
                  >
                    {stageAssessment.status === "available" ? "Start assessment" : "View blueprint"}
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              ) : null}
            </section>
          );
        })}
      </div>

      <div className="mt-12 rounded-lg border border-border bg-surface p-5">
        <SectionLabel>Suggested path</SectionLabel>
        <p className="text-[13px] leading-relaxed text-muted-foreground">
          Start with <span className="font-medium text-foreground">Module 01 — Modern PHP for Laravel Engineers</span>,
          continue into <span className="font-medium text-foreground">Module 02 — Composer and the PHP Ecosystem</span>,
          then work through <span className="font-medium text-foreground">Module 03 — Laravel Architecture and Internals</span>
          and <span className="font-medium text-foreground">Module 04 — Laravel Application Fundamentals</span>.
          Then continue into <span className="font-medium text-foreground">Module 05 — Relational Database Engineering</span>
          and <span className="font-medium text-foreground">Module 06 — Eloquent ORM and Query Builder</span>.
          Then continue into <span className="font-medium text-foreground">Module 07 — Authentication and Identity</span>
          and <span className="font-medium text-foreground">Module 08 — Authorization and Access Control</span>.
          Then work through <span className="font-medium text-foreground">Module 09 — Professional REST API Design</span>
          and <span className="font-medium text-foreground">Module 10 — Application and Domain Architecture</span>.
          Together they build the language, tooling, framework and data mental model every later module depends on.
          Complete the practical lab and the Stage 1 assessment before moving into database engineering.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link
            to="/learn/foundations/modern-php/php-execution-model"
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-[12px] font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Begin Module 01 <ArrowRight className="h-3 w-3" />
          </Link>
          <Link
            to="/learn/foundations/modern-php"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:bg-surface-2"
          >
            View Module 01 overview
          </Link>
          <Link
            to="/learn/foundations/composer-ecosystem"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:bg-surface-2"
          >
            Explore Module 02 <ArrowRight className="h-3 w-3" />
          </Link>
          <Link
            to="/learn/foundations/laravel-architecture"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:bg-surface-2"
          >
            Explore Module 03 <ArrowRight className="h-3 w-3" />
          </Link>
          <Link
            to="/learn/foundations/laravel-fundamentals"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:bg-surface-2"
          >
            Explore Module 04 <ArrowRight className="h-3 w-3" />
          </Link>
          <Link
            to="/learn/database-api/relational-database"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:bg-surface-2"
          >
            Explore Module 05 <ArrowRight className="h-3 w-3" />
          </Link>
          <Link
            to="/learn/database-api/eloquent"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:bg-surface-2"
          >
            Explore Module 06 <ArrowRight className="h-3 w-3" />
          </Link>
          <Link
            to="/learn/database-api/authentication"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:bg-surface-2"
          >
            Explore Module 07 <ArrowRight className="h-3 w-3" />
          </Link>
          <Link
            to="/learn/database-api/authorization"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:bg-surface-2"
          >
            Explore Module 08 <ArrowRight className="h-3 w-3" />
          </Link>
          <Link
            to="/learn/database-api/rest-api-design"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:bg-surface-2"
          >
            Explore Module 09 <ArrowRight className="h-3 w-3" />
          </Link>
          <Link
            to="/learn/advanced-architecture/domain-architecture"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:bg-surface-2"
          >
            Explore Module 10 <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </PageContainer>
  );
}
