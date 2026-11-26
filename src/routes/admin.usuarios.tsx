import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Plus, Search } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { Card, PageHeader } from "@/components/app/common";
import { useStore, type Rol } from "@/lib/store";
import { pageHead } from "@/lib/head";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/admin/usuarios")({
  head: () => pageHead("Gestión de Usuarios", "Crea y habilita usuarios del sistema de asistencia."),
  component: () => <AppShell rol="ADMIN"><Usuarios /></AppShell>,
});

function Usuarios() {
  const s = useStore();
  const [q, setQ] = useState("");
  const [rol, setRol] = useState<"TODOS" | Rol>("TODOS");
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ dni: "", nombre: "", rol: "ESTUDIANTE" as Rol });
  const [t, setT] = useState(false);

  const lista = s.usuarios.filter((u) => u.rol !== "ADMIN" && (rol === "TODOS" || u.rol === rol) && (u.nombre.toLowerCase().includes(q.toLowerCase()) || u.dni.includes(q)));
  const dniErr = !/^\d{8}$/.test(f.dni) ? "El DNI debe tener exactamente 8 dígitos numéricos" : s.usuarios.some((u) => u.dni === f.dni) ? "HTTP 409: ya existe un usuario con este DNI" : "";
  const nomErr = f.nombre.trim().length < 5 ? "Ingresa nombre y apellidos (mín. 5 caracteres)" : "";

  const crear = () => {
    setT(true);
    if (dniErr || nomErr) return;
    const id = `u${Date.now()}`;
    s.update((d) => ({ usuarios: [...d.usuarios, { id, dni: f.dni, usuario: f.dni, nombre: f.nombre.trim(), rol: f.rol, activo: true, password: f.rol === "PROFESOR" ? "prof123" : "est123" }] }));
    s.log({ usuario: s.user?.usuario ?? "admin", accion: "INSERT", tabla: "Usuario", anterior: "—", nuevo: `${f.nombre.trim()} (${f.rol}, DNI ${f.dni})` });
    toast.success("Usuario creado", { description: `${f.nombre.trim()} ya puede iniciar sesión con su DNI.` });
    setOpen(false); setF({ dni: "", nombre: "", rol: "ESTUDIANTE" }); setT(false);
  };

  const toggle = (id: string) => {
    const u = s.usuarios.find((x) => x.id === id); if (!u) return;
    s.update((d) => ({ usuarios: d.usuarios.map((x) => (x.id === id ? { ...x, activo: !x.activo } : x)) }));
    s.log({ usuario: s.user?.usuario ?? "admin", accion: "UPDATE", tabla: "Usuario", anterior: `${u.nombre}: ${u.activo ? "HABILITADO" : "DESHABILITADO"}`, nuevo: `${u.nombre}: ${u.activo ? "DESHABILITADO" : "HABILITADO"}` });
    toast(u.activo ? "Usuario deshabilitado" : "Usuario habilitado", { description: u.nombre });
  };

  return (
    <>
      <PageHeader title="Gestión de Usuarios" desc="Profesores y estudiantes del año escolar 2026">
        <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Nuevo usuario</Button>
      </PageHeader>
      <Card>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input className="pl-9" placeholder="Buscar por nombre o DNI…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <Select value={rol} onValueChange={(v) => setRol(v as typeof rol)}>
            <SelectTrigger className="sm:w-48"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="TODOS">Todos los roles</SelectItem><SelectItem value="PROFESOR">Profesor</SelectItem><SelectItem value="ESTUDIANTE">Estudiante</SelectItem></SelectContent>
          </Select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b text-left text-muted-foreground"><th className="py-2 pr-3">DNI</th><th className="pr-3">Nombre</th><th className="pr-3">Rol</th><th className="pr-3">Estado</th><th className="text-right">Habilitado</th></tr></thead>
            <tbody>
              {lista.map((u) => (
                <tr key={u.id} className="border-b last:border-0 hover:bg-muted/50">
                  <td className="py-3 pr-3 font-mono">{u.dni}</td><td className="pr-3 font-medium">{u.nombre}</td>
                  <td className="pr-3"><span className={u.rol === "PROFESOR" ? "rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary" : "rounded-full bg-info/15 px-2 py-0.5 text-xs font-semibold text-info"}>{u.rol === "PROFESOR" ? "Profesor" : "Estudiante"}</span></td>
                  <td className="pr-3 text-xs">{u.activo ? <span className="text-success">● Activo</span> : <span className="text-muted-foreground">● Inactivo</span>}</td>
                  <td className="text-right"><Switch checked={u.activo} onCheckedChange={() => toggle(u.id)} aria-label={`Habilitar ${u.nombre}`} /></td>
                </tr>
              ))}
              {lista.length === 0 && <tr><td colSpan={5} className="py-8 text-center text-muted-foreground">Sin resultados</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Crear usuario</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5"><Label htmlFor="dni">DNI</Label>
              <Input id="dni" inputMode="numeric" maxLength={8} value={f.dni} onChange={(e) => setF({ ...f, dni: e.target.value.replace(/\D/g, "") })} className={t && dniErr ? "border-destructive" : ""} />
              {(t || f.dni) && dniErr ? <p className="text-xs text-destructive">{dniErr}</p> : f.dni && <p className="text-xs text-success">DNI válido</p>}
            </div>
            <div className="space-y-1.5"><Label htmlFor="nom">Nombre completo</Label>
              <Input id="nom" maxLength={100} value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} className={t && nomErr ? "border-destructive" : ""} />
              {t && nomErr && <p className="text-xs text-destructive">{nomErr}</p>}
            </div>
            <div className="space-y-1.5"><Label>Rol</Label>
              <Select value={f.rol} onValueChange={(v) => setF({ ...f, rol: v as Rol })}><SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="PROFESOR">Profesor</SelectItem><SelectItem value="ESTUDIANTE">Estudiante</SelectItem></SelectContent></Select>
            </div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button><Button onClick={crear}>Crear y habilitar</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
