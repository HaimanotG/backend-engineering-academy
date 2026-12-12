import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bookmark as BookmarkIcon,
  BookOpen,
  FlaskConical,
  NotebookPen,
  Trash2,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/common";
import { EmptyState } from "@/components/ui/data-display";
import { useAcademy } from "@/lib/store/academy-store";
import { relativeTime } from "@/lib/utils";
import type { Bookmark } from "@/types/academy";

const typeMeta: Record<
  Bookmark["refType"],
  { label: string; icon: React.ElementType; href: string }
> = {
  lesson: { label: "Lessons", icon: BookOpen, href: "/modules" },
  lab: { label: "Labs", icon: FlaskConical, href: "/labs" },
  reference: { label: "Reference", icon: BookOpen, href: "/reference" },
  cheatsheet: { label: "Cheat sheets", icon: Zap, href: "/cheatsheets" },
};

export function BookmarksPage() {
  const { state, actions } = useAcademy();
  const groups = (Object.keys(typeMeta) as Bookmark["refType"][])
    .map((type) => ({
      type,
      items: state.bookmarks.filter((bookmark) => bookmark.refType === type),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <PageContainer>
      <header className="mb-8 max-w-3xl">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-strong">
          Personal
        </p>
        <h1 className="text-[1.9rem] font-semibold leading-[1.12] tracking-[-0.03em] text-foreground sm:text-[2.2rem]">
          Bookmarks
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
          Everything you have saved for later — lessons, labs, reference entries and cheat sheets.
          Stored locally in this browser.
        </p>
      </header>

      {state.bookmarks.length === 0 ? (
        <EmptyState
          icon={<BookmarkIcon className="h-5 w-5" />}
          title="No bookmarks yet"
          description="Use the bookmark button on any lesson, lab, reference entry or cheat sheet. Saved items appear here."
          action={
            <Button size="sm" asChild>
              <Link to="/learn/foundations/modern-php/php-execution-model">
                Start with Module 01 <ArrowRight />
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-8">
          {groups.map((group) => {
            const meta = typeMeta[group.type];
            const Icon = meta.icon;
            return (
              <section key={group.type}>
                <div className="mb-3 flex items-center gap-2">
                  <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                  <h2 className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                    {meta.label}
                  </h2>
                  <span className="text-[10px] text-muted-foreground/70">{group.items.length}</span>
                </div>
                <div className="surface-card divide-y divide-border overflow-hidden">
                  {group.items.map((bookmark) => (
                    <div key={bookmark.id} className="group flex items-start gap-3 px-4 py-3">
                      <div className="min-w-0 flex-1">
                        <Link
                          to={bookmark.url}
                          className="text-[12.5px] font-medium text-foreground hover:underline"
                        >
                          {bookmark.title}
                        </Link>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {bookmark.subtitle ?? typeMeta[bookmark.refType].label}
                        </p>
                        <p className="mt-0.5 text-[9.5px] text-muted-foreground/70">
                          Saved {relativeTime(bookmark.createdAt)}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        aria-label="Remove bookmark"
                        onClick={() => {
                          actions.removeBookmark(bookmark.id);
                          toast("Bookmark removed", { duration: 1500 });
                        }}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {state.notes.length > 0 ? (
        <div className="mt-10 flex items-center gap-2 rounded-lg border border-border bg-surface-2/40 p-4">
          <NotebookPen className="h-4 w-4 text-accent" />
          <p className="text-[11.5px] text-muted-foreground">
            You have {state.notes.length} note{state.notes.length === 1 ? "" : "s"} saved.{" "}
            <Link to="/notes" className="font-medium text-link hover:underline">
              Open My Notes
            </Link>
          </p>
        </div>
      ) : null}
    </PageContainer>
  );
}
