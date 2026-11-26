import { createFileRoute } from "@tanstack/react-router";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from "recharts";
import { Users, Percent, CalendarCheck, AlertTriangle } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { Card, Kpi, PageHeader, ProgressBar } from "@/components/app/common";
import { HOY, parse, pct, useStore } from "@/lib/store";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/admin/")({
  head: () => pageHead("Dashboard Ejecutivo", "Indicadores de asistencia escolar de la I.E.P. Santa Clara."),
  component: () => <AppShell rol="ADMIN"><Dashboard /></AppShell>,
});

function Dashboard() {
  const s = useStore();
  const matriculados = new Set(s.matriculas.map((m) => m.estudianteId)).size;
  const semIni = parse(HOY); semIni.setDate(semIni.getDate() - 7);
  const sesSem = new Set(s.sesiones.filter((x) => parse(x.fecha) >= semIni).map((x) => x.id));
  const asisSem = s.asistencias.filter((a) => sesSem.has(a.sesionId));
  const hoy = s.sesiones.filter((x) => x.fecha === HOY).length;
  const faltas: Record<string, number> = {};
  s.asistencias.forEach((a) => { if (a.estado === "AUSENTE") faltas[a.estudianteId] = (faltas[a.estudianteId] ?? 0) + 1; });
  const alertas = Object.entries(faltas).filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1]);
  const porGrado = s.grados.map((g) => {
    const cs = new Set(s.cursoSecciones.filter((c) => c.gradoId === g.id).map((c) => c.id));
    const ses = new Set(s.sesiones.filter((x) => cs.has(x.cursoSeccionId)).map((x) => x.id));
    return { grado: g.nombre, asistencia: pct(s.asistencias.filter((a) => ses.has(a.sesionId))) };
  });
  const colors = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)"];

  return (
    <>
      <PageHeader title="Dashboard Ejecutivo" desc={`Resumen al ${parse(HOY).toLocaleDateString("es-PE", { dateStyle: "full" })}`} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={Users} label="Estudiantes matriculados" value={matriculados} hint="Año escolar 2026" />
        <Kpi icon={Percent} label="% Asistencia semanal" value={`${pct(asisSem)}%`} hint="Últimos 7 días" tone="success" />
        <Kpi icon={CalendarCheck} label="Sesiones dictadas hoy" value={hoy} hint="Se actualiza en vivo" tone="info" />
        <Kpi icon={AlertTriangle} label="Alertas de inasistencia" value={alertas.length} hint="3 o más faltas" tone="destructive" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h2 className="font-bold">Asistencia por grado</h2>
          <p className="text-sm text-muted-foreground">Porcentaje acumulado del periodo</p>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={porGrado}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="grado" tickLine={false} axisLine={false} />
                <YAxis domain={[0, 100]} tickLine={false} axisLine={false} unit="%" />
                <Tooltip cursor={{ fill: "var(--muted)" }} formatter={(v) => [`${String(v)}%`, "Asistencia"]} />
                <Bar dataKey="asistencia" isAnimationActive={false} radius={[10, 10, 0, 0]}>
                  {porGrado.map((_, i) => <Cell key={i} fill={colors[i % 3]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <h2 className="font-bold">Alertas de inasistencia</h2>
          <ul className="mt-4 space-y-4">
            {alertas.length === 0 && <li className="text-sm text-muted-foreground">Sin alertas activas.</li>}
            {alertas.slice(0, 6).map(([id, n]) => {
              const u = s.usuarios.find((u) => u.id === id);
              const total = s.asistencias.filter((a) => a.estudianteId === id);
              return (
                <li key={id}>
                  <div className="mb-1 flex justify-between gap-2 text-sm"><span className="truncate font-medium">{u?.nombre}</span><span className="shrink-0 font-semibold text-destructive">{n} faltas</span></div>
                  <ProgressBar value={pct(total)} />
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
    </>
  );
}
