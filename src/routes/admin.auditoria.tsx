import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Lock, Search } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { Card, PageHeader } from "@/components/app/common";
import { useStore } from "@/lib/store";
import { pageHead } from "@/lib/head";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/auditoria")({
  head: () => pageHead("Bitácora de Auditoría", "Registro inmutable de cambios del sistema."),
  component: () => <AppShell rol="ADMIN"><Auditoria /></AppShell>,
});

const accCls: Record<string, string> = { INSERT: "bg-success/15 text-success", UPDATE: "bg-info/15 text-info", DELETE: "bg-destructive/15 text-destructive", CORRECCION: "bg-gold/20 text-gold-foreground" };

function Auditoria() {
  const s = useStore();
  const [q, setQ] = useState("");
  const rows = s.auditoria.filter((a) => JSON.stringify(a).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageHeader title="Bitácora de Auditoría en Vivo" desc="Registros inmutables: solo lectura, ordenados del más reciente al más antiguo">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary"><Lock className="h-3.5 w-3.5" /> Inmutable</span>
      </PageHeader>
      <Card>
        <div className="relative mb-4"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input className="pl-9" placeholder="Filtrar bitácora…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b text-left text-muted-foreground"><th className="py-2 pr-3">Fecha/Hora</th><th className="pr-3">Usuario</th><th className="pr-3">Acción</th><th className="pr-3">Tabla</th><th className="pr-3">Valor Anterior</th><th>Valor Nuevo</th></tr></thead>
            <tbody>{rows.map((a) => (
              <tr key={a.id} className="border-b align-top last:border-0 hover:bg-muted/50">
                <td className="whitespace-nowrap py-3 pr-3 font-mono text-xs">{a.fecha}</td><td className="pr-3 font-medium">{a.usuario}</td>
                <td className="pr-3"><span className={cn("rounded-full px-2 py-0.5 text-xs font-bold", accCls[a.accion] ?? "bg-muted")}>{a.accion}</span></td>
                <td className="pr-3">{a.tabla}</td>
                <td className="pr-3"><span className="block rounded-lg bg-destructive/10 px-2 py-1 font-mono text-xs text-destructive line-through decoration-destructive/40">− {a.anterior}</span></td>
                <td><span className="block rounded-lg bg-success/10 px-2 py-1 font-mono text-xs text-success">+ {a.nuevo}</span></td>
              </tr>))}</tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
