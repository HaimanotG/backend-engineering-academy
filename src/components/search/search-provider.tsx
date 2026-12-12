import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";
import { Command } from "cmdk";
import {
  ArrowRight,
  BookOpen,
  Bookmark,
  Clock,
  FileText,
  FlaskConical,
  Layers,
  Loader2,
  Search,
  Sparkles,
  Zap,
} from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/overlay";
import { Kbd } from "@/components/ui/data-display";
import { learningNav, personalNav, referenceNav } from "@/lib/navigation";
import {
  ensureSearchIndex,
  groupResults,
  searchContent,
  type SearchResult,
} from "@/lib/search";
import { useAcademy } from "@/lib/store/academy-store";
import { cn } from "@/lib/utils";

const SearchContext = createContext<{ open: () => void } | null>(null);

export function useSearch() {
  const value = useContext(SearchContext);
  if (!value) throw new Error("useSearch must be used inside <SearchProvider>");
  return value;
}

const typeIcon: Record<SearchResult["type"], React.ElementType> = {
  lesson: BookOpen,
  module: Layers,
  lab: FlaskConical,
  reference: FileText,
  glossary: BookOpen,
  cheatsheet: Zap,
};

const typeLabel: Record<SearchResult["type"], string> = {
  lesson: "Lesson",
  module: "Module",
  lab: "Lab",
  reference: "Reference",
  glossary: "Glossary",
  cheatsheet: "Cheat sheet",
};

const navigationItems = [...learningNav, ...referenceNav, ...personalNav];

export function SearchProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [ready, setReady] = useState(false);
  const [building, setBuilding] = useState(false);
  const navigate = useNavigate();
  const { state, actions } = useAcademy();

  const openSearch = () => setOpen(true);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open || ready) return;
    setBuilding(true);
    ensureSearchIndex()
      .then(() => setReady(true))
      .finally(() => setBuilding(false));
  }, [open, ready]);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const results = useMemo(
    () => (ready && query.trim() ? searchContent(query, 24) : []),
    [ready, query],
  );

  const groups = useMemo(() => groupResults(results), [results]);

  const navMatches = useMemo(() => {
    const value = query.trim().toLowerCase();
    if (!value) return navigationItems.slice(0, 5);
    return navigationItems.filter((item) => item.label.toLowerCase().includes(value)).slice(0, 6);
  }, [query]);

  const go = (url: string) => {
    if (query.trim()) actions.addRecentSearch(query);
    setOpen(false);
    navigate(url);
  };

  return (
    <SearchContext.Provider value={{ open: openSearch }}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title="Search the academy" className="top-[8vh] p-0">
          <Command shouldFilter={false} loop className="flex max-h-[76vh] flex-col">
            <div className="flex h-12 shrink-0 items-center gap-2.5 border-b border-border px-4">
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              <Command.Input
                value={query}
                onValueChange={setQuery}
                placeholder="Search lessons, modules, labs, glossary…"
                className="h-full flex-1 bg-transparent text-[13.5px] text-foreground outline-none placeholder:text-muted-foreground/70"
              />
              {building ? <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" /> : null}
              <Kbd>esc</Kbd>
            </div>

            <Command.List className="min-h-0 flex-1 overflow-y-auto p-2">
              <Command.Empty className="px-3 py-10 text-center text-[13px] text-muted-foreground">
                {query.trim() && ready
                  ? `No results for “${query.trim()}”. Try a broader term.`
                  : "Type to search the academy."}
              </Command.Empty>

              {query.trim() ? (
                <>
                  {groups.map((group) => (
                    <Command.Group
                      key={group.type}
                      heading={group.label}
                      className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.14em] [&_[cmdk-group-heading]]:text-muted-foreground/80"
                    >
                      {group.items.map((result) => {
                        const Icon = typeIcon[result.type];
                        return (
                          <Command.Item
                            key={result.id}
                            value={`${result.type}:${result.id}`}
                            onSelect={() => go(result.url)}
                            className="group flex cursor-pointer items-start gap-3 rounded-md px-2.5 py-2.5 text-foreground-muted outline-none transition-colors data-[selected=true]:bg-surface-2 data-[selected=true]:text-foreground"
                          >
                            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-surface text-muted-foreground">
                              <Icon className="h-3.5 w-3.5" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex items-center gap-2">
                                <span className="truncate text-[13px] font-medium text-foreground">
                                  {result.title}
                                </span>
                                <span className="shrink-0 rounded border border-border px-1 py-px font-mono text-[9px] uppercase tracking-wide text-muted-foreground">
                                  {typeLabel[result.type]}
                                </span>
                              </span>
                              <span className="mt-0.5 line-clamp-1 block text-[11.5px] text-muted-foreground">
                                {result.summary}
                              </span>
                            </span>
                            <ArrowRight className="mt-1.5 h-3.5 w-3.5 shrink-0 text-muted-foreground/50 opacity-0 transition-opacity group-data-[selected=true]:opacity-100" />
                          </Command.Item>
                        );
                      })}
                    </Command.Group>
                  ))}
                  <Command.Group
                    heading="All results"
                    className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.14em] [&_[cmdk-group-heading]]:text-muted-foreground/80"
                  >
                    <Command.Item
                      value="view-all-results"
                      onSelect={() => go(`/search?q=${encodeURIComponent(query.trim())}`)}
                      className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2.5 text-[12.5px] text-muted-foreground outline-none data-[selected=true]:bg-surface-2 data-[selected=true]:text-foreground"
                    >
                      <Search className="h-3.5 w-3.5" />
                      View all results for “{query.trim()}”
                    </Command.Item>
                  </Command.Group>
                </>
              ) : (
                <>
                  <Command.Group
                    heading="Navigate"
                    className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.14em] [&_[cmdk-group-heading]]:text-muted-foreground/80"
                  >
                    {navMatches.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Command.Item
                          key={item.href}
                          value={`nav:${item.href}`}
                          onSelect={() => go(item.href)}
                          className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-[12.5px] text-foreground-muted outline-none transition-colors data-[selected=true]:bg-surface-2 data-[selected=true]:text-foreground"
                        >
                          <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                          {item.label}
                        </Command.Item>
                      );
                    })}
                  </Command.Group>

                  {state.recentSearches.length > 0 ? (
                    <Command.Group
                      heading="Recent searches"
                      className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.14em] [&_[cmdk-group-heading]]:text-muted-foreground/80"
                    >
                      {state.recentSearches.map((recent) => (
                        <Command.Item
                          key={recent}
                          value={`recent:${recent}`}
                          onSelect={() => setQuery(recent)}
                          className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-[12.5px] text-foreground-muted outline-none transition-colors data-[selected=true]:bg-surface-2 data-[selected=true]:text-foreground"
                        >
                          <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                          {recent}
                        </Command.Item>
                      ))}
                    </Command.Group>
                  ) : null}

                  <Command.Group
                    heading="Suggested"
                    className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.14em] [&_[cmdk-group-heading]]:text-muted-foreground/80"
                  >
                    <Command.Item
                      value="suggested:start"
                      onSelect={() =>
                        go("/learn/foundations/modern-php/php-execution-model")
                      }
                      className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-[12.5px] text-foreground-muted outline-none transition-colors data-[selected=true]:bg-surface-2 data-[selected=true]:text-foreground"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-accent" />
                      Start Module 01 · The PHP execution model
                    </Command.Item>
                    <Command.Item
                      value="suggested:labs"
                      onSelect={() => go("/labs")}
                      className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-[12.5px] text-foreground-muted outline-none transition-colors data-[selected=true]:bg-surface-2 data-[selected=true]:text-foreground"
                    >
                      <FlaskConical className="h-3.5 w-3.5 text-muted-foreground" />
                      Browse practical engineering labs
                    </Command.Item>
                    <Command.Item
                      value="suggested:bookmarks"
                      onSelect={() => go("/bookmarks")}
                      className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-[12.5px] text-foreground-muted outline-none transition-colors data-[selected=true]:bg-surface-2 data-[selected=true]:text-foreground"
                    >
                      <Bookmark className="h-3.5 w-3.5 text-muted-foreground" />
                      Open your bookmarks
                    </Command.Item>
                  </Command.Group>
                </>
              )}
            </Command.List>

            <div className="flex shrink-0 items-center justify-between border-t border-border px-3 py-2 text-[10.5px] text-muted-foreground">
              <span className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <Kbd>↑</Kbd>
                  <Kbd>↓</Kbd>
                  navigate
                </span>
                <span className="flex items-center gap-1">
                  <Kbd>↵</Kbd>
                  open
                </span>
              </span>
              <span className="flex items-center gap-1">
                <Kbd>⌘</Kbd>
                <Kbd>K</Kbd>
                anywhere
              </span>
            </div>
          </Command>
        </DialogContent>
      </Dialog>
    </SearchContext.Provider>
  );
}
