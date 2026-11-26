import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { ArrowLeft, Ban, CalendarPlus, Lock, Save, PenLine } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { Card, EstadoBadge, PageHeader } from "@/components/app/common";
import { BLOQUES, csLabel, HOY, parse, useStore, type Estado } from "@/lib/store";
import { pageHead } from "@/lib/head";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/profesor/asistencia/$csId")({
  head: () => pageHead("Toma de Asistencia", "Registro de asistencia por sesión de clase."),
  component: Page,
});

function Page() {
  const { csId } = Route.useParams();
  return <AppShell rol="PROFESOR"><Asistencia csId={csId} /></AppShell>;
}

type Draft = Record<string, { estado: Estado; obs: string }>;

function Asistencia({ csId }: { csId: string }) {
  const s = useStore();
  const cs = s.cursoSecciones.find((c) => c.id === csId && c.profesorId === s.user?.id);
  const sesiones = useMemo(() => s.sesiones.filter((x) => x.cursoSeccionId === csId).sort((a, b) => b.fecha.localeCompare(a.fecha)), [s.sesiones, csId]);
  const [selId, setSelId] = useState(sesiones[0]?.id ?? "");
  const [draft, setDraft] = useState<Draft>({});
  const [nueva, setNueva] = useState(false);
  const [nf, setNf] = useState({ fecha: HOY, bloque: BLOQUES[0] ?? "" });
  const [bloqueo, setBloqueo] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [corr, setCorr] = useState<{ estId: string; estado: Estado; motivo: string } | null>(null);

  if (!cs) return <Card><p>Curso no encontrado o no asignado a ti.</p><Button asChild variant="link"><Link to="/profesor">Volver</Link></Button></Card>;

  const ses = sesiones.find((x) => x.id === selId);
  const cerrada = !!ses && ses.fecha < HOY;
  const alumnos = s.matriculas.filter((m) => m.cursoSeccionId === csId).map((m) => s.usuarios.find((u) => u.id === m.estudianteId)).filter((u) => !!u);
  const reg = (estId: string) => s.asistencias.find((a) => a.sesionId === selId && a.estudianteId === estId);
  const valor = (estId: string) => draft[estId] ?? { estado: reg(estId)?.estado ?? "PRESENTE", obs: reg(estId)?.obs ?? "" };
  const set = (estId: string, p: Partial<{ estado: Estado; obs: string }>) => setDraft((d) => ({ ...d, [estId]: { ...valor(estId), ...p } }));

  const crearSesion = () => {
    const dia = s.calendario[nf.fecha];
    if (!dia || dia.tipo !== "LECTIVO") { setBloqueo(`El ${nf.fecha} es un día No Lectivo${dia?.motivo ? ` (${dia.motivo})` : ""}.`); return; }
    if (nf.fecha < HOY) { setBloqueo("No se pueden crear sesiones con fecha pasada."); return; }
    if (sesiones.some((x) => x.fecha === nf.fecha && x.bloque === nf.bloque)) { toast.error("HTTP 409 · Ya existe una sesión en esa fecha y bloque"); return; }
    const id = `s-${csId}-${nf.fecha}-${Date.now()}`;
    s.update((d) => ({ sesiones: [...d.sesiones, { id, cursoSeccionId: csId, fecha: nf.fecha, bloque: nf.bloque }] }));
    toast.success("Sesión creada", { description: `${nf.fecha} · ${nf.bloque}` });
    setSelId(id); setDraft({}); setNueva(false); setBloqueo("");
  };

  const guardar = () => {
    const nuevos = alumnos.map((u) => ({ sesionId: selId, estudianteId: u.id, ...valor(u.id) }));
    s.update((d) => ({ asistencias: [...d.asistencias.filter((a) => a.sesionId !== selId), ...nuevos] }));
    const aus = nuevos.filter((n) => n.estado === "AUSENTE").length;
    toast.success("Asistencia guardada", { description: `${nuevos.length - aus} presentes · ${aus} ausentes` });
    setDraft({}); setConfirm(false);
  };

  const corregir = () => {
    if (!corr || !ses) return;
    if (corr.motivo.trim().length < 10) { toast.error("El motivo es obligatorio (mín. 10 caracteres)"); return; }
    const prev = reg(corr.estId);
    const u = s.usuarios.find((x) => x.id === corr.estId);
    s.update((d) => ({ asistencias: [...d.asistencias.filter((a) => !(a.sesionId === selId && a.estudianteId === corr.estId)), { sesionId: selId, estudianteId: corr.estId, estado: corr.estado, obs: `Corregido: ${corr.motivo.trim()}` }] }));
    s.log({ usuario: s.user?.usuario ?? "", accion: "CORRECCION", tabla: "Asistencia", anterior: `${u?.nombre ?? ""} · ${csLabel(s, cs, true)} · ${ses.fecha}: ${prev?.estado ?? "SIN REGISTRO"}`, nuevo: `${corr.estado} — Motivo: ${corr.motivo.trim()}` });
    toast.success("Corrección registrada en la Bitácora de Auditoría");
    setCorr(null);
  };

  const hayCambios = Object.keys(draft).length > 0;
  const registrada = alumnos.some((u) => reg(u.id));

  return (
    <>
      <Link to="/profesor" className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"><ArrowLeft className="h-4 w-4" /> Mis cursos</Link>
      <PageHeader title={csLabel(s, cs, true)} desc="Sesiones de clase y toma de asistencia">
        <Button onClick={() => { setNueva(true); setBloqueo(""); }}><CalendarPlus className="h-4 w-4" /> Nueva sesión</Button>
      </PageHeader>
      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <Card className="max-h-[70vh] overflow-y-auto p-3">
          <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Sesiones</p>
          {sesiones.map((x) => (
            <button key={x.id} type="button" onClick={() => { setSelId(x.id); setDraft({}); }}
              className={cn("mb-1 flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition-colors hover:bg-muted", x.id === selId && "bg-primary text-primary-foreground hover:bg-primary")}>
              <span><b className="block">{parse(x.fecha).toLocaleDateString("es-PE", { weekday: "short", day: "2-digit", month: "short" })}</b><span className="text-xs opacity-75">{x.bloque}</span></span>
              {x.fecha < HOY ? <Lock className="h-3.5 w-3.5 shrink-0 opacity-70" /> : <span className="rounded-full bg-success px-2 text-[10px] font-bold text-success-foreground">ABIERTA</span>}
            </button>
          ))}
        </Card>
        <Card>
          {!ses ? <p className="text-muted-foreground">Crea una sesión para comenzar.</p> : (
            <>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div><h2 className="font-bold">{parse(ses.fecha).toLocaleDateString("es-PE", { dateStyle: "full" })}</h2><p className="text-sm text-muted-foreground">Bloque {ses.bloque}</p></div>
                {cerrada ? <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-semibold"><Lock className="h-3.5 w-3.5" /> Sesión cerrada · fuera de plazo</span>
                  : <Button disabled={!hayCambios && registrada} onClick={() => setConfirm(true)}><Save className="h-4 w-4" /> Guardar Asistencia</Button>}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b text-left text-muted-foreground"><th className="py-2 pr-3">Estudiante</th><th className="pr-3">Asistencia</th><th className="pr-3">Observación</th>{cerrada && <th />}</tr></thead>
                  <tbody>{alumnos.map((u) => { const v = valor(u.id); return (
                    <tr key={u.id} className="border-b last:border-0">
                      <td className="py-3 pr-3 font-medium">{u.nombre}</td>
                      <td className="pr-3">
                        {cerrada ? <span className="inline-flex items-center gap-2"><Lock className="h-3.5 w-3.5 text-muted-foreground" />{reg(u.id) ? <EstadoBadge estado={reg(u.id)!.estado} /> : <span className="text-xs text-muted-foreground">Sin registro</span>}</span> : (
                          <div className="inline-flex rounded-xl border p-0.5" role="group" aria-label={`Asistencia de ${u.nombre}`}>
                            {(["PRESENTE", "AUSENTE"] as const).map((e) => (
                              <button key={e} type="button" aria-pressed={v.estado === e} onClick={() => set(u.id, { estado: e })}
                                className={cn("rounded-lg px-3 py-1 text-xs font-bold transition-all", v.estado === e ? (e === "PRESENTE" ? "bg-success text-success-foreground" : "bg-destructive text-destructive-foreground") : "text-muted-foreground hover:bg-muted")}>{e}</button>
                            ))}
                          </div>)}
                      </td>
                      <td className="pr-3">{cerrada ? <span className="text-xs text-muted-foreground">{reg(u.id)?.obs || "—"}</span> : <Input className="h-8 min-w-40" maxLength={120} placeholder="Opcional" value={v.obs} onChange={(e) => set(u.id, { obs: e.target.value })} />}</td>
                      {cerrada && <td className="text-right"><Button size="sm" variant="outline" onClick={() => setCorr({ estId: u.id, estado: reg(u.id)?.estado === "PRESENTE" ? "AUSENTE" : "PRESENTE", motivo: "" })}><PenLine className="h-3.5 w-3.5" /> Solicitar Corrección</Button></td>}
                    </tr>); })}</tbody>
                </table>
              </div>
            </>
          )}
        </Card>
      </div>

      <Dialog open={nueva} onOpenChange={setNueva}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nueva sesión de clase</DialogTitle><DialogDescription>Se valida contra el Calendario Escolar 2026.</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5"><Label htmlFor="f">Fecha</Label><Input id="f" type="date" min="2026-03-01" max="2026-12-31" value={nf.fecha} onChange={(e) => { setNf({ ...nf, fecha: e.target.value }); setBloqueo(""); }} /></div>
            <div className="space-y-1.5"><Label>Bloque horario</Label><Select value={nf.bloque} onValueChange={(v) => setNf({ ...nf, bloque: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{BLOQUES.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent></Select></div>
            {bloqueo && <div role="alert" className="flex gap-3 rounded-xl border-2 border-destructive bg-destructive/10 p-4 text-sm text-destructive"><Ban className="h-5 w-5 shrink-0" /><div><b className="block">A prueba de errores: No se pueden crear sesiones en días no lectivos</b>{bloqueo}</div></div>}
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setNueva(false)}>Cancelar</Button><Button onClick={crearSesion}>Crear sesión</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent>
          <DialogHeader><DialogTitle>¿Confirmar registro de asistencia?</DialogTitle>
            <DialogDescription>{alumnos.filter((u) => valor(u.id).estado === "PRESENTE").length} presentes y {alumnos.filter((u) => valor(u.id).estado === "AUSENTE").length} ausentes. Después del día de clase, los cambios requerirán una corrección auditada.</DialogDescription></DialogHeader>
          <DialogFooter><Button variant="outline" onClick={() => setConfirm(false)}>Revisar</Button><Button onClick={guardar}>Confirmar y guardar</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!corr} onOpenChange={(o) => !o && setCorr(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Solicitar Corrección fuera de plazo</DialogTitle><DialogDescription>{s.usuarios.find((u) => u.id === corr?.estId)?.nombre} · {ses?.fecha}. El cambio quedará en la Bitácora de Auditoría.</DialogDescription></DialogHeader>
          {corr && <div className="space-y-4">
            <div className="space-y-1.5"><Label>Nuevo estado</Label><Select value={corr.estado} onValueChange={(v) => setCorr({ ...corr, estado: v as Estado })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="PRESENTE">PRESENTE</SelectItem><SelectItem value="AUSENTE">AUSENTE</SelectItem><SelectItem value="JUSTIFICADO">JUSTIFICADO</SelectItem></SelectContent></Select></div>
            <div className="space-y-1.5"><Label htmlFor="mot">Motivo (obligatorio)</Label><Textarea id="mot" maxLength={300} value={corr.motivo} onChange={(e) => setCorr({ ...corr, motivo: e.target.value })} placeholder="Ej. El estudiante llegó tarde con pase de dirección" />
              <p className={cn("text-xs", corr.motivo.trim().length < 10 ? "text-destructive" : "text-success")}>{corr.motivo.trim().length}/10 caracteres mínimos</p></div>
          </div>}
          <DialogFooter><Button variant="outline" onClick={() => setCorr(null)}>Cancelar</Button><Button disabled={!corr || corr.motivo.trim().length < 10} onClick={corregir}>Registrar corrección</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
