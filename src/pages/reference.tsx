import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, FileText, Search } from "lucide-react";
import { Suspense, useMemo, useState } from "react";
import { LessonSkeleton } from "@/components/lesson/lesson-ui";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Breadcrumbs, PageContainer, SectionLabel } from "@/components/common";
import {
  entriesForHandbook,
  getHandbook,
  getReferenceEntry,
  handbooks,
  referenceEntries,
} from "@/lib/content/loaders";
import { NotFoundPage } from "@/pages/not-found";

export function ReferenceIndexPage() {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const value = query.trim().toLowerCase();
    if (!value) return referenceEntries.slice(0, 12);
    return referenceEntries.filter(
      (entry) =>
        entry.title.toLowerCase().includes(value) ||
        entry.summary.toLowerCase().includes(value) ||
        entry.tags.some((tag) => tag.toLowerCase().includes(value)),
    );
  }, [query]);

  return (
    <PageContainer>
      <header className="mb-8 max-w-3xl">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-strong">
          Reference library
        </p>
        <h1 className="text-[1.9rem] font-semibold leading-[1.12] tracking-[-0.03em] text-foreground sm:text-[2.2rem]">
          Curated engineering handbooks
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
          Four focused handbooks written for the problems RetailOS actually creates: the PHP runtime,
          Laravel internals, database engineering and backend architecture. Not exhaustive API
          documentation — the entries that change how you reason.
        </p>
        <div className="relative mt-5 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter reference entries…"
            className="pl-9"
          />
        </div>
      </header>

      <div className="mb-10 grid gap-3 sm:grid-cols-2">
        {handbooks.map((handbook) => {
          const entries = entriesForHandbook(handbook.slug);
          return (
            <Link
              key={handbook.slug}
              to={`/reference/${handbook.slug}`}
              className="surface-card group p-4 transition-colors hover:border-border-strong hover:bg-surface-2/30"
            >
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-accent" />
                <h2 className="text-[14px] font-semibold text-foreground">{handbook.title}</h2>
                <Badge variant="outline" className="ml-auto">
                  {entries.length} entries
                </Badge>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5" />
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
                {handbook.description}
              </p>
            </Link>
          );
        })}
      </div>

      <SectionLabel>{query.trim() ? "Matching entries" : "Suggested entries"}</SectionLabel>
      <div className="surface-card divide-y divide-border overflow-hidden">
        {filtered.length === 0 ? (
          <p className="px-4 py-10 text-center text-[12.5px] text-muted-foreground">
            No reference entries match “{query}”.
          </p>
        ) : (
          filtered.map((entry) => {
            const handbook = getHandbook(entry.handbookSlug);
            return (
              <Link
                key={entry.id}
                to={`/reference/${entry.handbookSlug}/${entry.slug}`}
                className="group flex items-start gap-3 px-4 py-3 transition-colors hover:bg-surface-2/40"
              >
                <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] font-medium text-foreground">{entry.title}</p>
                  <p className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground">{entry.summary}</p>
                </div>
                <span className="hidden shrink-0 font-mono text-[9.5px] text-muted-foreground/70 sm:inline">
                  {handbook?.title}
                </span>
                <ArrowRight className="mt-1 h-3 w-3 shrink-0 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5" />
              </Link>
            );
          })
        )}
      </div>
    </PageContainer>
  );
}

export function HandbookPage() {
  const { handbookSlug = "" } = useParams();
  const handbook = getHandbook(handbookSlug);
  if (!handbook) return <NotFoundPage />;
  const entries = entriesForHandbook(handbook.slug);

  return (
    <PageContainer>
      <Breadcrumbs items={[{ label: "Reference", href: "/reference" }, { label: handbook.title }]} />
      <header className="mt-5 mb-8 max-w-3xl">
        <Badge variant="accent">Handbook</Badge>
        <h1 className="mt-3 text-[1.85rem] font-semibold leading-[1.13] tracking-[-0.03em] text-foreground sm:text-[2.15rem]">
          {handbook.title}
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">{handbook.description}</p>
        <p className="mt-3 text-[11px] text-muted-foreground">
          {entries.length} entries ·{" "}
          {entries.reduce((sum, entry) => sum + entry.readingMinutes, 0)} min total reading
        </p>
      </header>

      <div className="surface-card divide-y divide-border overflow-hidden">
        {entries.map((entry, index) => (
          <Link
            key={entry.id}
            to={`/reference/${handbook.slug}/${entry.slug}`}
            className="group flex items-start gap-4 px-4 py-4 transition-colors hover:bg-surface-2/40"
          >
            <span className="mt-0.5 font-mono text-[10px] text-muted-foreground/70">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13.5px] font-medium text-foreground">{entry.title}</p>
              <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">{entry.summary}</p>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {entry.tags.slice(0, 5).map((tag) => (
                  <span
                    key={tag}
                    className="rounded border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-[8.5px] text-muted-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <span className="shrink-0 font-mono text-[9.5px] text-muted-foreground/70">
              {entry.readingMinutes} min
            </span>
            <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5" />
          </Link>
        ))}
      </div>
    </PageContainer>
  );
}

export function ReferenceEntryPage() {
  const { handbookSlug = "", entrySlug = "" } = useParams();
  const handbook = getHandbook(handbookSlug);
  const entries = handbook ? entriesForHandbook(handbook.slug) : [];
  const index = entries.findIndex((entry) => entry.slug === entrySlug);
  const entry = entries[index];
  const resolved = getReferenceEntry(handbookSlug, entrySlug);

  if (!handbook || !entry || !resolved) return <NotFoundPage />;
  const Body = resolved.body;
  const prev = entries[index - 1];
  const next = entries[index + 1];

  return (
    <PageContainer>
      <Breadcrumbs
        items={[
          { label: "Reference", href: "/reference" },
          { label: handbook.title, href: `/reference/${handbook.slug}` },
          { label: entry.title },
        ]}
      />
      <article className="mt-5 max-w-[76ch]">
        <header className="border-b border-border pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">{handbook.title}</Badge>
            <span className="font-mono text-[10px] text-muted-foreground">
              {entry.readingMinutes} min read
            </span>
          </div>
          <h1 className="mt-3 text-[1.85rem] font-semibold leading-[1.15] tracking-[-0.03em] text-foreground">
            {entry.title}
          </h1>
          <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">{entry.summary}</p>
          <div className="mt-3 flex flex-wrap gap-1">
            {entry.tags.map((tag) => (
              <span
                key={tag}
                className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
        </header>
        <div className="prose-academy mt-8 pb-16">
          {Body ? (
            <Suspense fallback={<LessonSkeleton />}>
              <Body />
            </Suspense>
          ) : (
            <p className="text-[13px] text-muted-foreground">This entry is being prepared.</p>
          )}
        </div>
        <nav className="grid gap-3 border-t border-border pt-6 sm:grid-cols-2">
          {prev ? (
            <Link to={`/reference/${handbook.slug}/${prev.slug}`} className="group rounded-lg border border-border bg-surface p-3.5 hover:bg-surface-2/50">
              <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                <ArrowLeft className="h-3 w-3" /> Previous entry
              </span>
              <span className="mt-1 block text-[12.5px] font-medium text-foreground">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link to={`/reference/${handbook.slug}/${next.slug}`} className="group rounded-lg border border-border bg-surface p-3.5 text-right hover:bg-surface-2/50">
              <span className="flex items-center justify-end gap-1.5 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                Next entry <ArrowRight className="h-3 w-3" />
              </span>
              <span className="mt-1 block text-[12.5px] font-medium text-foreground">{next.title}</span>
            </Link>
          ) : null}
        </nav>
      </article>
    </PageContainer>
  );
}
