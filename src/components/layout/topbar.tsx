import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Bookmark,
  ChevronDown,
  Menu,
  Moon,
  NotebookPen,
  Search,
  Sun,
  TrendingUp,
  UserRound,
} from "lucide-react";
import { Brand } from "@/components/brand";
import { SidebarContent } from "@/components/layout/sidebar";
import { useSearch } from "@/components/search/search-provider";
import { Button } from "@/components/ui/button";
import { Kbd, ProgressRing } from "@/components/ui/data-display";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Sheet,
  SheetContent,
  SheetTrigger,
  Tooltip,
} from "@/components/ui/overlay";
import { learningProgress } from "@/lib/progress";
import { useAcademy } from "@/lib/store/academy-store";
import { cn } from "@/lib/utils";

function SearchTrigger() {
  const { open } = useSearch();
  return (
    <button
      type="button"
      onClick={open}
      className="group flex h-8 w-8 items-center justify-center gap-2 rounded-lg border border-border bg-surface-2/60 text-muted-foreground transition-colors hover:border-border-strong hover:bg-surface-2 hover:text-foreground sm:w-full sm:max-w-[300px] sm:justify-start sm:px-2.5"
      aria-label="Search lessons, labs and documentation"
    >
      <Search className="h-3.5 w-3.5 shrink-0" />
      <span className="hidden flex-1 truncate text-left text-[12.5px] sm:block">
        Search lessons, labs, docs…
      </span>
      <span className="hidden sm:block">
        <Kbd>⌘K</Kbd>
      </span>
    </button>
  );
}

function ThemeToggle() {
  const { state, actions } = useAcademy();
  const isDark =
    state.theme === "dark" ||
    (state.theme === "system" &&
      typeof document !== "undefined" &&
      document.documentElement.classList.contains("dark"));

  return (
    <Tooltip label={isDark ? "Switch to light theme" : "Switch to dark theme"}>
      <button
        type="button"
        onClick={() => actions.setTheme(isDark ? "light" : "dark")}
        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
        aria-label="Toggle theme"
      >
        {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>
    </Tooltip>
  );
}

function ProgressIndicator() {
  const { state } = useAcademy();
  const progress = learningProgress(state);
  return (
    <Tooltip label={`${Math.round(progress.coursePercent)}% of authored lessons complete`}>
      <Link
        to="/progress"
        className="flex items-center gap-2 rounded-md px-1.5 py-1 text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
      >
        <ProgressRing value={progress.coursePercent} size={22} strokeWidth={2.2} />
        <span className="hidden text-[11px] font-medium tabular-nums sm:inline">
          {Math.round(progress.coursePercent)}%
        </span>
        <span className="sr-only">Learning progress</span>
      </Link>
    </Tooltip>
  );
}

function ProfileMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-1.5 rounded-md p-0.5 transition-colors hover:bg-surface-2"
          aria-label="Open profile menu"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-surface-2 text-[10px] font-semibold tracking-wide text-foreground-muted">
            BE
          </span>
          <ChevronDown className="hidden h-3 w-3 text-muted-foreground sm:block" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[230px]">
        <DropdownMenuLabel>Local profile</DropdownMenuLabel>
        <div className="px-2.5 pb-2 text-[11px] leading-relaxed text-muted-foreground">
          Progress is stored in this browser. No account required.
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/progress">
            <TrendingUp /> Learning progress
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/bookmarks">
            <Bookmark /> Bookmarks
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/notes">
            <NotebookPen /> My notes
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/progress#data">
            <UserRound /> Export or reset data
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MobileNav() {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-4.5 w-4.5" />
        </button>
      </SheetTrigger>
      <SheetContent side="left" title="Navigation" className="w-[min(92vw,340px)] p-0">
        <SidebarContent mobile onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}

export function Topbar() {
  return (
    <header className="sticky top-0 z-40 h-14 border-b border-border bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/68">
      <div className="flex h-full items-center gap-2 px-3 sm:gap-3 sm:px-4">
        <MobileNav />
        <Brand />
        <div className="ml-1 flex min-w-0 flex-1 items-center sm:ml-3">
          <SearchTrigger />
        </div>
        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          <ProgressIndicator />
          <ThemeToggle />
          <ProfileMenu />
        </div>
      </div>
    </header>
  );
}

export function PageActions() {
  return (
    <Button variant="ghost" size="icon-sm" aria-label="Page actions">
      <Menu className="h-4 w-4" />
    </Button>
  );
}
