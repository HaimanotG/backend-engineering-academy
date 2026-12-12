import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/common";

export function NotFoundPage() {
  return (
    <PageContainer>
      <div className="flex min-h-[55vh] flex-col items-center justify-center text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-surface-2 text-muted-foreground">
          <Compass className="h-5 w-5" />
        </span>
        <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
          404 — off the map
        </p>
        <h1 className="mt-2 text-[1.6rem] font-semibold tracking-[-0.02em] text-foreground">
          That page does not exist.
        </h1>
        <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-muted-foreground">
          The lesson, module or reference entry may have moved, or the URL contains a typo.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Button size="sm" asChild>
            <Link to="/">
              <ArrowLeft /> Back to dashboard
            </Link>
          </Button>
          <Button size="sm" variant="outline" asChild>
            <Link to="/modules">Browse all modules</Link>
          </Button>
        </div>
      </div>
    </PageContainer>
  );
}
