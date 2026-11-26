import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Sparkles } from "lucide-react";
import logo from "@/assets/santa-clara-logo.png.asset.json";
import type { Estado } from "@/lib/store";
import { cn } from "@/lib/utils";

export function Logo({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <div className={cn("inline-flex items-center rounded-xl", onDark && "bg-card px-3 py-2", className)}>
      <img src={logo.url} alt="Escudo oficial I.E.P. Santa Clara" className="h-full w-auto object-contain" />
    </div>
  );
}

export function Fase2Badge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-gold/40 bg-gold/15 px-2.5 py-0.5 text-xs font-semibold text-gold-foreground">
      <Sparkles className="h-3 w-3" /> Ampliación Fase 2 (Sujeto a SRS)
    </span>
  );
}

const estadoCls: Record<Estado, string> = {
  PRESENTE: "bg-success/15 text-success border-success/30",
  AUSENTE: "bg-destructive/15 text-destructive border-destructive/30",
  JUSTIFICADO: "bg-info/15 text-info border-info/30",
};
export function EstadoBadge({ estado }: { estado: Estado }) {
  return <span className={cn("inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold", estadoCls[estado])}>{estado}</span>;
}

export function Kpi({ icon: Icon, label, value, hint, tone = "primary" }: { icon: LucideIcon; label: string; value: ReactNode; hint?: string; tone?: "primary" | "success" | "info" | "destructive" | "gold" }) {
  const tones = {
    primary: "bg-primary/10 text-primary", success: "bg-success/15 text-success", info: "bg-info/15 text-info",
    destructive: "bg-destructive/15 text-destructive", gold: "bg-gold/20 text-gold-foreground",
  };
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 font-display text-3xl font-extrabold tracking-tight">{value}</p>
          {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
        </div>
        <div className={cn("shrink-0 rounded-xl p-2.5", tones[tone])}><Icon className="h-5 w-5" /></div>
      </div>
    </div>
  );
}

export function PageHeader({ title, desc, children }: { title: string; desc?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {desc && <p className="mt-1 text-sm text-muted-foreground">{desc}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-2xl border bg-card p-5 shadow-soft", className)}>{children}</div>;
}

export function ProgressBar({ value }: { value: number }) {
  const c = value >= 85 ? "bg-success" : value >= 70 ? "bg-gold" : "bg-destructive";
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
      <div className={cn("h-full rounded-full transition-all duration-700", c)} style={{ width: `${value}%` }} />
    </div>
  );
}
