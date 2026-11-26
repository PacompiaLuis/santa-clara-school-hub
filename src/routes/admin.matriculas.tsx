import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { UserPlus, Trash2, AlertOctagon } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { Card, PageHeader } from "@/components/app/common";
import { csLabel, useStore } from "@/lib/store";
import { pageHead } from "@/lib/head";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/admin/matriculas")({
  head: () => pageHead("Gestión de Matrículas", "Matricula estudiantes directamente en cada curso-sección."),
  component: () => <AppShell rol="ADMIN"><Matriculas /></AppShell>,
});

function Matriculas() {
  const s = useStore();
  const [cs, setCs] = useState(s.cursoSecciones[0]?.id ?? "");
  const [est, setEst] = useState("");
  const [conflict, setConflict] = useState("");
  const curso = s.cursoSecciones.find((c) => c.id === cs);
  const lista = s.matriculas.filter((m) => m.cursoSeccionId === cs);
  const estudiantes = s.usuarios.filter((u) => u.rol === "ESTUDIANTE" && u.activo);
  const prof = s.usuarios.find((u) => u.id === curso?.profesorId);

  const matricular = () => {
    if (!est || !curso) return;
    const e = s.usuarios.find((u) => u.id === est);
    if (lista.some((m) => m.estudianteId === est)) {
      const msg = `${e?.nombre ?? ""} ya está matriculado(a) en ${csLabel(s, curso)}.`;
      setConflict(msg); toast.error("HTTP 409 · Conflicto: matrícula duplicada", { description: msg }); return;
    }
    setConflict("");
    s.update((d) => ({ matriculas: [...d.matriculas, { id: `m-${cs}-${est}`, estudianteId: est, cursoSeccionId: cs }] }));
    s.log({ usuario: s.user?.usuario ?? "admin", accion: "INSERT", tabla: "Matricula", anterior: "—", nuevo: `${e?.nombre ?? ""} → ${csLabel(s, curso)}` });
    toast.success("Matrícula registrada", { description: e?.nombre });
    setEst("");
  };
  const quitar = (id: string, nombre: string) => {
    s.update((d) => ({ matriculas: d.matriculas.filter((m) => m.id !== id) }));
    s.log({ usuario: s.user?.usuario ?? "admin", accion: "DELETE", tabla: "Matricula", anterior: `${nombre} → ${curso ? csLabel(s, curso) : ""}`, nuevo: "—" });
    toast("Matrícula retirada", { description: nombre });
  };

  return (
    <>
      <PageHeader title="Gestión de Matrículas" desc="Estudiante ↔ Curso-Sección (Año Escolar 2026 → Grado → Sección → Curso-Sección)" />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="space-y-4">
          <div className="space-y-1.5"><p className="text-sm font-medium">Curso-Sección</p>
            <Select value={cs} onValueChange={(v) => { setCs(v); setConflict(""); }}><SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{s.cursoSecciones.map((c) => <SelectItem key={c.id} value={c.id}>{csLabel(s, c)}</SelectItem>)}</SelectContent></Select>
            {prof && <p className="text-xs text-muted-foreground">Profesor asignado: {prof.nombre}</p>}
          </div>
          <div className="space-y-1.5"><p className="text-sm font-medium">Estudiante</p>
            <Select value={est} onValueChange={(v) => { setEst(v); setConflict(""); }}><SelectTrigger><SelectValue placeholder="Selecciona un estudiante" /></SelectTrigger>
              <SelectContent>{estudiantes.map((u) => <SelectItem key={u.id} value={u.id}>{u.nombre} · {u.dni}</SelectItem>)}</SelectContent></Select>
          </div>
          {conflict && <div role="alert" className="flex gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"><AlertOctagon className="h-4 w-4 shrink-0" /><span><b>409 Conflict:</b> {conflict}</span></div>}
          <Button className="w-full" disabled={!est} onClick={matricular}><UserPlus className="h-4 w-4" /> Matricular</Button>
        </Card>
        <Card className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">{curso ? csLabel(s, curso) : ""}</h2><span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{lista.length} matriculados</span></div>
          <table className="w-full text-sm">
            <thead><tr className="border-b text-left text-muted-foreground"><th className="py-2">#</th><th>Estudiante</th><th>DNI</th><th /></tr></thead>
            <tbody>{lista.map((m, i) => { const u = s.usuarios.find((u) => u.id === m.estudianteId); return (
              <tr key={m.id} className="border-b last:border-0 hover:bg-muted/50"><td className="py-2.5 text-muted-foreground">{i + 1}</td><td className="font-medium">{u?.nombre}</td><td className="font-mono">{u?.dni}</td>
                <td className="text-right"><Button size="icon" variant="ghost" aria-label="Retirar" onClick={() => quitar(m.id, u?.nombre ?? "")}><Trash2 className="h-4 w-4 text-destructive" /></Button></td></tr>); })}</tbody>
          </table>
        </Card>
      </div>
    </>
  );
}
