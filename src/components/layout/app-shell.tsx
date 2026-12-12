import { Suspense, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { SearchProvider } from "@/components/search/search-provider";
import { useAcademy } from "@/lib/store/academy-store";
import { cn } from "@/lib/utils";

function PageFallback() {
  return (
    <div className="mx-auto w-full max-w-[1180px] px-4 py-8 sm:px-6" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading page</span>
      <div className="h-3 w-28 animate-pulse rounded bg-surface-2" />
      <div className="mt-4 h-8 w-2/3 max-w-md animate-pulse rounded bg-surface-2" />
      <div className="mt-3 h-3 w-full max-w-xl animate-pulse rounded bg-surface-2" />
      <div className="mt-3 h-3 w-4/5 max-w-lg animate-pulse rounded bg-surface-2" />
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="h-24 animate-pulse rounded-lg border border-border bg-surface" />
        ))}
      </div>
    </div>
  );
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ block: "start" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname, hash]);
  return null;
}

export function AppShell() {
  const { state } = useAcademy();

  return (
    <SearchProvider>
      <div className="flex min-h-dvh flex-col bg-background">
        <ScrollToTop />
        <Topbar />
        <div className="flex flex-1">
          <Sidebar />
          <main
            className={cn(
              "min-w-0 flex-1",
              state.sidebarCollapsed ? "lg:pl-0" : "lg:pl-0",
            )}
          >
            <Suspense fallback={<PageFallback />}>
              <Outlet />
            </Suspense>
          </main>
        </div>
        <Toaster
          position="bottom-right"
          toastOptions={{
            className:
              "!rounded-lg !border !border-border !bg-surface !text-foreground !text-[12.5px] !shadow-xl",
          }}
        />
      </div>
    </SearchProvider>
  );
}
