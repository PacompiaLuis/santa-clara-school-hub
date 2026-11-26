import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, XCircle, Percent, Info } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { Card, Kpi, PageHeader, ProgressBar } from "@/components/app/common";
import { csLabel, pct, useStore } from "@/lib/store";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/estudiante/")({
  head: () => pageHead("Panel del Estudiante", "Resumen de asistencia del estudiante."),
  component: () => <AppShell rol="ESTUDIANTE"><Panel /></AppShell>,
});

function Panel() {
  const s = useStore();
  const mias = s.asistencias.filter((a) => a.estudianteId === s.user?.id);
  const g = pct(mias);
  const cursos = s.matriculas.filter((m) => m.estudianteId === s.user?.id).map((m) => s.cursoSecciones.find((c) => c.id === m.cursoSeccionId)).filter((c) => !!c);
  return (
    <>
      <PageHeader title={`Hola, ${s.user?.nombre.split(" ")[0] ?? ""}`} desc="Tu resumen de asistencia del año escolar 2026" />
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-1">
          <div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">Asistencia global</p><Percent className="h-5 w-5 text-primary" /></div>
          <p className="my-2 font-display text-5xl font-extrabold">{g}%</p>
          <ProgressBar value={g} />
          <p className="mt-2 text-xs text-muted-foreground">{g >= 85 ? "¡Excelente! Sigue así." : g >= 70 ? "Atención: procura no faltar." : "Riesgo: comunícate con tu tutor."}</p>
        </Card>
        <Kpi icon={CheckCircle2} label="Total de asistencias" value={mias.filter((a) => a.estado === "PRESENTE").length} tone="success" />
        <Kpi icon={XCircle} label="Total de faltas" value={mias.filter((a) => a.estado === "AUSENTE").length} hint={`${mias.filter((a) => a.estado === "JUSTIFICADO").length} justificadas`} tone="destructive" />
      </div>
      <Card className="mt-6">
        <h2 className="mb-4 font-bold">Asistencia por curso</h2>
        <div className="space-y-4">{cursos.map((c) => {
          const ids = new Set(s.sesiones.filter((x) => x.cursoSeccionId === c.id).map((x) => x.id));
          const p = pct(mias.filter((a) => ids.has(a.sesionId)));
          return <div key={c.id}><div className="mb-1 flex justify-between text-sm"><span>{csLabel(s, c, true)}</span><b>{p}%</b></div><ProgressBar value={p} /></div>;
        })}</div>
        <p className="mt-5 flex items-center gap-2 text-xs text-muted-foreground"><Info className="h-3.5 w-3.5" /> Las faltas justificadas no reducen tu porcentaje.</p>
      </Card>
    </>
  );
}
