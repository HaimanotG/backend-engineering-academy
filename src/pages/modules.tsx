import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Clock, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/data-display";
import { PageContainer } from "@/components/common";
import { moduleHref, modules, modulesForStage, stages } from "@/lib/content/loaders";
import { moduleStats } from "@/lib/progress";
import { useAcademy } from "@/lib/store/academy-store";
import { cn, formatHours, formatPercent } from "@/lib/utils";

const statusOptions = [
  { id: "all", label: "All" },
  { id: "available", label: "Available" },
  { id: "outline", label: "Outline" },
] as const;

export function ModulesPage() {
  const { state } = useAcademy();
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState("all");
  const [status, setStatus] = useState<(typeof statusOptions)[number]["id"]>("all");
  const completed = new Set(state.completedLessons);

  const filtered = useMemo(() => {
    const value = query.trim().toLowerCase();
    return modules.filter((module) => {
      if (stage !== "all" && module.stageSlug !== stage) return false;
      if (status === "available" && module.status !== "available") return false;
      if (status === "outline" && module.status === "available") return false;
      if (!value) return true;
      return (
        module.title.toLowerCase().includes(value) ||
        module.summary.toLowerCase().includes(value) ||
        module.topics.some((topic) => topic.toLowerCase().includes(value))
      );
    });
  }, [query, stage, status]);

  const grouped = stages
    .map((item) => ({
      stage: item,
      items: modulesForStage(item.slug).filter((module) => filtered.includes(module)),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <PageContainer>
      <header className="mb-7 max-w-3xl">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-strong">
          Catalog
        </p>
        <h1 className="text-[1.9rem] font-semibold leading-[1.12] tracking-[-0.03em] text-foreground sm:text-[2.2rem]">
          All modules
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
          The full RetailOS curriculum. Modules marked as outline have complete lesson
          specifications, objectives and outcomes, but their lesson bodies are still being written.
        </p>
      </header>

      <div className="mb-7 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative max-w-md flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter by title, topic or summary…"
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={stage}
            onChange={(event) => setStage(event.target.value)}
            className="h-9 rounded-md border border-border bg-surface px-2.5 text-[12px] text-foreground"
            aria-label="Filter by stage"
          >
            <option value="all">All stages</option>
            {stages.map((item) => (
              <option key={item.slug} value={item.slug}>
                Stage {item.number} — {item.shortTitle}
              </option>
            ))}
          </select>
          <div className="flex rounded-md border border-border bg-surface p-0.5">
            {statusOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setStatus(option.id)}
                className={cn(
                  "rounded px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                  status === option.id
                    ? "bg-surface-2 text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
          <span className="text-[11px] tabular-nums text-muted-foreground">
            {filtered.length} modules
          </span>
        </div>
      </div>

      {grouped.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border px-6 py-14 text-center">
          <p className="text-[13px] font-medium text-foreground">No modules match those filters.</p>
          <p className="mt-1 text-[12px] text-muted-foreground">
            Clear the search or choose a different stage.
          </p>
        </div>
      ) : (
        <div className="space-y-9">
          {grouped.map(({ stage: stageItem, items }) => (
            <section key={stageItem.slug}>
              <div className="mb-3 flex items-center gap-2.5">
                <span className="font-mono text-[10px] text-muted-foreground">
                  S{stageItem.number}
                </span>
                <h2 className="text-[12px] font-semibold uppercase tracking-[0.13em] text-foreground">
                  {stageItem.title}
                </h2>
                <span className="text-[10.5px] text-muted-foreground">
                  {items.length} modules
                </span>
              </div>
              <div className="surface-card divide-y divide-border overflow-hidden">
                {items.map((module) => {
                  const mStats = moduleStats(module, completed);
                  return (
                    <Link
                      key={module.slug}
                      to={moduleHref(module)}
                      className="group flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-surface-2/40 sm:flex-row sm:items-center"
                    >
                      <span className="flex h-9 w-11 shrink-0 items-center justify-center rounded border border-border bg-surface-2 font-mono text-[10px] text-muted-foreground">
                        {String(module.number).padStart(2, "0")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-[13.5px] font-medium text-foreground">
                            {module.title}
                          </h3>
                          {module.status === "available" ? (
                            <Badge variant="accent">Available</Badge>
                          ) : (
                            <Badge variant="muted">Outline</Badge>
                          )}
                        </div>
                        <p className="mt-0.5 line-clamp-1 text-[11.5px] text-muted-foreground">
                          {module.summary}
                        </p>
                      </div>
                      <div className="flex items-center gap-4 text-[10.5px] text-muted-foreground sm:shrink-0">
                        <span className="hidden items-center gap-1 md:inline-flex">
                          <Clock className="h-3 w-3" /> {formatHours(module.estimatedHours)}
                        </span>
                        <span className="hidden md:inline">{module.lessons.length} lessons</span>
                        <span className="capitalize">{module.level}</span>
                        {mStats.percent !== null ? (
                          <span className="flex w-24 items-center gap-2">
                            <Progress value={mStats.percent} className="h-0.5" />
                            <span className="w-8 text-right font-mono">
                              {formatPercent(mStats.percent)}
                            </span>
                          </span>
                        ) : (
                          <span className="w-24 text-right text-muted-foreground/60">not started</span>
                        )}
                        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </PageContainer>
  );
}
