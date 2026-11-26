import { createFileRoute, Link } from "@tanstack/react-router";
import { ClipboardCheck, Users, CalendarClock } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { PageHeader, ProgressBar } from "@/components/app/common";
import { csLabel, pct, useStore } from "@/lib/store";
import { pageHead } from "@/lib/head";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/profesor/")({
  head: () => pageHead("Mis Cursos Asignados", "Cursos-sección asignados al profesor."),
  component: () => <AppShell rol="PROFESOR"><Cursos /></AppShell>,
});

function Cursos() {
  const s = useStore();
  const mis = s.cursoSecciones.filter((c) => c.profesorId === s.user?.id);
  return (
    <>
      <PageHeader title="Mis Cursos Asignados" desc={`Hola, ${s.user?.nombre ?? ""}. Selecciona un curso para tomar asistencia.`} />
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {mis.map((c, i) => {
          const ses = s.sesiones.filter((x) => x.cursoSeccionId === c.id);
          const ids = new Set(ses.map((x) => x.id));
          const p = pct(s.asistencias.filter((a) => ids.has(a.sesionId)));
          const n = s.matriculas.filter((m) => m.cursoSeccionId === c.id).length;
          return (
            <div key={c.id} className="group overflow-hidden rounded-2xl border bg-card shadow-soft transition-all hover:-translate-y-1">
              <div className="bg-hero p-5 text-primary-foreground" style={{ filter: `hue-rotate(${i * 25}deg)` }}>
                <p className="text-xs font-semibold uppercase tracking-widest opacity-80">{s.grados.find((g) => g.id === c.gradoId)?.nombre} · Sección {c.seccion}</p>
                <h2 className="mt-1 text-2xl font-extrabold">{c.curso}</h2>
              </div>
              <div className="space-y-4 p-5">
                <div className="flex justify-between text-sm text-muted-foreground"><span className="flex items-center gap-1.5"><Users className="h-4 w-4" />{n} estudiantes</span><span className="flex items-center gap-1.5"><CalendarClock className="h-4 w-4" />{ses.length} sesiones</span></div>
                <div><div className="mb-1 flex justify-between text-xs"><span>Asistencia</span><b>{p}%</b></div><ProgressBar value={p} /></div>
                <Button asChild className="w-full"><Link to="/profesor/asistencia/$csId" params={{ csId: c.id }}><ClipboardCheck className="h-4 w-4" /> Abrir Registro de Asistencia</Link></Button>
              </div>
              <span className="sr-only">{csLabel(s, c)}</span>
            </div>
          );
        })}
      </div>
    </>
  );
}
