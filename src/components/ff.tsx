import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageHeader({ eyebrow, title, sub, right }: { eyebrow?: string; title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="mb-2 text-xs font-medium uppercase tracking-[0.14em] text-primary">{eyebrow}</p>}
        <h1 className="font-display text-3xl leading-tight text-foreground md:text-4xl">{title}</h1>
        {sub && <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("card-soft p-5", className)}>{children}</div>;
}

export function CardTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-2">
      <h2 className="text-sm font-semibold text-foreground">{children}</h2>
      {right}
    </div>
  );
}

export function Stat({ label, value, hint, tone }: { label: string; value: ReactNode; hint?: ReactNode; tone?: Tone }) {
  return (
    <Card className="p-5">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="tnum mt-2 text-3xl font-semibold tracking-tight text-foreground">{value}</p>
      {hint && <p className={cn("mt-1 text-xs", tone ? toneText[tone] : "text-muted-foreground")}>{hint}</p>}
    </Card>
  );
}

export type Tone = "success" | "primary" | "muted" | "warning" | "danger";
const toneText: Record<Tone, string> = {
  success: "text-success",
  primary: "text-primary",
  muted: "text-muted-foreground",
  warning: "text-warning",
  danger: "text-danger",
};
const toneBg: Record<Tone, string> = {
  success: "bg-success/10 text-success",
  primary: "bg-primary/10 text-primary",
  muted: "bg-muted text-muted-foreground",
  warning: "bg-warning/15 text-[oklch(0.5_0.12_65)]",
  danger: "bg-danger/10 text-danger",
};

export function Pill({ tone = "muted", children, dot }: { tone?: Tone; children: ReactNode; dot?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium", toneBg[tone])}>
      {dot && <span className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

export function Score({ value, size = 44 }: { value: number; size?: number }) {
  const tone = value >= 85 ? "var(--success)" : value >= 70 ? "var(--warning)" : "var(--danger)";
  const r = size / 2 - Math.max(4, size * 0.06);
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" style={{ overflow: "visible" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--muted)" strokeWidth={Math.max(4, size * 0.09)} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={tone} strokeWidth={Math.max(4, size * 0.09)} strokeLinecap="round" strokeDasharray={`${(value / 100) * c} ${c}`} />
      </svg>
      <span className="tnum absolute inset-0 grid place-items-center text-xs font-semibold" style={{ fontSize: size * 0.3 }}>
        {value}
      </span>
    </div>
  );
}

export function Avatar({ ini, className }: { ini: string; className?: string }) {
  return (
    <span className={cn("grid size-9 shrink-0 place-items-center rounded-full bg-accent text-xs font-semibold text-foreground", className)}>{ini}</span>
  );
}

export function Btn({ children, variant = "primary", onClick, className }: { children: ReactNode; variant?: "primary" | "ghost" | "outline"; onClick?: () => void; className?: string }) {
  const v = {
    primary: "bg-primary text-primary-foreground hover:bg-primary/90",
    ghost: "text-primary hover:bg-secondary",
    outline: "border border-border bg-card text-foreground hover:bg-secondary",
  }[variant];
  return (
    <button onClick={onClick} className={cn("inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors", v, className)}>
      {children}
    </button>
  );
}

export function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-muted-foreground">
            {head.map((h) => (
              <th key={h} className="whitespace-nowrap px-3 pb-3 font-medium">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="[&_td]:whitespace-nowrap [&_td]:border-t [&_td]:px-3 [&_td]:py-3 [&_tr]:transition-colors [&_tr:hover]:bg-secondary/50">{children}</tbody>
      </table>
    </div>
  );
}

import { SCORE_KEYS, SCORE_LABEL, type ScoreSummary } from "@/data/fleet";

/** Overall ring + five category rings, used on dashboard, vehicle, driver and journey pages. */
export function ScoreBoard({ s, title = "Overall", note, compact }: { s: ScoreSummary | { overall: number; subs: Record<string, number> }; title?: string; note?: ReactNode; compact?: boolean }) {
  return (
    <div className="grid items-stretch gap-4 lg:grid-cols-[240px_1fr]">
      <Card className="flex h-full flex-col items-center justify-center gap-3 py-6">
        <Score value={s.overall} size={compact ? 120 : 152} />
        <p className="text-sm font-medium">{title}</p>
        {note}
      </Card>
      <div className="grid auto-rows-fr grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
        {SCORE_KEYS.map((k) => (
          <Card key={k} className="flex h-full flex-col items-center justify-center gap-3 px-3 py-5">
            <Score value={s.subs[k]} size={compact ? 72 : 88} />
            <p className="whitespace-nowrap text-center text-sm text-muted-foreground">{SCORE_LABEL[k]}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
