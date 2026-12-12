import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileQuestion,
  RotateCcw,
  Target,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageContainer } from "@/components/common";
import { Progress } from "@/components/ui/data-display";
import { assessments, stages } from "@/lib/content/loaders";
import { attemptPercent } from "@/lib/assessment";
import { bestScorePercent } from "@/lib/progress";
import { useAcademy } from "@/lib/store/academy-store";

export function AssessmentsPage() {
  const { state } = useAcademy();

  return (
    <PageContainer>
      <header className="mb-8 max-w-3xl">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-strong">
          Evaluation
        </p>
        <h1 className="text-[1.9rem] font-semibold leading-[1.12] tracking-[-0.03em] text-foreground sm:text-[2.2rem]">
          Stage assessments
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
          One assessment per stage, mixing multiple choice, code reading, debugging, short answer,
          architecture decisions and practical challenges. Questions are scored automatically where
          possible; written answers are self-assessed against a rubric. Attempts and best scores are
          stored locally.
        </p>
      </header>

      <div className="space-y-4">
        {assessments.map((assessment) => {
          const stage = stages.find((item) => item.slug === assessment.stageSlug);
          const best = bestScorePercent(state.attempts, assessment.id);
          const attempts = state.attempts.filter((attempt) => attempt.assessmentId === assessment.id);
          const passed = attempts.some((attempt) => attempt.passed);
          const last = attempts[0];

          return (
            <section
              key={assessment.id}
              className="surface-card overflow-hidden"
            >
              <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-2 font-mono text-[11px] font-semibold text-muted-foreground">
                  S{stage?.number}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-[15px] font-semibold text-foreground">{assessment.title}</h2>
                    {assessment.status === "available" ? (
                      passed ? (
                        <Badge variant="success">
                          <CheckCircle2 className="h-3 w-3" /> Passed
                        </Badge>
                      ) : (
                        <Badge variant="accent">Available</Badge>
                      )
                    ) : (
                      <Badge variant="muted">Blueprint</Badge>
                    )}
                  </div>
                  <p className="mt-1 max-w-3xl text-[12.5px] leading-relaxed text-muted-foreground">
                    {assessment.summary}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10.5px] text-muted-foreground/80">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {assessment.durationMinutes} min
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <FileQuestion className="h-3 w-3" />{" "}
                      {assessment.status === "available"
                        ? `${assessment.questions.length} questions`
                        : `${assessment.blueprint?.length ?? 0} planned areas`}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Target className="h-3 w-3" /> pass at {assessment.passScore}%
                    </span>
                    {attempts.length > 0 ? (
                      <span className="inline-flex items-center gap-1">
                        <RotateCcw className="h-3 w-3" /> {attempts.length} attempt
                        {attempts.length === 1 ? "" : "s"}
                      </span>
                    ) : null}
                  </div>

                  {best !== null ? (
                    <div className="mt-3 flex max-w-sm items-center gap-2.5">
                      <Progress value={best} className="h-1" tone={passed ? "accent" : "muted"} />
                      <span className="font-mono text-[10.5px] tabular-nums text-muted-foreground">
                        {Math.round(best)}% best
                      </span>
                    </div>
                  ) : null}

                  {last && !last.passed ? (
                    <p className="mt-2 text-[10.5px] text-muted-foreground">
                      Last attempt: {attemptPercent(last)}% on {new Date(last.submittedAt).toLocaleDateString()}
                    </p>
                  ) : null}
                </div>

                <div className="shrink-0 sm:pt-1">
                  {assessment.status === "available" ? (
                    <Link
                      to={`/assessments/${assessment.slug}`}
                      className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-[12px] font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                    >
                      {attempts.length > 0 ? "Retake" : "Start"} <ArrowRight className="h-3 w-3" />
                    </Link>
                  ) : (
                    <Link
                      to={`/assessments/${assessment.slug}`}
                      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-surface px-3 text-[12px] font-medium text-foreground transition-colors hover:bg-surface-2"
                    >
                      View blueprint <ArrowRight className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              </div>

              {assessment.status !== "available" && assessment.blueprint ? (
                <div className="border-t border-border bg-surface-2/30 px-5 py-3">
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">
                    Blueprint
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {assessment.blueprint.map((item) => (
                      <span
                        key={item}
                        className="rounded border border-border bg-surface px-1.5 py-0.5 text-[10px] text-muted-foreground"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
            </section>
          );
        })}
      </div>

      <div className="mt-8 flex items-start gap-3 rounded-lg border border-border bg-surface-2/40 p-4">
        <Award className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
        <div>
          <p className="text-[12px] font-medium text-foreground">How scoring works</p>
          <p className="mt-1 max-w-3xl text-[11.5px] leading-relaxed text-muted-foreground">
            Objective questions are graded instantly. Written answers show a model answer and a
            rubric; you score yourself honestly from 0–4. A self-assessment is only useful if it is
            strict — the goal is to find the gaps before production does.
          </p>
        </div>
      </div>
    </PageContainer>
  );
}
