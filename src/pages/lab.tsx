import { Suspense, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  FlaskConical,
  GitBranch,
  Send,
  Target,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, NativeSelect, Textarea } from "@/components/ui/input";
import { Breadcrumbs, PageContainer } from "@/components/common";
import { LessonSkeleton } from "@/components/lesson/lesson-ui";
import { useCodeEnhancement } from "@/components/mdx/code-enhancer";
import { getLab, getLabBody, getModule } from "@/lib/content/loaders";
import { useAcademy } from "@/lib/store/academy-store";
import { formatDuration } from "@/lib/utils";
import type { LabSubmissionStatus } from "@/types/academy";
import { NotFoundPage } from "@/pages/not-found";

const statusOptions: Array<{ value: LabSubmissionStatus; label: string }> = [
  { value: "not-started", label: "Not started" },
  { value: "in-progress", label: "In progress" },
  { value: "submitted", label: "Submitted for review" },
  { value: "reviewed", label: "Reviewed / complete" },
];

export function LabPage() {
  const { labSlug = "" } = useParams();
  const lab = getLab(labSlug);
  const { state, actions } = useAcademy();
  const contentRef = useRef<HTMLDivElement>(null);
  useCodeEnhancement(contentRef, labSlug);

  const existing = state.labSubmissions[labSlug];
  const [status, setStatus] = useState<LabSubmissionStatus>(existing?.status ?? "not-started");
  const [repoUrl, setRepoUrl] = useState(existing?.repoUrl ?? "");
  const [notes, setNotes] = useState(existing?.notes ?? "");

  if (!lab) return <NotFoundPage />;

  const Body = getLabBody(lab);
  const relatedModules = lab.moduleSlugs.map((slug) => getModule(slug)).filter(Boolean);

  const save = () => {
    actions.setLabSubmission(lab.slug, {
      status,
      repoUrl: repoUrl.trim() || undefined,
      notes: notes.trim() || undefined,
      updatedAt: new Date().toISOString(),
    });
    toast.success("Lab progress saved", { duration: 1800 });
  };

  return (
    <PageContainer>
      <Breadcrumbs
        items={[
          { label: "Labs", href: "/labs" },
          { label: `Lab ${String(lab.order).padStart(2, "0")}` },
          { label: lab.title },
        ]}
      />

      <header className="mt-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="accent">Lab {String(lab.order).padStart(2, "0")}</Badge>
          <Badge variant="outline" className="capitalize">
            {lab.difficulty}
          </Badge>
          {existing ? (
            <Badge variant={existing.status === "reviewed" ? "success" : "info"}>
              {statusOptions.find((option) => option.value === existing.status)?.label}
            </Badge>
          ) : null}
        </div>
        <h1 className="mt-3 max-w-3xl text-[1.85rem] font-semibold leading-[1.13] tracking-[-0.03em] text-foreground sm:text-[2.15rem]">
          {lab.title}
        </h1>
        <p className="mt-3 max-w-3xl text-[14px] leading-relaxed text-muted-foreground">{lab.summary}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11.5px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" /> {formatDuration(lab.estimatedMinutes)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Target className="h-3.5 w-3.5" /> {lab.skills.length} skills assessed
          </span>
          {relatedModules.length > 0 ? (
            <span className="flex flex-wrap items-center gap-1">
              Modules:
              {relatedModules.map((module) =>
                module ? (
                  <Link
                    key={module.slug}
                    to={`/learn/${module.stage.slug}/${module.slug}`}
                    className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[9.5px] text-muted-foreground hover:text-foreground"
                  >
                    {module.code}
                  </Link>
                ) : null,
              )}
            </span>
          ) : null}
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_310px]">
        <article ref={contentRef} className="prose-academy min-w-0 pb-16">
          {Body ? (
            <Suspense fallback={<LessonSkeleton />}>
              <Body />
            </Suspense>
          ) : (
            <div className="rounded-lg border border-dashed border-border p-8 text-center">
              <FlaskConical className="mx-auto h-5 w-5 text-muted-foreground" />
              <p className="mt-2 text-[13px] text-muted-foreground">The lab brief is being prepared.</p>
            </div>
          )}
        </article>

        <aside className="space-y-5">
          <section className="surface-card p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Submission tracker
            </p>
            <div className="mt-3 space-y-3">
              <div>
                <Label htmlFor="lab-status">Status</Label>
                <NativeSelect
                  id="lab-status"
                  value={status}
                  onChange={(event) => setStatus(event.target.value as LabSubmissionStatus)}
                  className="mt-1"
                >
                  {statusOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </NativeSelect>
              </div>
              <div>
                <Label htmlFor="lab-repo" className="flex items-center gap-1.5">
                  <GitBranch className="h-3.5 w-3.5" /> Repository or PR URL
                </Label>
                <Input
                  id="lab-repo"
                  value={repoUrl}
                  onChange={(event) => setRepoUrl(event.target.value)}
                  placeholder="https://github.com/you/retailos/pull/…"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="lab-notes">Reflection notes</Label>
                <Textarea
                  id="lab-notes"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="What did you learn? What would you change next time?"
                  className="mt-1 min-h-[90px] text-[12.5px]"
                />
              </div>
              <Button size="sm" className="w-full" onClick={save}>
                <Send /> Save submission
              </Button>
              {existing?.updatedAt ? (
                <p className="text-center text-[10px] text-muted-foreground">
                  Last updated {new Date(existing.updatedAt).toLocaleString()}
                </p>
              ) : null}
            </div>
          </section>

          <section className="surface-card p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Skills you will prove
            </p>
            <ul className="mt-2.5 space-y-1.5">
              {lab.skills.map((skill) => (
                <li key={skill} className="flex items-start gap-2 text-[11.5px] text-foreground-muted">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                  {skill}
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-lg border border-border bg-surface-2/40 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              How labs work
            </p>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted-foreground">
              Build the lab in your own repository. Use the brief's acceptance criteria as your
              definition of done, and paste the PR link here when you are ready. Status tracking is
              local to this browser.
            </p>
            <Link
              to="/labs"
              className="mt-2.5 inline-flex items-center gap-1 text-[11.5px] font-medium text-link hover:underline"
            >
              <ArrowLeft className="h-3 w-3" /> All labs
            </Link>
          </section>
        </aside>
      </div>
    </PageContainer>
  );
}
