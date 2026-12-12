import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  Check,
  Clock,
  Download,
  FolderKanban,
  RotateCcw,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Progress, ProgressRing } from "@/components/ui/data-display";
import { PageContainer, SectionLabel, Stat } from "@/components/common";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/overlay";
import { assessments, courseStats, stages } from "@/lib/content/loaders";
import { attemptPercent } from "@/lib/assessment";
import {
  averageAssessmentScore,
  bestScorePercent,
  learningProgress,
} from "@/lib/progress";
import { useAcademy } from "@/lib/store/academy-store";
import { formatDate, relativeTime } from "@/lib/utils";

export function ProgressPage() {
  const { state, actions } = useAcademy();
  const progress = learningProgress(state);
  const stats = courseStats();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const average = averageAssessmentScore(state);

  const exportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `bea-progress-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success("Progress exported", { duration: 1800 });
  };

  const importData = async (file: File) => {
    const text = await file.text();
    const result = actions.importState(text);
    if (result.ok) toast.success("Progress imported", { duration: 2000 });
    else toast.error(result.error ?? "Import failed", { duration: 4000 });
  };

  return (
    <PageContainer wide>
      <header className="mb-8 max-w-3xl">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-strong">
          Personal
        </p>
        <h1 className="text-[1.9rem] font-semibold leading-[1.12] tracking-[-0.03em] text-foreground sm:text-[2.2rem]">
          Learning progress
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
          A truthful view of what you have completed. Progress counts only authored lessons, so the
          percentage reflects real work rather than unpublished curriculum.
        </p>
      </header>

      <section className="surface-card mb-6 flex flex-col gap-6 p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <ProgressRing value={progress.coursePercent} size={64} strokeWidth={4}>
            <span className="text-[13px] font-semibold tabular-nums text-foreground">
              {Math.round(progress.coursePercent)}%
            </span>
          </ProgressRing>
          <div>
            <p className="text-[13px] font-medium text-foreground">Course completion</p>
            <p className="mt-0.5 text-[11.5px] text-muted-foreground">
              {progress.lessonsCompleted} of {progress.lessonsAvailable} authored lessons
            </p>
            <p className="mt-0.5 text-[10.5px] text-muted-foreground/80">
              {progress.modulesCompleted} of {progress.modulesAvailable} available modules complete
            </p>
          </div>
        </div>
        <div className="grid flex-1 grid-cols-2 gap-4 sm:grid-cols-4 sm:border-l sm:border-border sm:pl-6">
          <Stat value={progress.lessonsCompleted} label="Lessons done" />
          <Stat value={progress.modulesCompleted} label="Modules done" />
          <Stat value={average === null ? "—" : `${average}%`} label="Avg. assessment" />
          <Stat
            value={`${progress.milestonesCompleted}/${progress.milestonesTotal}`}
            label="Milestones"
          />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <section>
            <SectionLabel>Stage breakdown</SectionLabel>
            <div className="surface-card divide-y divide-border overflow-hidden">
              {progress.stageProgress.map(({ stage, completed, available, percent }) => (
                <div key={stage.slug} className="flex items-center gap-4 px-4 py-3.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-border bg-surface-2 font-mono text-[10px] text-muted-foreground">
                    {String(stage.number).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/roadmap#stage-${stage.number}`}
                      className="text-[12.5px] font-medium text-foreground hover:underline"
                    >
                      {stage.title}
                    </Link>
                    <p className="text-[10.5px] text-muted-foreground">{stage.tagline}</p>
                  </div>
                  <div className="hidden w-28 items-center gap-2 sm:flex">
                    <Progress value={percent ?? 0} className="h-1" />
                    <span className="w-8 text-right font-mono text-[10px] tabular-nums text-muted-foreground">
                      {percent === null ? "—" : `${Math.round(percent)}%`}
                    </span>
                  </div>
                  <span className="w-12 text-right font-mono text-[10px] text-muted-foreground/70">
                    {completed}/{available}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <SectionLabel>Assessment history</SectionLabel>
            <div className="surface-card divide-y divide-border overflow-hidden">
              {assessments.map((assessment) => {
                const best = bestScorePercent(state.attempts, assessment.id);
                const attempts = state.attempts.filter(
                  (attempt) => attempt.assessmentId === assessment.id,
                );
                return (
                  <div key={assessment.id} className="flex items-center gap-4 px-4 py-3.5">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <div className="min-w-0 flex-1">
                      <Link
                        to={assessment.status === "available" ? `/assessments/${assessment.slug}` : "/assessments"}
                        className="text-[12.5px] font-medium text-foreground hover:underline"
                      >
                        {assessment.title}
                      </Link>
                      <p className="text-[10.5px] text-muted-foreground">
                        {attempts.length === 0
                          ? "Not attempted"
                          : `${attempts.length} attempt${attempts.length === 1 ? "" : "s"} · last ${formatDate(attempts[0].submittedAt)}`}
                      </p>
                    </div>
                    {best !== null ? (
                      <span className="font-mono text-[12px] tabular-nums text-foreground">
                        {Math.round(best)}%
                      </span>
                    ) : (
                      <span className="font-mono text-[11px] text-muted-foreground/60">—</span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section>
            <SectionLabel>Recent activity</SectionLabel>
            <div className="surface-card divide-y divide-border overflow-hidden">
              {state.activity.length === 0 ? (
                <p className="px-4 py-8 text-center text-[12px] text-muted-foreground">
                  Your activity will appear here as you learn.
                </p>
              ) : (
                state.activity.slice(0, 14).map((event) => (
                  <div key={event.id} className="flex items-center gap-3 px-4 py-2.5">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent/60" />
                    <div className="min-w-0 flex-1">
                      {event.href ? (
                        <Link to={event.href} className="text-[11.5px] text-foreground-muted hover:text-foreground">
                          {event.label}
                        </Link>
                      ) : (
                        <span className="text-[11.5px] text-foreground-muted">{event.label}</span>
                      )}
                    </div>
                    <span className="shrink-0 text-[9.5px] text-muted-foreground/70">
                      {relativeTime(event.at)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        <aside className="space-y-5" id="data">
          <section className="surface-card p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Study snapshot
            </p>
            <div className="mt-3 space-y-2.5 text-[12px]">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Check className="h-3.5 w-3.5" /> Lessons completed
                </span>
                <span className="font-mono text-foreground-muted">{progress.lessonsCompleted}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <FolderKanban className="h-3.5 w-3.5" /> Milestones complete
                </span>
                <span className="font-mono text-foreground-muted">{progress.milestonesCompleted}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" /> Assessment attempts
                </span>
                <span className="font-mono text-foreground-muted">{state.attempts.length}</span>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-2.5">
                <span className="text-muted-foreground">Notes</span>
                <span className="font-mono text-foreground-muted">{state.notes.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Bookmarks</span>
                <span className="font-mono text-foreground-muted">{state.bookmarks.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">ADRs</span>
                <span className="font-mono text-foreground-muted">{state.adrs.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Labs submitted</span>
                <span className="font-mono text-foreground-muted">
                  {
                    Object.values(state.labSubmissions).filter(
                      (submission) => submission.status === "submitted" || submission.status === "reviewed",
                    ).length
                  }
                </span>
              </div>
            </div>
          </section>

          <section className="surface-card p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Your data
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
              All progress lives in this browser under a single localStorage key. Export a JSON
              backup before clearing site data or moving machines.
            </p>
            <div className="mt-3 space-y-2">
              <Button variant="outline" size="sm" className="w-full justify-start" onClick={exportData}>
                <Download /> Export progress
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start"
                onClick={() => fileRef.current?.click()}
              >
                <Upload /> Import progress
              </Button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void importData(file);
                  event.target.value = "";
                }}
              />
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start text-danger hover:bg-danger-soft/40 hover:text-danger"
                onClick={() => setConfirmOpen(true)}
              >
                <RotateCcw /> Reset all progress
              </Button>
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-[9.5px] text-muted-foreground/70">
              <ShieldCheck className="h-3 w-3" /> No account, no server, no tracking.
            </p>
          </section>

          <section className="rounded-lg border border-border bg-surface-2/40 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Curriculum scope
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
              {stats.availableLessons} of {stats.lessons} lessons are authored today across{" "}
              {stages.length} stages. Progress will not jump when new lessons are published — the
              denominator only counts available content.
            </p>
          </section>
        </aside>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent title="Reset all progress" className="top-[22vh]">
          <div className="p-5">
            <p className="flex items-center gap-2 text-[14px] font-semibold text-foreground">
              <AlertTriangle className="h-4 w-4 text-danger" /> Reset everything?
            </p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
              This permanently deletes your completed lessons, attempts, notes, bookmarks,
              milestones, lab submissions and ADRs from this browser. Your theme preference is kept.
              Export a backup first if you might want this data later.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setConfirmOpen(false)}>
                Cancel
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  actions.resetProgress();
                  setConfirmOpen(false);
                  toast("All progress reset", { duration: 2000 });
                }}
              >
                <RotateCcw /> Reset progress
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
