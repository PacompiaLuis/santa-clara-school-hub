import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { FileDown, Printer } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { Card, Logo, PageHeader, ProgressBar } from "@/components/app/common";
import { csLabel, HOY, pct, useStore } from "@/lib/store";
import { pageHead } from "@/lib/head";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/profesor/reportes")({
  head: () => pageHead("Reportes por Curso", "Reporte de asistencia por curso-sección exportable a PDF."),
  component: () => <AppShell rol="PROFESOR"><Reportes /></AppShell>,
});

function Reportes() {
  const s = useStore();
  const mis = s.cursoSecciones.filter((c) => c.profesorId === s.user?.id);
  const [cs, setCs] = useState(mis[0]?.id ?? "");
  const [desde, setDesde] = useState("2026-10-26");
  const [hasta, setHasta] = useState(HOY);
  const [prev, setPrev] = useState(false);
  const curso = s.cursoSecciones.find((c) => c.id === cs);
  const ses = new Set(s.sesiones.filter((x) => x.cursoSeccionId === cs && x.fecha >= desde && x.fecha <= hasta).map((x) => x.id));
  const filas = s.matriculas.filter((m) => m.cursoSeccionId === cs).map((m) => {
    const u = s.usuarios.find((u) => u.id === m.estudianteId);
    const a = s.asistencias.filter((x) => x.estudianteId === m.estudianteId && ses.has(x.sesionId));
    return { nombre: u?.nombre ?? "", dni: u?.dni ?? "", p: a.filter((x) => x.estado === "PRESENTE").length, f: a.filter((x) => x.estado === "AUSENTE").length, j: a.filter((x) => x.estado === "JUSTIFICADO").length, pct: pct(a) };
  });

  const Tabla = ({ print = false }: { print?: boolean }) => (
    <table className="w-full text-sm">
      <thead><tr className="border-b text-left text-muted-foreground"><th className="py-2 pr-3">Estudiante</th><th className="pr-2">P</th><th className="pr-2">F</th><th className="pr-2">J</th><th className="w-1/3">Asistencia</th></tr></thead>
      <tbody>{filas.map((r) => (
        <tr key={r.dni} className="border-b last:border-0"><td className="py-2.5 pr-3 font-medium">{r.nombre}{print && <span className="block text-xs text-muted-foreground">DNI {r.dni}</span>}</td><td className="pr-2 text-success">{r.p}</td><td className="pr-2 text-destructive">{r.f}</td><td className="pr-2 text-info">{r.j}</td>
          <td><div className="flex items-center gap-2"><ProgressBar value={r.pct} /><b className="w-10 text-right">{r.pct}%</b></div></td></tr>))}</tbody>
    </table>
  );

  return (
    <>
      <PageHeader title="Reportes por Curso" desc="Filtra por rango de fechas y exporta"><Button onClick={() => setPrev(true)}><FileDown className="h-4 w-4" /> Exportar Reporte PDF</Button></PageHeader>
      <Card>
        <div className="mb-5 grid gap-3 sm:grid-cols-3">
          <div className="space-y-1.5"><Label>Curso-Sección</Label><Select value={cs} onValueChange={setCs}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{mis.map((c) => <SelectItem key={c.id} value={c.id}>{csLabel(s, c, true)}</SelectItem>)}</SelectContent></Select></div>
          <div className="space-y-1.5"><Label htmlFor="d">Desde</Label><Input id="d" type="date" value={desde} max={hasta} onChange={(e) => setDesde(e.target.value)} /></div>
          <div className="space-y-1.5"><Label htmlFor="h">Hasta</Label><Input id="h" type="date" value={hasta} min={desde} onChange={(e) => setHasta(e.target.value)} /></div>
        </div>
        <p className="mb-3 text-sm text-muted-foreground">{ses.size} sesiones en el rango</p>
        <Tabla />
      </Card>
      <Dialog open={prev} onOpenChange={setPrev}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader><DialogTitle>Vista previa del reporte</DialogTitle></DialogHeader>
          <div id="print-area" className="rounded-xl border bg-card p-6">
            <div className="flex items-center justify-between gap-4 border-b-4 border-primary pb-4">
              <Logo className="h-14" />
              <div className="text-right"><p className="font-display text-lg font-extrabold">Reporte de Asistencia</p><p className="text-xs text-muted-foreground">Año Escolar 2026 · Arequipa</p></div>
            </div>
            <div className="my-4 grid grid-cols-2 gap-2 text-sm"><p><b>Curso-Sección:</b> {curso ? csLabel(s, curso) : ""}</p><p><b>Docente:</b> {s.user?.nombre}</p><p><b>Periodo:</b> {desde} al {hasta}</p><p><b>Sesiones:</b> {ses.size}</p></div>
            <Tabla print />
            <p className="mt-6 text-xs text-muted-foreground">Generado el {HOY} · Sistema de Control de Asistencia Escolar · I.E.P. Santa Clara</p>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setPrev(false)}>Cerrar</Button><Button onClick={() => window.print()}><Printer className="h-4 w-4" /> Descargar / Imprimir PDF</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
