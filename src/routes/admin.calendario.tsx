import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { Card, PageHeader } from "@/components/app/common";
import { ANIO, fmt, HOY, useStore } from "@/lib/store";
import { pageHead } from "@/lib/head";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/calendario")({
  head: () => pageHead("Calendario Escolar 2026", "Marca días lectivos y no lectivos del año escolar."),
  component: () => <AppShell rol="ADMIN"><Calendario /></AppShell>,
});

const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Setiembre", "Octubre", "Noviembre", "Diciembre"];

function Calendario() {
  const s = useStore();
  const [mes, setMes] = useState(7);
  const [sel, setSel] = useState<string | null>(null);
  const [motivo, setMotivo] = useState("");
  const primero = new Date(ANIO, mes, 1);
  const offset = (primero.getDay() + 6) % 7;
  const dias = new Date(ANIO, mes + 1, 0).getDate();
  const cells: (string | null)[] = [...Array<null>(offset).fill(null), ...Array.from({ length: dias }, (_, i) => fmt(new Date(ANIO, mes, i + 1)))];
  const dia = sel ? s.calendario[sel] : undefined;

  const guardar = (tipo: "LECTIVO" | "NO_LECTIVO") => {
    if (!sel) return;
    if (tipo === "NO_LECTIVO" && motivo.trim().length < 3) { toast.error("Indica el motivo (ej. Feriado)"); return; }
    const prev = s.calendario[sel];
    const nuevo = { tipo, motivo: tipo === "LECTIVO" ? "" : motivo.trim() };
    s.update((d) => ({ calendario: { ...d.calendario, [sel]: nuevo } }));
    s.log({ usuario: s.user?.usuario ?? "admin", accion: "UPDATE", tabla: "Calendario", anterior: `${sel}: ${prev?.tipo ?? "SIN DEFINIR"}${prev?.motivo ? ` (${prev.motivo})` : ""}`, nuevo: `${sel}: ${tipo}${nuevo.motivo ? ` (${nuevo.motivo})` : ""}` });
    toast.success("Calendario actualizado", { description: `${sel} marcado como ${tipo === "LECTIVO" ? "Lectivo" : "No Lectivo"}` });
    setSel(null);
  };

  return (
    <>
      <PageHeader title="Calendario Escolar 2026" desc="Haz clic en un día para marcarlo como Lectivo o No Lectivo / Feriado">
        <div className="flex items-center gap-3 text-xs"><span className="flex items-center gap-1"><i className="h-3 w-3 rounded bg-success" />Lectivo</span><span className="flex items-center gap-1"><i className="h-3 w-3 rounded bg-destructive" />No lectivo</span></div>
      </PageHeader>
      <Card>
        <div className="mb-4 flex items-center justify-between">
          <Button variant="outline" size="icon" disabled={mes === 0} onClick={() => setMes(mes - 1)} aria-label="Mes anterior"><ChevronLeft /></Button>
          <h2 className="text-xl font-bold">{MESES[mes]} {ANIO}</h2>
          <Button variant="outline" size="icon" disabled={mes === 11} onClick={() => setMes(mes + 1)} aria-label="Mes siguiente"><ChevronRight /></Button>
        </div>
        <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-muted-foreground">{["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((d) => <div key={d}>{d}</div>)}</div>
        <div className="mt-2 grid grid-cols-7 gap-2">
          {cells.map((k, i) => {
            if (!k) return <div key={`e${i}`} />;
            const c = s.calendario[k];
            return (
              <button key={k} type="button" onClick={() => { setSel(k); setMotivo(c?.motivo ?? ""); }}
                className={cn("min-h-20 rounded-xl border p-2 text-left transition-all hover:-translate-y-0.5 hover:shadow-soft outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40",
                  c?.tipo === "LECTIVO" && "border-success/30 bg-success/10", c?.tipo === "NO_LECTIVO" && "border-destructive/30 bg-destructive/10", !c && "bg-muted", k === HOY && "ring-2 ring-primary")}>
                <span className="font-display font-bold">{Number(k.slice(8))}</span>
                <p className={cn("mt-1 line-clamp-2 text-[10px] leading-tight", c?.tipo === "NO_LECTIVO" ? "text-destructive" : "text-success")}>{c ? (c.tipo === "LECTIVO" ? "Lectivo" : c.motivo) : "Vacaciones"}</p>
              </button>
            );
          })}
        </div>
      </Card>
      <Dialog open={!!sel} onOpenChange={(o) => !o && setSel(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Día {sel}</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">Estado actual: <b>{dia?.tipo ?? "Sin definir"}</b>{dia?.motivo ? ` · ${dia.motivo}` : ""}</p>
          <Input placeholder="Motivo (ej. Feriado, Día del Maestro)" maxLength={60} value={motivo} onChange={(e) => setMotivo(e.target.value)} />
          <DialogFooter><Button variant="outline" className="border-success text-success" onClick={() => guardar("LECTIVO")}>Marcar Lectivo</Button><Button variant="destructive" onClick={() => guardar("NO_LECTIVO")}>Marcar No Lectivo</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
