import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Loader2, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { PageContainer } from "@/components/common";
import {
  ensureSearchIndex,
  groupResults,
  searchContent,
  type SearchResult,
} from "@/lib/search";
import { cn } from "@/lib/utils";

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const initial = params.get("q") ?? "";
  const [query, setQuery] = useState(initial);
  const [ready, setReady] = useState(false);
  const [building, setBuilding] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setBuilding(true);
    ensureSearchIndex()
      .then(() => {
        if (!cancelled) setReady(true);
      })
      .finally(() => {
        if (!cancelled) setBuilding(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const current = params.get("q") ?? "";
    if (current === query) return;
    const timeout = window.setTimeout(() => {
      const next = new URLSearchParams(params);
      if (query.trim()) next.set("q", query.trim());
      else next.delete("q");
      setParams(next, { replace: true });
    }, 260);
    return () => window.clearTimeout(timeout);
  }, [query, params, setParams]);

  const results = useMemo(
    () => (ready && query.trim() ? searchContent(query, 60) : []),
    [ready, query],
  );
  const groups = useMemo(() => groupResults(results), [results]);

  return (
    <PageContainer>
      <header className="mb-6 max-w-3xl">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-strong">
          Search
        </p>
        <h1 className="text-[1.9rem] font-semibold leading-[1.12] tracking-[-0.03em] text-foreground sm:text-[2.2rem]">
          Search the academy
        </h1>
        <div className="relative mt-5">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search lessons, modules, labs, reference entries, glossary…"
            className="h-11 pl-10 text-[13.5px]"
            autoFocus
          />
          {building ? (
            <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
          ) : null}
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">
          {query.trim()
            ? ready
              ? `${results.length} result${results.length === 1 ? "" : "s"} for “${query.trim()}”`
              : "Building the search index…"
            : "Searches lesson bodies, module metadata, lab briefs, reference entries, glossary and cheat sheets."}
        </p>
      </header>

      {query.trim() && ready && groups.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border px-6 py-16 text-center">
          <p className="text-[13px] font-medium text-foreground">No matches.</p>
          <p className="mt-1 text-[12px] text-muted-foreground">
            Try a broader term, a concept name, or a language feature.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {groups.map((group) => (
            <section key={group.type}>
              <div className="mb-2.5 flex items-center gap-2">
                <h2 className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                  {group.label}
                </h2>
                <span className="font-mono text-[10px] text-muted-foreground/70">
                  {group.items.length}
                </span>
              </div>
              <div className="surface-card divide-y divide-border overflow-hidden">
                {group.items.map((result) => (
                  <ResultRow key={result.id} result={result} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {!query.trim() ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            ["Zend Engine", "How PHP compiles and executes code"],
            ["PHP-FPM", "Process management and request lifecycle"],
            ["copy-on-write", "Array value semantics and memory"],
            ["N+1 queries", "The database performance trap"],
            ["idempotency", "Safe retries in procurement workflows"],
            ["row locking", "Concurrency and stock reservations"],
          ].map(([term, description]) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              className="surface-card flex items-center gap-3 p-3.5 text-left transition-colors hover:bg-surface-2/40"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded border border-border bg-surface-2 font-mono text-[9px] text-muted-foreground">
                ⌕
              </span>
              <span>
                <span className="block text-[12.5px] font-medium text-foreground">{term}</span>
                <span className="block text-[10.5px] text-muted-foreground">{description}</span>
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </PageContainer>
  );
}

function ResultRow({ result }: { result: SearchResult }) {
  const tone =
    result.type === "lesson"
      ? "text-accent-strong"
      : result.type === "lab"
        ? "text-info"
        : "text-muted-foreground";
  return (
    <Link
      to={result.url}
      className="group flex items-start gap-3 px-4 py-3 transition-colors hover:bg-surface-2/40"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12.5px] font-medium text-foreground">{result.title}</span>
          {result.stage ? (
            <span className={cn("font-mono text-[9px] uppercase tracking-wide", tone)}>
              {result.stage}
            </span>
          ) : null}
        </div>
        <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-relaxed text-muted-foreground">
          {result.summary}
        </p>
      </div>
      <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
    </Link>
  );
}
