import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app/AppShell";
import { Card, EstadoBadge, PageHeader } from "@/components/app/common";
import { csLabel, parse, useStore } from "@/lib/store";
import { pageHead } from "@/lib/head";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/estudiante/historial")({
  head: () => pageHead("Mi Historial de Asistencia", "Historial de asistencia filtrable por curso y estado."),
  component: () => <AppShell rol="ESTUDIANTE"><Historial /></AppShell>,
});

function Historial() {
  const s = useStore();
  const [cs, setCs] = useState("TODOS");
  const [est, setEst] = useState("TODOS");
  const cursos = s.matriculas.filter((m) => m.estudianteId === s.user?.id).map((m) => s.cursoSecciones.find((c) => c.id === m.cursoSeccionId)).filter((c) => !!c);
  const filas = s.asistencias.filter((a) => a.estudianteId === s.user?.id).map((a) => ({ a, ses: s.sesiones.find((x) => x.id === a.sesionId) }))
    .filter((r) => r.ses && (cs === "TODOS" || r.ses.cursoSeccionId === cs) && (est === "TODOS" || r.a.estado === est))
    .sort((x, y) => (y.ses?.fecha ?? "").localeCompare(x.ses?.fecha ?? ""));
  return (
    <>
      <PageHeader title="Mi Historial de Asistencia" desc={`${filas.length} registros`} />
      <Card>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <Select value={cs} onValueChange={setCs}><SelectTrigger className="sm:w-72"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="TODOS">Todos los cursos</SelectItem>{cursos.map((c) => <SelectItem key={c.id} value={c.id}>{csLabel(s, c, true)}</SelectItem>)}</SelectContent></Select>
          <Select value={est} onValueChange={setEst}><SelectTrigger className="sm:w-48"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="TODOS">Todos los estados</SelectItem><SelectItem value="PRESENTE">Presente</SelectItem><SelectItem value="AUSENTE">Ausente</SelectItem><SelectItem value="JUSTIFICADO">Justificado</SelectItem></SelectContent></Select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b text-left text-muted-foreground"><th className="py-2 pr-3">Fecha</th><th className="pr-3">Bloque</th><th className="pr-3">Curso</th><th className="pr-3">Estado</th><th>Observación del docente</th></tr></thead>
            <tbody>{filas.map(({ a, ses }) => { const c = s.cursoSecciones.find((c) => c.id === ses?.cursoSeccionId); return (
              <tr key={a.sesionId} className="border-b last:border-0 hover:bg-muted/50"><td className="whitespace-nowrap py-2.5 pr-3">{ses ? parse(ses.fecha).toLocaleDateString("es-PE", { weekday: "short", day: "2-digit", month: "short" }) : ""}</td><td className="whitespace-nowrap pr-3 font-mono text-xs">{ses?.bloque}</td><td className="pr-3">{c ? csLabel(s, c, true) : ""}</td><td className="pr-3"><EstadoBadge estado={a.estado} /></td><td className="text-muted-foreground">{a.obs || "—"}</td></tr>); })}
              {filas.length === 0 && <tr><td colSpan={5} className="py-8 text-center text-muted-foreground">Sin registros</td></tr>}</tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
