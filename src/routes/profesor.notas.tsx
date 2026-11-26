import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Save } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { Card, Fase2Badge, PageHeader } from "@/components/app/common";
import { csLabel, PERIODOS, TIPOS_EVAL, useStore } from "@/lib/store";
import { pageHead } from "@/lib/head";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/profesor/notas")({
  head: () => pageHead("Registro de Notas", "Registro de calificaciones (Ampliación Fase 2)."),
  component: () => <AppShell rol="PROFESOR"><Notas /></AppShell>,
});

function Notas() {
  const s = useStore();
  const mis = s.cursoSecciones.filter((c) => c.profesorId === s.user?.id);
  const [cs, setCs] = useState(mis[0]?.id ?? "");
  const [per, setPer] = useState(PERIODOS[2] ?? "");
  const [ed, setEd] = useState<Record<string, string>>({});
  const alumnos = s.matriculas.filter((m) => m.cursoSeccionId === cs).map((m) => s.usuarios.find((u) => u.id === m.estudianteId)).filter((u) => !!u);
  const key = (e: string, t: string) => `${e}|${t}`;
  const actual = (e: string, t: string) => ed[key(e, t)] ?? String(s.notas.find((n) => n.estudianteId === e && n.cursoSeccionId === cs && n.periodo === per && n.tipo === t)?.valor ?? "");
  const invalido = (v: string) => v !== "" && (!/^\d{1,2}(\.\d{1,2})?$/.test(v) || Number(v) < 0 || Number(v) > 20);
  const errores = Object.values(ed).some(invalido);

  const guardar = () => {
    if (errores) { toast.error("Corrige las notas fuera del rango 0 – 20"); return; }
    s.update((d) => {
      let notas = [...d.notas];
      for (const [k, v] of Object.entries(ed)) {
        const [e, t] = k.split("|");
        notas = notas.filter((n) => !(n.estudianteId === e && n.cursoSeccionId === cs && n.periodo === per && n.tipo === t));
        notas.push({ estudianteId: e ?? "", cursoSeccionId: cs, periodo: per, tipo: t ?? "", valor: v === "" ? null : Number(v) });
      }
      return { notas };
    });
    toast.success("Notas guardadas", { description: `${Object.keys(ed).length} calificaciones actualizadas` });
    setEd({});
  };

  return (
    <>
      <PageHeader title="Registro de Notas" desc="Escala vigesimal 0 – 20, admite decimales"><Fase2Badge /></PageHeader>
      <Card>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <Select value={cs} onValueChange={(v) => { setCs(v); setEd({}); }}><SelectTrigger className="sm:w-72"><SelectValue /></SelectTrigger><SelectContent>{mis.map((c) => <SelectItem key={c.id} value={c.id}>{csLabel(s, c, true)}</SelectItem>)}</SelectContent></Select>
          <Select value={per} onValueChange={(v) => { setPer(v); setEd({}); }}><SelectTrigger className="sm:w-48"><SelectValue /></SelectTrigger><SelectContent>{PERIODOS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent></Select>
          <Button className="sm:ml-auto" disabled={!Object.keys(ed).length || errores} onClick={guardar}><Save className="h-4 w-4" /> Guardar notas</Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b text-left text-muted-foreground"><th className="py-2 pr-3">Estudiante</th>{TIPOS_EVAL.map((t) => <th key={t} className="pr-3">{t}</th>)}<th>Promedio</th></tr></thead>
            <tbody>{alumnos.map((u) => {
              const vals = TIPOS_EVAL.map((t) => actual(u.id, t)).filter((v) => v !== "" && !invalido(v)).map(Number);
              const prom = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
              return (
                <tr key={u.id} className="border-b last:border-0">
                  <td className="py-2.5 pr-3 font-medium">{u.nombre}</td>
                  {TIPOS_EVAL.map((t) => { const v = actual(u.id, t); return (
                    <td key={t} className="pr-3"><Input aria-label={`${t} de ${u.nombre}`} inputMode="decimal" className={cn("h-8 w-20", invalido(v) && "border-destructive bg-destructive/10")} value={v} onChange={(e) => setEd({ ...ed, [key(u.id, t)]: e.target.value.replace(",", ".") })} /></td>); })}
                  <td className={cn("font-display font-bold", prom !== null && (prom >= 11 ? "text-success" : "text-destructive"))}>{prom !== null ? prom.toFixed(1) : "—"}</td>
                </tr>);
            })}</tbody>
          </table>
        </div>
        {errores && <p className="mt-3 text-sm text-destructive">Hay notas inválidas: deben estar entre 0 y 20 (máx. 2 decimales).</p>}
      </Card>
    </>
  );
}
