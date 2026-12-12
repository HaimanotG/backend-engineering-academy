import { Children, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Info,
  Lightbulb,
  OctagonAlert,
  RotateCcw,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* --------------------------------- Callout -------------------------------- */

type CalloutVariant = "note" | "insight" | "warning" | "danger" | "success";

const calloutStyles: Record<
  CalloutVariant,
  { border: string; icon: React.ElementType; label: string; tone: string }
> = {
  note: { border: "border-l-info", icon: Info, label: "Note", tone: "text-info" },
  insight: { border: "border-l-accent", icon: Lightbulb, label: "Insight", tone: "text-accent-strong" },
  warning: { border: "border-l-accent", icon: AlertTriangle, label: "Watch out", tone: "text-accent-strong" },
  danger: { border: "border-l-danger", icon: OctagonAlert, label: "Critical", tone: "text-danger" },
  success: { border: "border-l-success", icon: CheckCircle2, label: "Good practice", tone: "text-success" },
};

export function Callout({
  variant = "note",
  title,
  children,
}: {
  variant?: CalloutVariant;
  title?: string;
  children: ReactNode;
}) {
  const style = calloutStyles[variant];
  const Icon = style.icon;
  return (
    <aside
      className={cn(
        "my-6 rounded-md border border-border border-l-2 bg-surface px-4 py-3.5",
        style.border,
      )}
    >
      <p className={cn("flex items-center gap-2 text-[12px] font-semibold tracking-wide", style.tone)}>
        <Icon className="h-3.5 w-3.5" />
        {title ?? style.label}
      </p>
      <div className="mt-1.5 text-[13.5px] leading-relaxed text-foreground-muted [&_a]:text-link [&_a]:underline [&_code]:text-[0.88em] [&_li]:my-1 [&_p]:my-1.5 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5">
        {children}
      </div>
    </aside>
  );
}

/* ---------------------------- Nest comparison ----------------------------- */

export function NestComparison({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <div className="my-8 overflow-hidden rounded-lg border border-border bg-surface">
      <div className="flex items-center gap-2 border-b border-border bg-surface-2/60 px-4 py-2.5">
        <span className="flex h-5 w-5 items-center justify-center rounded border border-border bg-surface">
          <ArrowRight className="h-3 w-3 text-accent" />
        </span>
        <p className="text-[12px] font-semibold text-foreground">
          {title ?? "Framework bridge"}
        </p>
        <span className="ml-auto rounded border border-border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wide text-muted-foreground">
          NestJS → Laravel
        </span>
      </div>
      <div className="grid divide-y divide-border md:grid-cols-2 md:divide-x md:divide-y-0">
        {children}
      </div>
    </div>
  );
}

function FrameworkPanel({
  framework,
  tone,
  children,
}: {
  framework: string;
  tone: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0 p-4">
      <p className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        <span className={cn("h-1.5 w-1.5 rounded-full", tone)} />
        {framework}
      </p>
      <div className="text-[13px] leading-relaxed text-foreground-muted [&_figure]:my-2 [&_p]:my-1.5 [&_pre]:text-[0.74rem]">
        {children}
      </div>
    </div>
  );
}

export function NestPanel({ children }: { children: ReactNode }) {
  return (
    <FrameworkPanel framework="NestJS" tone="bg-[#e0234e]" >
      {children}
    </FrameworkPanel>
  );
}

export function LaravelPanel({ children }: { children: ReactNode }) {
  return (
    <FrameworkPanel framework="Laravel" tone="bg-[#ff2d20]">
      {children}
    </FrameworkPanel>
  );
}

/* ---------------------------------- Steps --------------------------------- */

export function Steps({ children }: { children: ReactNode }) {
  return (
    <ol className="my-7 space-y-6">
      {Children.toArray(children).map((child, index) => (
        <li key={index} className="relative pl-10">
          <span className="absolute left-0 top-0 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-surface-2 font-mono text-[10.5px] font-semibold text-foreground-muted">
            {index + 1}
          </span>
          <span className="absolute bottom-[-1.3rem] left-3 top-7 w-px bg-border last:hidden" aria-hidden="true" />
          {child}
        </li>
      ))}
    </ol>
  );
}

export function Step({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      {title ? <p className="mb-1 text-[14px] font-semibold text-foreground">{title}</p> : null}
      <div className="text-[15px] leading-relaxed text-foreground-muted [&_p]:my-2 [&_ul]:my-2">
        {children}
      </div>
    </div>
  );
}

/* -------------------------------- Knowledge ------------------------------- */

export function KnowledgeCheck({
  question,
  options,
  answer,
  explanation,
  label = "Knowledge check",
}: {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
  label?: string;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const answered = selected !== null;
  const correct = selected === answer;

  return (
    <div className="my-8 overflow-hidden rounded-lg border border-border bg-surface">
      <div className="flex items-center gap-2 border-b border-border bg-surface-2/60 px-4 py-2.5">
        <Target className="h-3.5 w-3.5 text-accent" />
        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {label}
        </span>
        {answered ? (
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="ml-auto inline-flex items-center gap-1 text-[10.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <RotateCcw className="h-3 w-3" /> Retry
          </button>
        ) : null}
      </div>
      <div className="p-4">
        <p className="text-[14.5px] font-medium leading-relaxed text-foreground">{question}</p>
        <div className="mt-3 space-y-2">
          {options.map((option, index) => {
            const isSelected = selected === index;
            const isAnswer = index === answer;
            const showCorrect = answered && isAnswer;
            const showWrong = answered && isSelected && !isAnswer;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setSelected(index)}
                aria-pressed={isSelected}
                className={cn(
                  "flex w-full items-start gap-3 rounded-md border border-border bg-background px-3 py-2.5 text-left text-[13px] leading-relaxed transition-colors",
                  !answered && "hover:border-border-strong hover:bg-surface-2",
                  showCorrect && "border-success/60 bg-success-soft/50 text-foreground",
                  showWrong && "border-danger/60 bg-danger-soft/50 text-foreground",
                  isSelected && !answered && "border-accent/60 bg-accent-soft/30",
                )}
              >
                <span
                  className={cn(
                    "mt-px flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-border text-[9px] font-mono text-muted-foreground",
                    showCorrect && "border-success bg-success text-white",
                    showWrong && "border-danger bg-danger text-white",
                  )}
                >
                  {showCorrect ? <Check className="h-2.5 w-2.5" /> : showWrong ? <X className="h-2.5 w-2.5" /> : String.fromCharCode(65 + index)}
                </span>
                <span className="text-foreground-muted">{option}</span>
              </button>
            );
          })}
        </div>
        {answered ? (
          <div
            className={cn(
              "mt-3 rounded-md border px-3 py-2.5 text-[12.5px] leading-relaxed",
              correct
                ? "border-success/30 bg-success-soft/40 text-foreground-muted"
                : "border-danger/30 bg-danger-soft/40 text-foreground-muted",
            )}
          >
            <p className={cn("mb-0.5 text-[11px] font-semibold", correct ? "text-success" : "text-danger")}>
              {correct ? "Correct." : "Not quite."}
            </p>
            {explanation}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* -------------------------------- Exercises ------------------------------- */

export function Exercise({
  title,
  difficulty,
  children,
}: {
  title: string;
  difficulty?: "warm-up" | "applied" | "stretch";
  children: ReactNode;
}) {
  return (
    <div className="my-7 rounded-lg border border-border bg-surface p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Sparkles className="h-3.5 w-3.5 text-accent" />
        <p className="text-[12px] font-semibold text-foreground">{title}</p>
        {difficulty ? (
          <span className="ml-auto rounded-full border border-border px-2 py-0.5 font-mono text-[9px] uppercase tracking-wide text-muted-foreground">
            {difficulty}
          </span>
        ) : null}
      </div>
      <div className="mt-2 text-[13.5px] leading-relaxed text-foreground-muted [&_pre]:text-[0.78rem]">
        {children}
      </div>
    </div>
  );
}

export function Challenge({
  title = "Independent engineering challenge",
  deliverables,
  children,
}: {
  title?: string;
  deliverables?: string[];
  children: ReactNode;
}) {
  return (
    <div className="my-8 rounded-lg border border-accent/35 bg-accent-soft/20 p-4 dark:bg-accent-soft/10">
      <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-accent-strong">
        <Target className="h-3.5 w-3.5" />
        {title}
      </p>
      <div className="mt-2 text-[13.5px] leading-relaxed text-foreground-muted [&_p]:my-2 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5">
        {children}
      </div>
      {deliverables && deliverables.length > 0 ? (
        <div className="mt-3 rounded-md border border-accent/25 bg-surface/70 p-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Deliverables
          </p>
          <ul className="mt-1.5 space-y-1">
            {deliverables.map((item) => (
              <li key={item} className="flex items-start gap-2 text-[12.5px] text-foreground-muted">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

export function Hint({ title = "Hint", children }: { title?: string; children: ReactNode }) {
  return (
    <details className="group my-4 rounded-md border border-border bg-surface">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-3.5 py-2.5 text-[12px] font-medium text-foreground-muted transition-colors hover:text-foreground [&::-webkit-details-marker]:hidden">
        <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" />
        {title}
      </summary>
      <div className="border-t border-border px-3.5 py-3 text-[13px] leading-relaxed text-foreground-muted [&_p]:my-1.5 [&_pre]:text-[0.78rem]">
        {children}
      </div>
    </details>
  );
}

export function KeyTakeaways({ items }: { items: string[] }) {
  return (
    <div className="my-7 rounded-lg border border-border bg-surface-2/50 p-4">
      <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        <CheckCircle2 className="h-3.5 w-3.5 text-success" />
        Key takeaways
      </p>
      <ul className="mt-2.5 space-y-2">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-foreground-muted">
            <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-success" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* -------------------------------- Diagrams -------------------------------- */

export function FlowDiagram({
  title,
  steps,
  caption,
  layout = "vertical",
}: {
  title?: string;
  steps: Array<{ title: string; detail?: string }>;
  caption?: string;
  layout?: "vertical" | "horizontal";
}) {
  return (
    <figure className="my-8 rounded-lg border border-border bg-surface p-4">
      {title ? (
        <figcaption className="mb-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {title}
        </figcaption>
      ) : null}
      <div
        className={cn(
          layout === "vertical"
            ? "space-y-0"
            : "grid gap-3 sm:grid-cols-2 lg:flex lg:items-stretch",
        )}
      >
        {steps.map((step, index) => (
          <div
            key={`${step.title}-${index}`}
            className={cn(
              "relative",
              layout === "horizontal" && "lg:flex-1",
            )}
          >
            <div className="rounded-md border border-border bg-background px-3 py-2.5">
              <p className="flex items-start gap-2 text-[12.5px] font-medium leading-snug text-foreground">
                <span className="mt-px flex h-4 w-4 shrink-0 items-center justify-center rounded border border-border bg-surface-2 font-mono text-[9px] text-muted-foreground">
                  {index + 1}
                </span>
                {step.title}
              </p>
              {step.detail ? (
                <p className="mt-1 pl-6 text-[11.5px] leading-relaxed text-muted-foreground">
                  {step.detail}
                </p>
              ) : null}
            </div>
            {index < steps.length - 1 ? (
              <div
                className={cn(
                  "flex items-center justify-center text-muted-foreground/60",
                  layout === "vertical" ? "h-5" : "absolute -right-2 top-1/2 hidden lg:flex",
                )}
              >
                {layout === "vertical" ? (
                  <ArrowDown className="h-3.5 w-3.5" />
                ) : (
                  <ArrowRight className="h-3.5 w-3.5" />
                )}
              </div>
            ) : null}
          </div>
        ))}
      </div>
      {caption ? (
        <p className="mt-3 border-t border-border pt-2.5 text-[11px] leading-relaxed text-muted-foreground">
          {caption}
        </p>
      ) : null}
    </figure>
  );
}

export function LayerDiagram({
  title,
  layers,
  caption,
}: {
  title?: string;
  layers: Array<{ title: string; detail?: string; items?: string[] }>;
  caption?: string;
}) {
  return (
    <figure className="my-8 rounded-lg border border-border bg-surface p-4">
      {title ? (
        <figcaption className="mb-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {title}
        </figcaption>
      ) : null}
      <div className="space-y-1.5">
        {layers.map((layer, index) => (
          <div
            key={layer.title}
            className="rounded-md border border-border bg-background px-3 py-2.5"
            style={{ marginLeft: index * 10, marginRight: index * 10 }}
          >
            <div className="flex flex-wrap items-baseline gap-2">
              <p className="text-[12.5px] font-medium text-foreground">{layer.title}</p>
              {layer.detail ? (
                <p className="text-[11px] text-muted-foreground">{layer.detail}</p>
              ) : null}
            </div>
            {layer.items ? (
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {layer.items.map((item) => (
                  <span
                    key={item}
                    className="rounded border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-[9.5px] text-muted-foreground"
                  >
                    {item}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        ))}
      </div>
      {caption ? (
        <p className="mt-3 border-t border-border pt-2.5 text-[11px] leading-relaxed text-muted-foreground">
          {caption}
        </p>
      ) : null}
    </figure>
  );
}

export function SequenceDiagram({
  title,
  actors,
  steps,
  caption,
}: {
  title?: string;
  actors: string[];
  steps: Array<{ from: string; to: string; label: string; note?: string }>;
  caption?: string;
}) {
  return (
    <figure className="my-8 overflow-hidden rounded-lg border border-border bg-surface">
      {title ? (
        <figcaption className="border-b border-border bg-surface-2/60 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {title}
        </figcaption>
      ) : null}
      <div className="border-b border-border px-4 py-3">
        <div
          className="grid gap-2"
          style={{ gridTemplateColumns: `repeat(${actors.length}, minmax(0, 1fr))` }}
        >
          {actors.map((actor) => (
            <span
              key={actor}
              className="rounded-md border border-border bg-background px-2 py-1 text-center font-mono text-[9.5px] text-foreground-muted"
            >
              {actor}
            </span>
          ))}
        </div>
      </div>
      <ol className="divide-y divide-border">
        {steps.map((step, index) => (
          <li key={`${step.label}-${index}`} className="px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[9px] text-muted-foreground/60">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="rounded border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-[9.5px] text-muted-foreground">
                {step.from}
              </span>
              <ArrowRight className="h-3 w-3 text-accent" />
              <span className="rounded border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-[9.5px] text-muted-foreground">
                {step.to}
              </span>
              <span className="text-[12px] text-foreground-muted">{step.label}</span>
            </div>
            {step.note ? (
              <p className="mt-1 pl-8 text-[11px] leading-relaxed text-muted-foreground/85">
                {step.note}
              </p>
            ) : null}
          </li>
        ))}
      </ol>
      {caption ? (
        <p className="border-t border-border px-4 py-2.5 text-[11px] leading-relaxed text-muted-foreground">
          {caption}
        </p>
      ) : null}
    </figure>
  );
}

/* ------------------------------ Tradeoff table ----------------------------- */

export function TradeoffTable({
  rows,
  caption,
}: {
  rows: Array<{ approach: string; strengths: string; costs: string; useWhen: string }>;
  caption?: string;
}) {
  return (
    <figure className="my-7 overflow-hidden rounded-lg border border-border">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-[12.5px]">
          <thead>
            <tr className="border-b border-border bg-surface-2/70">
              <th className="px-3 py-2 font-semibold text-foreground">Approach</th>
              <th className="px-3 py-2 font-semibold text-foreground">Strengths</th>
              <th className="px-3 py-2 font-semibold text-foreground">Costs</th>
              <th className="px-3 py-2 font-semibold text-foreground">Use when</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.approach} className="border-b border-border last:border-b-0">
                <td className="whitespace-nowrap px-3 py-2.5 font-medium text-foreground">
                  {row.approach}
                </td>
                <td className="px-3 py-2.5 text-foreground-muted">{row.strengths}</td>
                <td className="px-3 py-2.5 text-foreground-muted">{row.costs}</td>
                <td className="px-3 py-2.5 text-foreground-muted">{row.useWhen}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {caption ? (
        <figcaption className="border-t border-border px-3 py-2 text-[11px] text-muted-foreground">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

/* ---------------------------------- Term ---------------------------------- */

export function Term({ children, definition }: { children: ReactNode; definition: string }) {
  return (
    <abbr
      title={definition}
      className="cursor-help border-b border-dotted border-muted-foreground/60 text-foreground no-underline"
    >
      {children}
    </abbr>
  );
}
