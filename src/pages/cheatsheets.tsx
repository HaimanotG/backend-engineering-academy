import { Suspense, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, Zap } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Breadcrumbs, PageContainer } from "@/components/common";
import { useCodeEnhancement } from "@/components/mdx/code-enhancer";
import { cheatsheets, getCheatsheet } from "@/lib/content/loaders";
import { isBookmarked, useAcademy } from "@/lib/store/academy-store";
import { NotFoundPage } from "@/pages/not-found";

export function CheatsheetsPage() {
  const { state, actions } = useAcademy();
  const groups = new Map<string, typeof cheatsheets>();
  for (const sheet of cheatsheets) {
    const list = groups.get(sheet.category) ?? [];
    list.push(sheet);
    groups.set(sheet.category, list);
  }

  return (
    <PageContainer>
      <header className="mb-8 max-w-3xl">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-strong">
          Quick reference
        </p>
        <h1 className="text-[1.9rem] font-semibold leading-[1.12] tracking-[-0.03em] text-foreground sm:text-[2.2rem]">
          Cheat sheets
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
          Dense, printable summaries for the material you will reach for repeatedly. Each sheet is a
          single page of syntax, commands, rules of thumb and traps.
        </p>
      </header>

      <div className="space-y-8">
        {Array.from(groups.entries()).map(([category, sheets]) => (
          <section key={category}>
            <h2 className="mb-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              {category}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {sheets.map((sheet) => {
                const bookmarked = isBookmarked(state, sheet.slug, "cheatsheet");
                return (
                  <div key={sheet.slug} className="surface-card group relative p-4">
                    <div className="flex items-center gap-2">
                      <Zap className="h-3.5 w-3.5 text-accent" />
                      <Badge variant="outline">{sheet.category}</Badge>
                      <button
                        type="button"
                        onClick={() => {
                          const added = actions.toggleBookmark({
                            refType: "cheatsheet",
                            refId: sheet.slug,
                            title: sheet.title,
                            subtitle: `Cheat sheet · ${sheet.category}`,
                            url: `/cheatsheets/${sheet.slug}`,
                          });
                          toast(added ? "Bookmarked" : "Bookmark removed", { duration: 1500 });
                        }}
                        className="ml-auto inline-flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:bg-surface-2 hover:text-foreground"
                        aria-label="Bookmark cheat sheet"
                      >
                        {bookmarked ? (
                          <BookmarkCheck className="h-3.5 w-3.5 text-accent" />
                        ) : (
                          <Bookmark className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                    <Link to={`/cheatsheets/${sheet.slug}`} className="mt-2 block">
                      <h3 className="text-[14px] font-semibold text-foreground group-hover:underline">
                        {sheet.title}
                      </h3>
                      <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
                        {sheet.summary}
                      </p>
                      <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-link">
                        Open sheet <ArrowRight className="h-3 w-3" />
                      </span>
                    </Link>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </PageContainer>
  );
}

export function CheatsheetPage() {
  const { sheetSlug = "" } = useParams();
  const resolved = getCheatsheet(sheetSlug);
  const { state, actions } = useAcademy();
  const contentRef = useRef<HTMLDivElement>(null);
  useCodeEnhancement(contentRef, sheetSlug);

  if (!resolved) return <NotFoundPage />;
  const { sheet, body: Body } = resolved;
  const bookmarked = isBookmarked(state, sheet.slug, "cheatsheet");
  const index = cheatsheets.findIndex((item) => item.slug === sheet.slug);
  const prev = cheatsheets[index - 1];
  const next = cheatsheets[index + 1];

  return (
    <PageContainer>
      <Breadcrumbs items={[{ label: "Cheat sheets", href: "/cheatsheets" }, { label: sheet.title }]} />
      <header className="mt-5 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Badge variant="accent">{sheet.category}</Badge>
          <h1 className="mt-3 text-[1.85rem] font-semibold leading-[1.15] tracking-[-0.03em] text-foreground">
            {sheet.title}
          </h1>
          <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-muted-foreground">
            {sheet.summary}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            const added = actions.toggleBookmark({
              refType: "cheatsheet",
              refId: sheet.slug,
              title: sheet.title,
              subtitle: `Cheat sheet · ${sheet.category}`,
              url: `/cheatsheets/${sheet.slug}`,
            });
            toast(added ? "Bookmarked" : "Bookmark removed", { duration: 1500 });
          }}
        >
          {bookmarked ? <BookmarkCheck className="text-accent" /> : <Bookmark />}
          {bookmarked ? "Bookmarked" : "Bookmark"}
        </Button>
      </header>

      <article ref={contentRef} className="prose-academy mt-8 max-w-[82ch] pb-16">
        {Body ? (
          <Suspense fallback={<p className="text-[13px] text-muted-foreground">Loading sheet…</p>}>
            <Body />
          </Suspense>
        ) : (
          <p className="text-[13px] text-muted-foreground">This cheat sheet is being prepared.</p>
        )}
      </article>

      <nav className="grid max-w-[82ch] gap-3 border-t border-border pt-6 sm:grid-cols-2">
        {prev ? (
          <Link to={`/cheatsheets/${prev.slug}`} className="rounded-lg border border-border bg-surface p-3.5 hover:bg-surface-2/50">
            <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              <ArrowLeft className="h-3 w-3" /> Previous
            </span>
            <span className="mt-1 block text-[12.5px] font-medium text-foreground">{prev.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={`/cheatsheets/${next.slug}`} className="rounded-lg border border-border bg-surface p-3.5 text-right hover:bg-surface-2/50">
            <span className="flex items-center justify-end gap-1.5 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              Next <ArrowRight className="h-3 w-3" />
            </span>
            <span className="mt-1 block text-[12.5px] font-medium text-foreground">{next.title}</span>
          </Link>
        ) : null}
      </nav>
    </PageContainer>
  );
}
