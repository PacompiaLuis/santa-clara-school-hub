import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";
import { Card, Fase2Badge, PageHeader } from "@/components/app/common";
import { csLabel, PERIODOS, useStore } from "@/lib/store";
import { pageHead } from "@/lib/head";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/estudiante/calificaciones")({
  head: () => pageHead("Mis Calificaciones", "Calificaciones por curso y periodo (Ampliación Fase 2)."),
  component: () => <AppShell rol="ESTUDIANTE"><Calif /></AppShell>,
});

function Calif() {
  const s = useStore();
  const cursos = s.matriculas.filter((m) => m.estudianteId === s.user?.id).map((m) => s.cursoSecciones.find((c) => c.id === m.cursoSeccionId)).filter((c) => !!c);
  const prom = (cs: string, p: string) => {
    const v = s.notas.filter((n) => n.estudianteId === s.user?.id && n.cursoSeccionId === cs && n.periodo === p && n.valor !== null).map((n) => n.valor ?? 0);
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
  };
  return (
    <>
      <PageHeader title="Mis Calificaciones" desc="Promedio por curso y bimestre (escala 0 – 20)"><Fase2Badge /></PageHeader>
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b text-left text-muted-foreground"><th className="py-2 pr-3">Curso</th>{PERIODOS.map((p) => <th key={p} className="pr-3">{p}</th>)}</tr></thead>
            <tbody>{cursos.map((c) => (
              <tr key={c.id} className="border-b last:border-0"><td className="py-3 pr-3 font-medium">{csLabel(s, c, true)}</td>
                {PERIODOS.map((p) => { const v = prom(c.id, p); return <td key={p} className={cn("pr-3 font-display text-base font-bold", v === null ? "text-muted-foreground" : v >= 11 ? "text-success" : "text-destructive")}>{v === null ? "—" : v.toFixed(1)}</td>; })}</tr>))}</tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
