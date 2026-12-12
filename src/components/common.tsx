import { Link } from "react-router-dom";
import { ChevronRight, Construction, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export function PageContainer({
  children,
  className,
  wide = false,
}: {
  children: React.ReactNode;
  className?: string;
  wide?: boolean;
}) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-5 py-9 sm:px-8 sm:py-11 lg:px-10",
        wide ? "max-w-[1320px]" : "max-w-6xl",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  meta,
  actions,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("mb-8", className)}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 max-w-3xl">
          {eyebrow ? (
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-strong">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="text-[1.7rem] font-semibold leading-[1.15] tracking-[-0.025em] text-foreground sm:text-[2rem]">
            {title}
          </h1>
          {description ? (
            <p className="mt-2.5 max-w-2xl text-[14px] leading-relaxed text-muted-foreground">
              {description}
            </p>
          ) : null}
          {meta ? <div className="mt-4">{meta}</div> : null}
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </header>
  );
}

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={cn("flex flex-wrap items-center gap-1 text-[11.5px]", className)}>
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`} className="flex items-center gap-1">
          {index > 0 ? <ChevronRight className="h-3 w-3 text-muted-foreground/50" /> : null}
          {item.href ? (
            <Link
              to={item.href}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-foreground-muted">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function SectionLabel({
  children,
  action,
  className,
}: {
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-4 flex items-end justify-between gap-4", className)}>
      <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        {children}
      </h2>
      {action}
    </div>
  );
}

export function Stat({
  value,
  label,
  detail,
  className,
}: {
  value: React.ReactNode;
  label: string;
  detail?: string;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="font-display text-[1.4rem] font-semibold leading-none tracking-[-0.02em] text-foreground tabular-nums">
        {value}
      </p>
      <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">
        {label}
      </p>
      {detail ? <p className="mt-1 text-[11px] text-muted-foreground/80">{detail}</p> : null}
    </div>
  );
}

export function StatusNote({
  title,
  children,
  variant = "info",
}: {
  title: string;
  children?: React.ReactNode;
  variant?: "info" | "development";
}) {
  return (
    <div className="rounded-lg border border-border bg-surface-2/50 p-4">
      <p className="flex items-center gap-2 text-[12px] font-semibold text-foreground">
        {variant === "development" ? (
          <Construction className="h-3.5 w-3.5 text-accent-strong" />
        ) : (
          <Info className="h-3.5 w-3.5 text-info" />
        )}
        {title}
      </p>
      {children ? (
        <div className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{children}</div>
      ) : null}
    </div>
  );
}

export function MetaChip({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] text-muted-foreground">
      {children}
    </span>
  );
}

export function Divider({ className }: { className?: string }) {
  return <div className={cn("h-px w-full bg-border", className)} />;
}
