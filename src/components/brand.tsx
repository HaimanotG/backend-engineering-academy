import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

export function AcademyMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={cn("h-7 w-7", className)}
    >
      <rect width="64" height="64" rx="14" fill="var(--foreground)" />
      <path
        d="M18 20h13.5c6.4 0 10.5 3.2 10.5 8.2 0 3.3-1.8 5.7-4.8 6.8 3.6.9 5.8 3.5 5.8 7.1 0 5.7-4.4 9.4-11.4 9.4H18V20Z"
        stroke="var(--background)"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <path
        d="M24 27.5h7.1c3 0 4.7 1.3 4.7 3.7 0 2.5-1.8 3.9-5 3.9H24v-7.6Z"
        fill="var(--accent)"
      />
      <path
        d="M24 41h7.8c3.2 0 5 1.4 5 4 0 2.6-1.9 4-5.2 4H24v-8Z"
        fill="var(--background)"
      />
    </svg>
  );
}

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      to="/"
      className="group inline-flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      aria-label="Backend Engineering Academy home"
    >
      <AcademyMark className="shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5" />
      {compact ? null : (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[13.5px] font-semibold tracking-[-0.01em] text-foreground">
            Backend Engineering
          </span>
          <span className="mt-1 text-[9.5px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            Academy
          </span>
        </span>
      )}
    </Link>
  );
}
