import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  CircleDot,
  FileText,
  FolderKanban,
  Layers,
  Pencil,
  Plus,
  Server,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, NativeSelect, Textarea } from "@/components/ui/input";
import { Progress } from "@/components/ui/data-display";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/overlay";
import { PageContainer, SectionLabel, Stat } from "@/components/common";
import { getModule, getStage, project } from "@/lib/content/loaders";
import { useAcademy } from "@/lib/store/academy-store";
import { cn, formatDate, initials } from "@/lib/utils";
import type { ADR, ADRTemplate, MilestoneStatus } from "@/types/academy";

const statusOrder: MilestoneStatus[] = ["not-started", "in-progress", "complete"];

const statusLabel: Record<MilestoneStatus, string> = {
  "not-started": "Not started",
  "in-progress": "In progress",
  complete: "Complete",
};

const adrStatusStyles: Record<ADR["status"], string> = {
  proposed: "border-info/40 bg-info-soft/50 text-info",
  accepted: "border-success/40 bg-success-soft/50 text-success",
  superseded: "border-border bg-surface-2 text-muted-foreground",
  rejected: "border-danger/40 bg-danger-soft/50 text-danger",
};

function MilestoneItem({ milestone }: { milestone: NonNullable<typeof project>["milestones"][number] }) {
  const { state, actions } = useAcademy();
  const current = state.milestones[milestone.id] ?? "not-started";
  const stage = getStage(milestone.stageSlug);
  const [expanded, setExpanded] = useState(false);

  const cycle = () => {
    const next = statusOrder[(statusOrder.indexOf(current) + 1) % statusOrder.length];
    actions.setMilestone(milestone.id, next, milestone.title);
  };

  return (
    <li className="relative pl-7">
      <span className="absolute left-0 top-1 flex h-4 w-4 items-center justify-center">
        {current === "complete" ? (
          <CheckCircle2 className="h-4 w-4 text-success" />
        ) : current === "in-progress" ? (
          <CircleDot className="h-4 w-4 text-accent" />
        ) : (
          <Circle className="h-4 w-4 text-muted-foreground/40" />
        )}
      </span>
      <span className="absolute bottom-0 left-[7px] top-6 w-px bg-border" aria-hidden="true" />
      <div className="pb-5">
        <div className="flex flex-wrap items-start gap-2">
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            className="text-left text-[12.5px] font-medium text-foreground hover:underline"
          >
            {milestone.title}
          </button>
          <span className="font-mono text-[9px] uppercase tracking-wide text-muted-foreground/70">
            Stage {stage ? `${stage.number} · ${stage.shortTitle}` : milestone.stageSlug}
          </span>
          <button
            type="button"
            onClick={cycle}
            className={cn(
              "ml-auto rounded-full border px-2 py-0.5 text-[9.5px] font-medium transition-colors",
              current === "complete"
                ? "border-success/40 bg-success-soft/50 text-success"
                : current === "in-progress"
                  ? "border-accent/40 bg-accent-soft/50 text-accent-strong"
                  : "border-border bg-surface text-muted-foreground hover:text-foreground",
            )}
          >
            {statusLabel[current]}
          </button>
        </div>
        <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">{milestone.summary}</p>
        {expanded ? (
          <div className="mt-3 grid gap-3 rounded-md border border-border bg-surface-2/40 p-3 sm:grid-cols-2">
            <div>
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.11em] text-muted-foreground">
                Acceptance criteria
              </p>
              <ul className="mt-1.5 space-y-1">
                {milestone.acceptanceCriteria.map((item) => (
                  <li key={item} className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-foreground-muted">
                    <span className="mt-1.5 h-0.5 w-0.5 shrink-0 rounded-full bg-accent" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.11em] text-muted-foreground">
                Deliverables
              </p>
              <ul className="mt-1.5 space-y-1">
                {milestone.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-foreground-muted">
                    <FileText className="mt-0.5 h-2.5 w-2.5 shrink-0 text-muted-foreground" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex flex-wrap gap-1">
                {milestone.moduleSlugs.map((slug) => {
                  const module = getModule(slug);
                  return module ? (
                    <Link
                      key={slug}
                      to={`/learn/${module.stage.slug}/${module.slug}`}
                      className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[8.5px] text-muted-foreground hover:text-foreground"
                    >
                      {module.code}
                    </Link>
                  ) : null;
                })}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </li>
  );
}

function ADRDialog({
  template,
  initial,
  trigger,
}: {
  template?: ADRTemplate;
  initial?: ADR;
  trigger: React.ReactNode;
}) {
  const { actions } = useAcademy();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(initial?.title ?? template?.title.replace(/\?$/, "") ?? "");
  const [status, setStatus] = useState<ADR["status"]>(initial?.status ?? "proposed");
  const [context, setContext] = useState(
    initial?.context ?? (template ? `We are deciding: ${template.question}\n\nWhy now: ` : ""),
  );
  const [decision, setDecision] = useState(initial?.decision ?? "");
  const [consequences, setConsequences] = useState(initial?.consequences ?? "");
  const [alternatives, setAlternatives] = useState(initial?.alternatives ?? "");

  const save = () => {
    if (!title.trim()) {
      toast.error("Give the decision a title");
      return;
    }
    const adr: ADR = {
      id: initial?.id ?? globalThis.crypto?.randomUUID?.() ?? String(Date.now()),
      title: title.trim(),
      status,
      date: initial?.date ?? new Date().toISOString(),
      context,
      decision,
      consequences,
      alternatives,
    };
    actions.saveADR(adr);
    toast.success(initial ? "ADR updated" : "Architecture decision recorded");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent
        title={initial ? "Edit architecture decision" : "New architecture decision"}
        className="top-[6vh] max-h-[86vh] overflow-y-auto"
      >
        <div className="border-b border-border px-5 py-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-accent-strong">
            Architecture Decision Record
          </p>
          <p className="mt-0.5 text-[13px] font-medium text-foreground">
            {initial ? "Edit decision" : "Record a decision"}
          </p>
        </div>
        <div className="space-y-4 p-5">
          <div>
            <Label htmlFor="adr-title">Title</Label>
            <Input
              id="adr-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Use PostgreSQL advisory locks for stock reservation"
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="adr-status">Status</Label>
            <NativeSelect
              id="adr-status"
              value={status}
              onChange={(event) => setStatus(event.target.value as ADR["status"])}
              className="mt-1"
            >
              {(["proposed", "accepted", "superseded", "rejected"] as const).map((value) => (
                <option key={value} value={value} className="capitalize">
                  {value}
                </option>
              ))}
            </NativeSelect>
          </div>
          {[
            ["Context", context, setContext, "What forces are at play? Constraints, scale, team, risk."],
            ["Decision", decision, setDecision, "What are we doing, precisely?"],
            ["Consequences", consequences, setConsequences, "What becomes easier or harder? What do we accept?"],
            ["Alternatives considered", alternatives, setAlternatives, "What else did we evaluate, and why not?"],
          ].map(([label, value, setter, placeholder]) => (
            <div key={label as string}>
              <Label>{label as string}</Label>
              <Textarea
                value={value as string}
                onChange={(event) => (setter as (value: string) => void)(event.target.value)}
                placeholder={placeholder as string}
                className="mt-1 min-h-[80px] text-[12.5px]"
              />
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between border-t border-border px-5 py-3">
          <span className="text-[10.5px] text-muted-foreground">Stored locally with your progress.</span>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={save}>
              {initial ? "Save changes" : "Record decision"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function ProjectPage() {
  const { state, actions } = useAcademy();
  const [tab, setTab] = useState<"overview" | "roadmap" | "decisions">("overview");

  const milestones = project?.milestones ?? [];
  const completed = milestones.filter((milestone) => state.milestones[milestone.id] === "complete").length;
  const inProgress = milestones.filter((milestone) => state.milestones[milestone.id] === "in-progress").length;
  const percent = milestones.length === 0 ? 0 : (completed / milestones.length) * 100;

  const stageGroups = useMemo(() => {
    const groups = new Map<string, typeof milestones>();
    for (const milestone of milestones) {
      const list = groups.get(milestone.stageSlug) ?? [];
      list.push(milestone);
      groups.set(milestone.stageSlug, list);
    }
    return Array.from(groups.entries());
  }, [milestones]);

  if (!project) {
    return (
      <PageContainer>
        <p className="text-[13px] text-muted-foreground">Project data is not available yet.</p>
      </PageContainer>
    );
  }

  return (
    <PageContainer wide>
      <header className="mb-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-strong">
              <FolderKanban className="h-3.5 w-3.5" /> Flagship project
            </p>
            <h1 className="mt-2 text-[1.9rem] font-semibold leading-[1.12] tracking-[-0.03em] text-foreground sm:text-[2.2rem]">
              {project.name}
            </h1>
            <p className="mt-1.5 text-[14px] text-muted-foreground">{project.tagline}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-[1.2rem] font-semibold tabular-nums text-foreground">
                {completed}
                <span className="text-[0.8rem] font-normal text-muted-foreground">/{milestones.length}</span>
              </p>
              <p className="text-[9.5px] uppercase tracking-[0.12em] text-muted-foreground">
                milestones complete
              </p>
            </div>
            <div className="w-24">
              <Progress value={percent} />
            </div>
          </div>
        </div>

        <div className="mt-5 flex gap-1 border-b border-border">
          {[
            ["overview", "Overview"],
            ["roadmap", "Roadmap & milestones"],
            ["decisions", `Architecture decisions (${state.adrs.length})`],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id as typeof tab)}
              className={cn(
                "-mb-px border-b-2 px-3 py-2 text-[12px] font-medium transition-colors",
                tab === id
                  ? "border-accent text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {tab === "overview" ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_310px]">
          <div className="space-y-6">
            <section className="surface-card p-5">
              <SectionLabel>Product overview</SectionLabel>
              <p className="whitespace-pre-line text-[13.5px] leading-relaxed text-foreground-muted">
                {project.overview}
              </p>
              <div className="mt-4 grid gap-4 border-t border-border pt-4 sm:grid-cols-3">
                <Stat value="Multi-tenant" label="Architecture" detail="Organisation-scoped data" />
                <Stat value="Modular" label="Monolith" detail="Bounded modules, one deploy" />
                <Stat value="API-first" label="Interface" detail="JSON API + workers" />
              </div>
            </section>

            <section>
              <SectionLabel>Technology stack</SectionLabel>
              <div className="surface-card divide-y divide-border overflow-hidden">
                {project.stack.map((item) => (
                  <div key={item.name} className="flex items-start gap-3 px-4 py-3">
                    <Server className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-baseline gap-2 text-[12.5px] font-medium text-foreground">
                        {item.name}
                        <span className="rounded border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-[9px] font-normal text-muted-foreground">
                          {item.version}
                        </span>
                      </p>
                      <p className="mt-0.5 text-[11.5px] text-muted-foreground">{item.purpose}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <SectionLabel>Architecture</SectionLabel>
              <div className="surface-card p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="accent">{project.architecture.style}</Badge>
                </div>
                <p className="mt-2 text-[13px] leading-relaxed text-foreground-muted">
                  {project.architecture.summary}
                </p>
                <div className="mt-4 space-y-1.5">
                  {project.architecture.layers.map((layer, index) => (
                    <div
                      key={layer.name}
                      className="rounded-md border border-border bg-surface-2/40 px-3 py-2.5"
                      style={{ marginLeft: index * 8, marginRight: index * 8 }}
                    >
                      <p className="text-[12px] font-medium text-foreground">{layer.name}</p>
                      <p className="mt-0.5 text-[10.5px] text-muted-foreground">{layer.description}</p>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {layer.components.map((component) => (
                          <span
                            key={component}
                            className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[8.5px] text-muted-foreground"
                          >
                            {component}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>

          <aside className="space-y-5">
            <section className="surface-card p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Project health
              </p>
              <div className="mt-3 space-y-3 text-[12px]">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Complete</span>
                  <span className="font-mono text-success">{completed}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">In progress</span>
                  <span className="font-mono text-accent-strong">{inProgress}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Remaining</span>
                  <span className="font-mono text-foreground-muted">
                    {milestones.length - completed - inProgress}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-border pt-2.5">
                  <span className="text-muted-foreground">ADRs recorded</span>
                  <span className="font-mono text-foreground-muted">{state.adrs.length}</span>
                </div>
              </div>
            </section>

            <section className="surface-card p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                How to use the tracker
              </p>
              <ol className="mt-2 space-y-1.5">
                {[
                  "Read the stage modules before starting a milestone.",
                  "Move a milestone to in progress when you begin implementing.",
                  "Capture every non-obvious decision as an ADR while the context is fresh.",
                  "Only mark complete when the acceptance criteria are demonstrably met.",
                ].map((item, index) => (
                  <li key={item} className="flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
                    <span className="mt-px flex h-4 w-4 shrink-0 items-center justify-center rounded border border-border bg-surface-2 font-mono text-[8px]">
                      {index + 1}
                    </span>
                    {item}
                  </li>
                ))}
              </ol>
            </section>

            <section className="rounded-lg border border-border bg-surface-2/40 p-4">
              <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                <Layers className="h-3.5 w-3.5" /> Acceptance discipline
              </p>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted-foreground">
                Every milestone includes observable acceptance criteria. A milestone is complete
                when the criteria pass in CI — not when the code compiles locally.
              </p>
            </section>
          </aside>
        </div>
      ) : null}

      {tab === "roadmap" ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_290px]">
          <div className="surface-card p-5">
            <SectionLabel>Project milestones</SectionLabel>
            <div className="space-y-6">
              {stageGroups.map(([stageSlug, items]) => (
                <div key={stageSlug}>
                  <p className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">
                    <FolderKanban className="h-3 w-3" />
                    {stageSlug
                      ? stageSlug.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase())
                      : "General"}
                  </p>
                  <ul className="ml-1">
                    {items.map((milestone) => (
                      <MilestoneItem key={milestone.id} milestone={milestone} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <aside className="space-y-4">
            <section className="surface-card p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Milestone legend
              </p>
              <ul className="mt-2.5 space-y-2 text-[11.5px] text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Circle className="h-3.5 w-3.5 text-muted-foreground/40" /> Not started
                </li>
                <li className="flex items-center gap-2">
                  <CircleDot className="h-3.5 w-3.5 text-accent" /> In progress
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-success" /> Complete
                </li>
              </ul>
              <p className="mt-3 border-t border-border pt-3 text-[10.5px] leading-relaxed text-muted-foreground">
                Click the status badge to cycle. Click a milestone title to reveal acceptance
                criteria and deliverables.
              </p>
            </section>
            <section className="rounded-lg border border-border bg-surface-2/40 p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Related modules
              </p>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted-foreground">
                Milestones are sequenced against the curriculum. Complete the linked modules before
                attempting the implementation.
              </p>
              <Link
                to="/roadmap"
                className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-medium text-link hover:underline"
              >
                Open roadmap <ArrowRight className="h-3 w-3" />
              </Link>
            </section>
          </aside>
        </div>
      ) : null}

      {tab === "decisions" ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_290px]">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <SectionLabel className="mb-0">Your architecture decisions</SectionLabel>
              <ADRDialog
                trigger={
                  <Button size="sm">
                    <Plus /> New decision
                  </Button>
                }
              />
            </div>

            {state.adrs.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border px-6 py-12 text-center">
                <FileText className="mx-auto h-5 w-5 text-muted-foreground" />
                <p className="mt-2 text-[13px] font-medium text-foreground">No decisions recorded yet.</p>
                <p className="mx-auto mt-1 max-w-sm text-[11.5px] leading-relaxed text-muted-foreground">
                  Start from a template below or write your own. Strong engineers leave a trail of
                  reasoning, not just code.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {state.adrs.map((adr) => (
                  <article key={adr.id} className="surface-card p-4">
                    <div className="flex flex-wrap items-start gap-2">
                      <span className={cn("rounded-full border px-2 py-0.5 text-[9.5px] font-medium capitalize", adrStatusStyles[adr.status])}>
                        {adr.status}
                      </span>
                      <span className="font-mono text-[9.5px] text-muted-foreground">
                        {formatDate(adr.date)}
                      </span>
                      <div className="ml-auto flex items-center gap-1">
                        <ADRDialog
                          initial={adr}
                          trigger={
                            <Button variant="ghost" size="icon-xs" aria-label="Edit decision">
                              <Pencil />
                            </Button>
                          }
                        />
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          aria-label="Delete decision"
                          onClick={() => {
                            actions.deleteADR(adr.id);
                            toast("Decision deleted", { duration: 1600 });
                          }}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </div>
                    <h2 className="mt-2 text-[14px] font-semibold text-foreground">{adr.title}</h2>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {[
                        ["Context", adr.context],
                        ["Decision", adr.decision],
                        ["Consequences", adr.consequences],
                        ["Alternatives", adr.alternatives],
                      ].map(([label, value]) => (
                        <div key={label}>
                          <p className="text-[9.5px] font-semibold uppercase tracking-[0.11em] text-muted-foreground">
                            {label}
                          </p>
                          <p className="mt-0.5 whitespace-pre-line text-[11.5px] leading-relaxed text-foreground-muted">
                            {value || "—"}
                          </p>
                        </div>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            )}

            <section>
              <SectionLabel>Decision templates</SectionLabel>
              <div className="grid gap-3 sm:grid-cols-2">
                {project.adrTemplates.map((template) => (
                  <div key={template.id} className="surface-card flex flex-col p-4">
                    <p className="text-[12.5px] font-medium text-foreground">{template.title}</p>
                    <p className="mt-1 flex-1 text-[11px] leading-relaxed text-muted-foreground">
                      {template.question}
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="font-mono text-[9px] uppercase tracking-wide text-muted-foreground/70">
                        {template.id.toUpperCase()}
                      </span>
                      <ADRDialog
                        template={template}
                        trigger={
                          <Button variant="outline" size="sm">
                            Use template
                          </Button>
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <aside className="space-y-4">
            <section className="surface-card p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Why ADRs matter
              </p>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted-foreground">
                Retros answer “what happened.” ADRs answer “why did we choose this?” Six months
                later, the second question is far more expensive to reconstruct.
              </p>
            </section>
            <section className="surface-card p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                A useful ADR
              </p>
              <ul className="mt-2 space-y-1.5">
                {[
                  "Names the forces and constraints.",
                  "States the decision in one unambiguous sentence.",
                  "Honestly records the consequences, including the bad ones.",
                  "Lists the alternatives that were rejected.",
                  "Has a status and a date.",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
            <div className="flex items-center gap-2 rounded-lg border border-border bg-surface-2/40 p-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface text-[9px] font-semibold text-muted-foreground">
                {initials("RetailOS Team")}
              </span>
              <p className="text-[10.5px] leading-relaxed text-muted-foreground">
                Treat these as the project's living decision log.
              </p>
            </div>
          </aside>
        </div>
      ) : null}
    </PageContainer>
  );
}
