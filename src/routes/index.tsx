import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { FileX2, History, Zap, ShieldCheck, BookOpen, GraduationCap, Loader2, AlertCircle } from "lucide-react";
import { useStore, type Rol, type Usuario } from "@/lib/store";
import { Logo } from "@/components/app/common";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Iniciar sesión | Asistencia Escolar I.E.P. Santa Clara" },
      { name: "description", content: "Accede al sistema web de control de asistencia de la I.E.P. Santa Clara, Arequipa." },
      { property: "og:title", content: "Asistencia Escolar | I.E.P. Santa Clara" },
      { property: "og:description", content: "Control de asistencia digital, trazable y con reportes instantáneos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Login,
});

const destino: Record<Rol, "/admin" | "/profesor" | "/estudiante"> = { ADMIN: "/admin", PROFESOR: "/profesor", ESTUDIANTE: "/estudiante" };

function Login() {
  const { usuarios, setUser } = useStore();
  const navigate = useNavigate();
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [touched, setTouched] = useState({ id: false, pw: false });
  const [err401, setErr401] = useState(false);
  const [loading, setLoading] = useState(false);

  const idErr = !id ? "Ingresa tu DNI o usuario" : /^\d+$/.test(id) ? (id.length !== 8 ? `El DNI debe tener 8 dígitos (${id.length}/8)` : "") : id.length < 3 ? "El usuario debe tener al menos 3 caracteres" : "";
  const pwErr = !pw ? "Ingresa tu contraseña" : pw.length < 6 ? "Mínimo 6 caracteres" : "";

  const entrar = (u: Usuario) => {
    setUser(u);
    toast.success(`Bienvenido(a), ${u.nombre.split(" ")[0]}`);
    void navigate({ to: destino[u.rol] });
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ id: true, pw: true });
    if (idErr || pwErr) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const u = usuarios.find((u) => (u.dni === id || u.usuario === id) && u.password === pw && u.activo);
      if (!u) { setErr401(true); toast.error("HTTP 401 · No autorizado", { description: "Credenciales inválidas o usuario deshabilitado." }); return; }
      entrar(u);
    }, 600);
  };

  const demo = (rol: Rol) => { const u = usuarios.find((u) => u.rol === rol && u.activo); if (u) entrar(u); };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-hero p-12 text-primary-foreground lg:flex">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-gold/20 blur-3xl" />
        <Logo onDark className="h-20 self-start" />
        <div className="relative">
          <span className="rounded-full bg-gold px-3 py-1 text-xs font-bold text-gold-foreground">Año Escolar 2026</span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight xl:text-5xl">Sistema Web de Control de Asistencia Escolar</h1>
          <p className="mt-4 max-w-md text-primary-foreground/80">Del cuaderno de papel a un registro digital, confiable y auditable para toda la comunidad Santa Clara.</p>
          <div className="mt-10 grid gap-4">
            {[
              [FileX2, "Adiós a los registros en papel", "La asistencia se toma en segundos desde cualquier dispositivo."],
              [History, "Trazabilidad total", "Cada corrección queda registrada con motivo, usuario y valores."],
              [Zap, "Reportes instantáneos", "Asistencia por curso-sección lista para exportar en PDF."],
            ].map(([Icon, t, d]) => {
              const I = Icon as typeof Zap;
              return (
                <div key={t as string} className="flex gap-4 rounded-2xl border border-primary-foreground/15 bg-primary-foreground/10 p-4 backdrop-blur">
                  <div className="h-fit rounded-xl bg-gold p-2 text-gold-foreground"><I className="h-5 w-5" /></div>
                  <div><p className="font-display font-bold">{t as string}</p><p className="text-sm text-primary-foreground/75">{d as string}</p></div>
                </div>
              );
            })}
          </div>
        </div>
        <p className="relative text-xs text-primary-foreground/60">I.E.P. Santa Clara · Arequipa, Perú</p>
      </section>

      <section className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <Logo className="mb-8 h-16 lg:hidden" />
          <h2 className="text-3xl font-extrabold tracking-tight">Iniciar sesión</h2>
          <p className="mt-1 text-sm text-muted-foreground">Usa tu DNI o usuario institucional.</p>
          <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
            {err401 && (
              <div role="alert" className="flex gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                <AlertCircle className="h-4 w-4 shrink-0" /><span><b>Error 401:</b> DNI/usuario o contraseña incorrectos.</span>
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="id">DNI o usuario</Label>
              <Input id="id" value={id} maxLength={30} placeholder="Ej. 40123456 o admin" aria-invalid={touched.id && !!idErr}
                className={touched.id && idErr ? "border-destructive" : touched.id ? "border-success" : ""}
                onChange={(e) => { setId(e.target.value.trim()); setTouched((t) => ({ ...t, id: true })); setErr401(false); }} />
              {touched.id && idErr && <p className="text-xs text-destructive">{idErr}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pw">Contraseña</Label>
              <Input id="pw" type="password" value={pw} maxLength={50} aria-invalid={touched.pw && !!pwErr}
                className={touched.pw && pwErr ? "border-destructive" : ""}
                onChange={(e) => { setPw(e.target.value); setTouched((t) => ({ ...t, pw: true })); setErr401(false); }} />
              {touched.pw && pwErr && <p className="text-xs text-destructive">{pwErr}</p>}
            </div>
            <Button type="submit" className="h-11 w-full" disabled={loading}>{loading && <Loader2 className="h-4 w-4 animate-spin" />} Ingresar</Button>
          </form>

          <div className="my-8 flex items-center gap-3 text-xs text-muted-foreground"><div className="h-px flex-1 bg-border" />Acceso Rápido de Demostración<div className="h-px flex-1 bg-border" /></div>
          <div className="grid grid-cols-3 gap-3">
            {([["ADMIN", "Administrador", ShieldCheck], ["PROFESOR", "Profesor", BookOpen], ["ESTUDIANTE", "Estudiante", GraduationCap]] as const).map(([r, l, I]) => (
              <button key={r} type="button" onClick={() => demo(r)}
                className="group rounded-2xl border bg-card p-4 text-center shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary focus-visible:ring-3 focus-visible:ring-ring/40 outline-hidden">
                <div className="mx-auto w-fit rounded-xl bg-primary/10 p-2.5 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground"><I className="h-5 w-5" /></div>
                <p className="mt-2 text-sm font-semibold">{l}</p>
              </button>
            ))}
          </div>
          <p className="mt-6 text-center text-xs text-muted-foreground">Demo: admin / admin123 · 40123456 / prof123 · 70111222 / est123</p>
        </div>
      </section>
    </div>
  );
}
