import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Clock, FlaskConical, Search, SlidersHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { PageContainer } from "@/components/common";
import { labs, stages } from "@/lib/content/loaders";
import { useAcademy } from "@/lib/store/academy-store";
import { cn, formatDuration } from "@/lib/utils";
import type { LabSubmissionStatus } from "@/types/academy";

const statusLabel: Record<LabSubmissionStatus, string> = {
  "not-started": "Not started",
  "in-progress": "In progress",
  submitted: "Submitted",
  reviewed: "Reviewed",
};

export function LabsPage() {
  const { state } = useAcademy();
  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState("all");

  const filtered = useMemo(() => {
    const value = query.trim().toLowerCase();
    return labs.filter((lab) => {
      if (difficulty !== "all" && lab.difficulty !== difficulty) return false;
      if (!value) return true;
      return (
        lab.title.toLowerCase().includes(value) ||
        lab.summary.toLowerCase().includes(value) ||
        lab.skills.some((skill) => skill.toLowerCase().includes(value))
      );
    });
  }, [query, difficulty]);

  const completed = labs.filter((lab) => {
    const status = state.labSubmissions[lab.slug]?.status;
    return status === "submitted" || status === "reviewed";
  }).length;

  return (
    <PageContainer wide>
      <header className="mb-7 max-w-3xl">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-strong">
          Practice
        </p>
        <h1 className="text-[1.9rem] font-semibold leading-[1.12] tracking-[-0.03em] text-foreground sm:text-[2.2rem]">
          Practical engineering labs
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
          Ten independent, production-shaped challenges. Each lab has a business context, explicit
          constraints, acceptance criteria, testing requirements and progressive hints. You build
          them in your own repository; the academy tracks your submission status locally.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-4 text-[11.5px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <FlaskConical className="h-3.5 w-3.5" /> {labs.length} labs
          </span>
          <span className="inline-flex items-center gap-1.5 text-success">
            <CheckCircle2 className="h-3.5 w-3.5" /> {completed} submitted
          </span>
          <span>Self-paced · no deadlines</span>
        </div>
      </header>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative max-w-md flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search labs by title, skill or summary…"
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
          {["all", "beginner", "intermediate", "advanced"].map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setDifficulty(option)}
              className={cn(
                "rounded-md border px-2.5 py-1 text-[11px] font-medium capitalize transition-colors",
                difficulty === option
                  ? "border-border-strong bg-surface-2 text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border px-6 py-16 text-center">
          <p className="text-[13px] font-medium text-foreground">No labs match your filters.</p>
          <p className="mt-1 text-[12px] text-muted-foreground">Try a different search term.</p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((lab) => {
            const submission = state.labSubmissions[lab.slug];
            const status = submission?.status ?? "not-started";
            const stage = stages.find((item) => item.slug === lab.stageSlug);
            return (
              <Link
                key={lab.slug}
                to={`/labs/${lab.slug}`}
                className="group surface-card flex flex-col p-4 transition-colors hover:border-border-strong hover:bg-surface-2/30"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[9.5px] text-muted-foreground">
                    LAB {String(lab.order).padStart(2, "0")}
                  </span>
                  <Badge variant="outline" className="capitalize">
                    {lab.difficulty}
                  </Badge>
                  {status !== "not-started" ? (
                    <Badge variant={status === "reviewed" ? "success" : "accent"}>
                      {statusLabel[status]}
                    </Badge>
                  ) : null}
                  <ArrowRight className="ml-auto h-3.5 w-3.5 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                </div>
                <h2 className="mt-2 text-[14.5px] font-semibold leading-snug text-foreground">
                  {lab.title}
                </h2>
                <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-muted-foreground">
                  {lab.summary}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {lab.skills.slice(0, 4).map((skill) => (
                    <span
                      key={skill}
                      className="rounded border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
                <div className="mt-auto flex items-center gap-3 pt-3 text-[10.5px] text-muted-foreground/80">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {formatDuration(lab.estimatedMinutes)}
                  </span>
                  <span>·</span>
                  <span>{stage ? `Stage ${stage.number}` : "Cross-stage"}</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </PageContainer>
  );
}
