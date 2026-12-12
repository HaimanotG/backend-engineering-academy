import { useMemo, useState } from "react";
import { BookOpen, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { PageContainer } from "@/components/common";
import { glossary } from "@/lib/content/loaders";
import { cn } from "@/lib/utils";
import type { GlossaryTerm } from "@/types/academy";

const categories: Array<GlossaryTerm["category"] | "All"> = [
  "All",
  "PHP",
  "Laravel",
  "Database",
  "Architecture",
  "Operations",
];

export function GlossaryPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>("All");

  const filtered = useMemo(() => {
    const value = query.trim().toLowerCase();
    return glossary.filter((term) => {
      if (category !== "All" && term.category !== category) return false;
      if (!value) return true;
      return (
        term.term.toLowerCase().includes(value) ||
        term.definition.toLowerCase().includes(value) ||
        (term.related ?? []).some((item) => item.toLowerCase().includes(value))
      );
    });
  }, [query, category]);

  const groups = useMemo(() => {
    const map = new Map<string, GlossaryTerm[]>();
    for (const term of filtered) {
      const letter = /[a-z]/i.test(term.term[0]) ? term.term[0].toUpperCase() : "#";
      const list = map.get(letter) ?? [];
      list.push(term);
      map.set(letter, list);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  return (
    <PageContainer>
      <header className="mb-7 max-w-3xl">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-strong">
          Vocabulary
        </p>
        <h1 className="text-[1.9rem] font-semibold leading-[1.12] tracking-[-0.03em] text-foreground sm:text-[2.2rem]">
          Engineering glossary
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
          {glossary.length} terms used across the curriculum, written as working definitions rather
          than dictionary entries. Each definition states what the concept changes in practice.
        </p>
      </header>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative max-w-md flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search terms…"
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={cn(
                "rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors",
                category === item
                  ? "bg-surface-2 text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item}
            </button>
          ))}
        </div>
        <span className="text-[11px] tabular-nums text-muted-foreground sm:ml-auto">
          {filtered.length} terms
        </span>
      </div>

      {groups.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border px-6 py-14 text-center">
          <BookOpen className="mx-auto h-5 w-5 text-muted-foreground" />
          <p className="mt-2 text-[13px] font-medium text-foreground">No terms match.</p>
          <p className="mt-1 text-[12px] text-muted-foreground">Try a broader search.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {groups.map(([letter, terms]) => (
            <section key={letter} id={`letter-${letter}`} className="scroll-mt-20">
              <div className="mb-3 flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded border border-border bg-surface-2 font-mono text-[11px] text-muted-foreground">
                  {letter}
                </span>
                <div className="h-px flex-1 bg-border" />
              </div>
              <dl className="grid gap-3 md:grid-cols-2">
                {terms
                  .slice()
                  .sort((a, b) => a.term.localeCompare(b.term))
                  .map((term) => (
                    <div
                      key={term.id}
                      id={term.id}
                      className="surface-card scroll-mt-20 p-4"
                    >
                      <dt className="flex flex-wrap items-baseline gap-2">
                        <span className="text-[13.5px] font-semibold text-foreground">{term.term}</span>
                        <span className="rounded border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-[8.5px] uppercase tracking-wide text-muted-foreground">
                          {term.category}
                        </span>
                      </dt>
                      <dd className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
                        {term.definition}
                      </dd>
                      {term.related && term.related.length > 0 ? (
                        <dd className="mt-2 flex flex-wrap gap-1">
                          {term.related.map((related) => (
                            <span
                              key={related}
                              className="rounded border border-border bg-surface-2 px-1.5 py-0.5 text-[9px] text-muted-foreground"
                            >
                              {related}
                            </span>
                          ))}
                        </dd>
                      ) : null}
                    </div>
                  ))}
              </dl>
            </section>
          ))}
        </div>
      )}
    </PageContainer>
  );
}
