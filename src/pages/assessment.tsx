import { useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileQuestion,
  RotateCcw,
  Target,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/data-display";
import { Textarea } from "@/components/ui/input";
import { Breadcrumbs, PageContainer, StatusNote } from "@/components/common";
import {
  attemptPercent,
  buildAttempt,
  isObjectiveQuestion,
  isSelfAssessed,
  scoreAttempt,
  sectionScores,
} from "@/lib/assessment";
import { getAssessmentBySlug, stages } from "@/lib/content/loaders";
import { bestScorePercent } from "@/lib/progress";
import { useAcademy } from "@/lib/store/academy-store";
import { cn } from "@/lib/utils";
import type { AssessmentAttempt, ExamAnswer, Question } from "@/types/academy";
import { NotFoundPage } from "@/pages/not-found";

const typeLabels: Record<Question["type"], string> = {
  "multiple-choice": "Multiple choice",
  "short-answer": "Short answer",
  "code-reading": "Code reading",
  debugging: "Debugging",
  architecture: "Architecture decision",
  practical: "Practical challenge",
};

function CodeBlock({ code }: { code: string }) {
  return (
    <pre className="mt-3 overflow-x-auto rounded-md border border-border bg-code p-3 font-mono text-[11.5px] leading-relaxed text-foreground-muted">
      <code>{code}</code>
    </pre>
  );
}

function QuestionCard({
  question,
  index,
  answer,
  onChange,
  review,
}: {
  question: Question;
  index: number;
  answer: ExamAnswer | undefined;
  onChange: (value: string) => void;
  review: boolean;
}) {
  const objective = isObjectiveQuestion(question);
  const correct = objective && answer?.value === question.correctOptionId;
  const wrong = review && objective && answer && !correct;

  return (
    <section
      id={`question-${question.id}`}
      className="surface-card scroll-mt-20 overflow-hidden"
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-border bg-surface-2/40 px-4 py-2.5">
        <span className="font-mono text-[10px] text-muted-foreground">
          Q{String(index + 1).padStart(2, "0")}
        </span>
        <span className="text-[11px] font-medium text-foreground-muted">{typeLabels[question.type]}</span>
        <span className="ml-auto font-mono text-[10px] text-muted-foreground">
          {question.points} pt{question.points === 1 ? "" : "s"}
        </span>
      </div>
      <div className="p-4">
        <p className="text-[14px] font-medium leading-relaxed text-foreground whitespace-pre-line">
          {question.prompt}
        </p>
        {question.code ? <CodeBlock code={question.code} /> : null}

        {objective ? (
          <div className="mt-3 space-y-2">
            {question.options.map((option) => {
              const selected = answer?.value === option.id;
              const isAnswer = option.id === question.correctOptionId;
              return (
                <label
                  key={option.id}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-md border border-border bg-background px-3 py-2.5 text-[12.5px] leading-relaxed transition-colors",
                    !review && "hover:border-border-strong hover:bg-surface-2",
                    !review && selected && "border-accent/60 bg-accent-soft/25",
                    review && isAnswer && "border-success/60 bg-success-soft/50",
                    review && selected && !isAnswer && "border-danger/60 bg-danger-soft/50",
                  )}
                >
                  <input
                    type="radio"
                    name={question.id}
                    value={option.id}
                    checked={selected}
                    disabled={review}
                    onChange={() => onChange(option.id)}
                    className="sr-only"
                  />
                  <span
                    className={cn(
                      "mt-px flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-border font-mono text-[9px] text-muted-foreground",
                      selected && !review && "border-accent bg-accent text-primary-foreground",
                      review && isAnswer && "border-success bg-success text-white",
                      review && selected && !isAnswer && "border-danger bg-danger text-white",
                    )}
                  >
                    {review && isAnswer ? (
                      <Check className="h-2.5 w-2.5" />
                    ) : review && selected && !isAnswer ? (
                      <X className="h-2.5 w-2.5" />
                    ) : (
                      String.fromCharCode(65 + question.options.indexOf(option))
                    )}
                  </span>
                  <span className="text-foreground-muted">{option.text}</span>
                </label>
              );
            })}
          </div>
        ) : (
          <div className="mt-3">
            <Textarea
              value={answer?.value ?? ""}
              onChange={(event) => onChange(event.target.value)}
              disabled={review}
              placeholder="Write your answer. Be specific about the mechanism and the trade-off."
              className="min-h-[130px] text-[12.5px]"
            />
            {review ? (
              <div className="mt-3 space-y-3">
                <div className="rounded-md border border-success/30 bg-success-soft/30 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-success">
                    Model answer
                  </p>
                  <p className="mt-1 whitespace-pre-line text-[12px] leading-relaxed text-foreground-muted">
                    {question.modelAnswer}
                  </p>
                </div>
                <div className="rounded-md border border-border bg-surface-2/40 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Rubric
                  </p>
                  <ul className="mt-1.5 space-y-1">
                    {question.rubric.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-[11.5px] text-foreground-muted">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : null}
          </div>
        )}

        {review ? (
          <div
            className={cn(
              "mt-3 rounded-md border px-3 py-2.5 text-[12px] leading-relaxed",
              objective
                ? correct
                  ? "border-success/30 bg-success-soft/30"
                  : "border-danger/30 bg-danger-soft/30"
                : "border-border bg-surface-2/40",
            )}
          >
            <p
              className={cn(
                "mb-0.5 text-[10.5px] font-semibold",
                objective ? (correct ? "text-success" : "text-danger") : "text-foreground",
              )}
            >
              {objective ? (correct ? "Correct" : "Incorrect") : "Explanation"}
            </p>
            <p className="text-foreground-muted">{question.explanation}</p>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function AssessmentPage() {
  const { assessmentSlug = "" } = useParams();
  const assessment = getAssessmentBySlug(assessmentSlug);
  const { state, actions } = useAcademy();
  const [startedAt, setStartedAt] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, ExamAnswer>>({});
  const [submitted, setSubmitted] = useState<AssessmentAttempt | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const existingAttempts = useMemo(
    () =>
      assessment
        ? state.attempts.filter((attempt) => attempt.assessmentId === assessment.id)
        : [],
    [assessment, state.attempts],
  );

  if (!assessment) return <NotFoundPage />;

  const stage = stages.find((item) => item.slug === assessment.stageSlug);
  const best = bestScorePercent(state.attempts, assessment.id);
  const objectiveCount = assessment.questions.filter(isObjectiveQuestion).length;
  const selfCount = assessment.questions.length - objectiveCount;

  const setAnswer = (questionId: string, value: string) => {
    setAnswers((current) => ({
      ...current,
      [questionId]: { ...current[questionId], value },
    }));
  };

  const setSelfScore = (questionId: string, selfScore: number) => {
    if (!submitted) return;
    const nextAnswers: Record<string, ExamAnswer> = {
      ...submitted.answers,
      [questionId]: { ...(submitted.answers[questionId] ?? { value: "" }), selfScore },
    };
    const rescored = scoreAttempt(assessment, nextAnswers);
    const updated: AssessmentAttempt = {
      ...submitted,
      answers: nextAnswers,
      scores: rescored.scores,
      score: rescored.score,
      passed: rescored.passed,
    };
    setSubmitted(updated);
    actions.updateAttempt(updated);
  };

  const start = () => {
    setStartedAt(new Date().toISOString());
    setAnswers({});
    setSubmitted(null);
    window.scrollTo({ top: 0 });
  };

  const submit = () => {
    const attempt = buildAttempt(assessment, answers, startedAt ?? new Date().toISOString());
    actions.recordAttempt(attempt, assessment.title);
    setSubmitted(attempt);
    topRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  if (assessment.status !== "available") {
    return (
      <PageContainer>
        <Breadcrumbs
          items={[
            { label: "Assessments", href: "/assessments" },
            { label: assessment.title },
          ]}
        />
        <header className="mt-5 max-w-3xl">
          <Badge variant="muted">Blueprint</Badge>
          <h1 className="mt-3 text-[1.85rem] font-semibold leading-[1.13] tracking-[-0.03em] text-foreground sm:text-[2.15rem]">
            {assessment.title}
          </h1>
          <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">{assessment.description}</p>
        </header>
        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="space-y-5">
            <StatusNote title="Assessment in development" variant="development">
              The question bank for this stage is being authored. The blueprint below is final and
              shows exactly what the assessment will measure.
            </StatusNote>
            <section className="surface-card p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                What will be assessed
              </p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {(assessment.blueprint ?? []).map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 rounded-md border border-border bg-surface-2/40 px-3 py-2 text-[12px] text-foreground-muted"
                  >
                    <Target className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          </div>
          <aside className="surface-card h-fit p-4 text-[12px]">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Details
            </p>
            <dl className="mt-3 space-y-2.5">
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Stage</dt>
                <dd className="text-foreground-muted">{stage?.number}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Duration</dt>
                <dd className="text-foreground-muted">{assessment.durationMinutes} min</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Pass score</dt>
                <dd className="text-foreground-muted">{assessment.passScore}%</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Status</dt>
                <dd className="text-foreground-muted">Blueprint</dd>
              </div>
            </dl>
            <Button variant="outline" size="sm" className="mt-4 w-full" asChild>
              <Link to="/assessments">All assessments</Link>
            </Button>
          </aside>
        </div>
      </PageContainer>
    );
  }

  if (!startedAt && !submitted) {
    return (
      <PageContainer>
        <Breadcrumbs
          items={[
            { label: "Assessments", href: "/assessments" },
            { label: assessment.title },
          ]}
        />
        <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_310px]">
          <header className="max-w-3xl">
            <Badge variant="accent">Stage {stage?.number} assessment</Badge>
            <h1 className="mt-3 text-[1.85rem] font-semibold leading-[1.13] tracking-[-0.03em] text-foreground sm:text-[2.15rem]">
              {assessment.title}
            </h1>
            <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
              {assessment.description}
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                [assessment.questions.length, "questions"],
                [assessment.durationMinutes, "minutes suggested"],
                [`${assessment.passScore}%`, "to pass"],
              ].map(([value, label]) => (
                <div key={label} className="rounded-lg border border-border bg-surface p-3.5">
                  <p className="text-[1.1rem] font-semibold text-foreground">{value}</p>
                  <p className="mt-0.5 text-[10.5px] uppercase tracking-[0.11em] text-muted-foreground">
                    {label}
                  </p>
                </div>
              ))}
            </div>

            <section className="mt-6 surface-card p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Before you begin
              </p>
              <ul className="mt-2.5 space-y-2">
                {[
                  "Answer without notes or documentation first. The assessment is a diagnostic, not a performance.",
                  "Objective questions are graded instantly. Written questions reveal a model answer and rubric.",
                  "You can retake the assessment as many times as you like. Your best score is kept.",
                  "Progress is stored in this browser. No time limit is enforced.",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-foreground-muted">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Button onClick={start}>
                  Start assessment <ArrowRight />
                </Button>
                {existingAttempts.length > 0 ? (
                  <span className="text-[11.5px] text-muted-foreground">
                    Best score: {best === null ? "—" : `${Math.round(best)}%`} ·{" "}
                    {existingAttempts.length} attempt{existingAttempts.length === 1 ? "" : "s"}
                  </span>
                ) : null}
              </div>
            </section>
          </header>

          <aside className="space-y-4">
            <section className="surface-card p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Question mix
              </p>
              <dl className="mt-2.5 space-y-2 text-[12px]">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Objective</dt>
                  <dd className="text-foreground-muted">{objectiveCount}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Written / self-assessed</dt>
                  <dd className="text-foreground-muted">{selfCount}</dd>
                </div>
              </dl>
            </section>
            {existingAttempts.length > 0 ? (
              <section className="surface-card overflow-hidden">
                <div className="border-b border-border px-4 py-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Previous attempts
                  </p>
                </div>
                <ul className="divide-y divide-border">
                  {existingAttempts.slice(0, 4).map((attempt) => (
                    <li key={attempt.id} className="flex items-center justify-between px-4 py-2.5">
                      <span className="text-[11px] text-muted-foreground">
                        {new Date(attempt.submittedAt).toLocaleDateString()}
                      </span>
                      <span
                        className={cn(
                          "font-mono text-[11px] tabular-nums",
                          attempt.passed ? "text-success" : "text-foreground-muted",
                        )}
                      >
                        {attemptPercent(attempt)}%
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </aside>
        </div>
      </PageContainer>
    );
  }

  if (submitted) {
    const percent = attemptPercent(submitted);
    const sections = sectionScores(assessment, submitted);
    return (
      <PageContainer>
        <div ref={topRef} />
        <Breadcrumbs
          items={[
            { label: "Assessments", href: "/assessments" },
            { label: assessment.title, href: `/assessments/${assessment.slug}` },
            { label: "Results" },
          ]}
        />
        <header className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Badge variant={submitted.passed ? "success" : "muted"}>
              {submitted.passed ? "Passed" : "Below pass mark"}
            </Badge>
            <h1 className="mt-3 text-[1.85rem] font-semibold leading-[1.13] tracking-[-0.03em] text-foreground">
              {assessment.title} — results
            </h1>
            <p className="mt-2 text-[13px] text-muted-foreground">
              {Math.round(submitted.score * 100) / 100} of {submitted.maxScore} points ·{" "}
              {percent}% (pass at {assessment.passScore}%) · submitted{" "}
              {new Date(submitted.submittedAt).toLocaleString()}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setSubmitted(null)}>
              <ArrowLeft /> Back to overview
            </Button>
            <Button onClick={start}>
              <RotateCcw /> Retake
            </Button>
          </div>
        </header>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="space-y-4">
            <div className="surface-card p-4">
              <div className="flex items-center gap-3">
                <Progress value={percent} tone={submitted.passed ? "accent" : "muted"} />
                <span className="font-mono text-[12px] tabular-nums text-foreground">{percent}%</span>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {sections.map((section) => (
                  <div key={section.type} className="rounded-md border border-border bg-surface-2/40 px-3 py-2">
                    <p className="text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                      {typeLabels[section.type as Question["type"]] ?? section.type}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-foreground-muted">
                      {Math.round(section.earned * 10) / 10} / {section.max}
                    </p>
                  </div>
                ))}
              </div>
              {selfCount > 0 && !submitted.passed ? (
                <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
                  Written answers start at zero. Use the model answer and rubric below to score
                  yourself — the result updates immediately.
                </p>
              ) : null}
            </div>

            {assessment.questions.map((question, index) => (
              <div key={question.id} className="space-y-2">
                <QuestionCard
                  question={question}
                  index={index}
                  answer={submitted.answers[question.id]}
                  onChange={(value) =>
                    setSubmitted((current) =>
                      current
                        ? {
                            ...current,
                            answers: {
                              ...current.answers,
                              [question.id]: { ...(current.answers[question.id] ?? {}), value },
                            },
                          }
                        : current,
                    )
                  }
                  review
                />
                {isSelfAssessed(question) ? (
                  <div className="flex flex-wrap items-center gap-3 rounded-md border border-border bg-surface-2/40 px-3 py-2.5">
                    <span className="text-[11.5px] font-medium text-foreground">Self-score</span>
                    <div className="flex items-center gap-1">
                      {[0, 1, 2, 3, 4].map((value) => {
                        const score = value / 4;
                        const selected = Math.round((submitted.answers[question.id]?.selfScore ?? 0) * 4) === value;
                        return (
                          <button
                            key={value}
                            type="button"
                            onClick={() => setSelfScore(question.id, score)}
                            className={cn(
                              "h-7 w-7 rounded-md border text-[11px] font-medium transition-colors",
                              selected
                                ? "border-accent bg-accent text-primary-foreground"
                                : "border-border bg-surface text-muted-foreground hover:text-foreground",
                            )}
                            aria-label={`Self-score ${value} of 4`}
                          >
                            {value}
                          </button>
                        );
                      })}
                    </div>
                    <span className="text-[10.5px] text-muted-foreground">
                      0 = missed the mechanism · 4 = complete, precise answer
                    </span>
                  </div>
                ) : null}
              </div>
            ))}
          </div>

          <aside className="space-y-4">
            <section className="surface-card p-4">
              <p className="flex items-center gap-2 text-[11px] font-semibold text-foreground">
                <ClipboardCheck className="h-3.5 w-3.5 text-accent" /> Review guidance
              </p>
              <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground">
                Read every explanation, including the questions you answered correctly. The
                explanations contain the production context that the options cannot.
              </p>
              <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground">
                Below {assessment.passScore}%? Revisit the linked module, then retake. A higher score
                from recognition alone is not the goal.
              </p>
            </section>
            {stage ? (
              <section className="surface-card p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Related stage
                </p>
                <p className="mt-2 text-[12.5px] font-medium text-foreground">{stage.title}</p>
                <Link
                  to={`/roadmap#stage-${stage.number}`}
                  className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-medium text-link hover:underline"
                >
                  Review the stage <ArrowRight className="h-3 w-3" />
                </Link>
              </section>
            ) : null}
          </aside>
        </div>
      </PageContainer>
    );
  }

  const answeredCount = assessment.questions.filter((question) =>
    isObjectiveQuestion(question)
      ? Boolean(answers[question.id]?.value)
      : Boolean(answers[question.id]?.value?.trim()),
  ).length;

  return (
    <PageContainer>
      <Breadcrumbs
        items={[
          { label: "Assessments", href: "/assessments" },
          { label: assessment.title },
          { label: "In progress" },
        ]}
      />
      <header className="mt-5 flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-accent-strong">
            Stage {stage?.number} assessment
          </p>
          <h1 className="mt-1 text-[1.5rem] font-semibold tracking-[-0.02em] text-foreground">
            {assessment.title}
          </h1>
          <p className="mt-1 text-[12px] text-muted-foreground">
            {answeredCount} of {assessment.questions.length} answered · suggested{" "}
            {assessment.durationMinutes} min · pass at {assessment.passScore}%
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-28">
            <Progress value={(answeredCount / assessment.questions.length) * 100} />
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Clock className="h-3.5 w-3.5" /> self-paced
          </span>
        </div>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_250px]">
        <div className="space-y-4">
          {assessment.questions.map((question, index) => (
            <QuestionCard
              key={question.id}
              question={question}
              index={index}
              answer={answers[question.id]}
              onChange={(value) => setAnswer(question.id, value)}
              review={false}
            />
          ))}
          <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[12px] font-medium text-foreground">Ready to submit?</p>
              <p className="text-[11px] text-muted-foreground">
                Unanswered questions score zero. You can retake the assessment.
              </p>
            </div>
            <Button onClick={submit}>
              <CheckCircle2 /> Submit assessment
            </Button>
          </div>
        </div>

        <aside className="space-y-4">
          <section className="surface-card sticky top-[4.75rem] p-3">
            <p className="px-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Question navigator
            </p>
            <div className="mt-2 grid grid-cols-5 gap-1.5">
              {assessment.questions.map((question, index) => {
                const answered = isObjectiveQuestion(question)
                  ? Boolean(answers[question.id]?.value)
                  : Boolean(answers[question.id]?.value?.trim());
                return (
                  <a
                    key={question.id}
                    href={`#question-${question.id}`}
                    className={cn(
                      "flex h-7 items-center justify-center rounded border font-mono text-[10px] transition-colors",
                      answered
                        ? "border-accent/40 bg-accent-soft/50 text-accent-strong"
                        : "border-border bg-surface text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {index + 1}
                  </a>
                );
              })}
            </div>
            <div className="mt-3 space-y-1.5 border-t border-border pt-3 text-[10px] text-muted-foreground">
              <p>Objective: {objectiveCount} questions</p>
              <p>Written: {selfCount} questions</p>
              <p className="flex items-center gap-1">
                <FileQuestion className="h-3 w-3" /> All answers are saved on submit
              </p>
            </div>
          </section>
        </aside>
      </div>
    </PageContainer>
  );
}
