import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard, Users, ClipboardList, CalendarDays, ShieldCheck, BookOpen, GraduationCap, FileBarChart,
  History, Award, LogOut, Palette, HeartPulse, Menu, X,
} from "lucide-react";
import { useStore, type Rol } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Logo } from "./common";
import { HeartModal, KitUIModal } from "./modals";
import { cn } from "@/lib/utils";

type Item = { to: string; label: string; icon: typeof Users; fase2?: boolean };
const menus: Record<Rol, Item[]> = {
  ADMIN: [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { to: "/admin/usuarios", label: "Usuarios", icon: Users },
    { to: "/admin/matriculas", label: "Matrículas", icon: ClipboardList },
    { to: "/admin/calendario", label: "Calendario 2026", icon: CalendarDays },
    { to: "/admin/auditoria", label: "Bitácora de Auditoría", icon: ShieldCheck },
  ],
  PROFESOR: [
    { to: "/profesor", label: "Mis Cursos", icon: BookOpen },
    { to: "/profesor/notas", label: "Registro de Notas", icon: Award, fase2: true },
    { to: "/profesor/reportes", label: "Reportes", icon: FileBarChart },
  ],
  ESTUDIANTE: [
    { to: "/estudiante", label: "Mi Panel", icon: LayoutDashboard },
    { to: "/estudiante/historial", label: "Mi Historial", icon: History },
    { to: "/estudiante/calificaciones", label: "Mis Calificaciones", icon: GraduationCap, fase2: true },
  ],
};
const rolLabel: Record<Rol, string> = { ADMIN: "Administrador", PROFESOR: "Profesor", ESTUDIANTE: "Estudiante" };

export function AppShell({ rol, children }: { rol: Rol; children: ReactNode }) {
  const { user, setUser } = useStore();
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [kit, setKit] = useState(false);
  const [heart, setHeart] = useState(false);
  const [mob, setMob] = useState(false);

  useEffect(() => { if (!user || user.rol !== rol) void navigate({ to: "/" }); }, [user, rol, navigate]);
  if (!user || user.rol !== rol) return null;

  const items = menus[rol];
  const active = (to: string) => path === to || (to !== items[0]?.to && path.startsWith(to)) || (to === "/profesor" && path.startsWith("/profesor/asistencia"));

  return (
    <div className="flex min-h-screen w-full">
      <aside className={cn("fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r bg-sidebar text-sidebar-foreground transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0", mob ? "translate-x-0" : "-translate-x-full")}>
        <div className="p-4"><Logo onDark className="h-16 w-full justify-center" /></div>
        <p className="px-5 pb-2 text-xs font-semibold uppercase tracking-widest text-sidebar-foreground/60">{rolLabel[rol]}</p>
        <nav className="flex-1 space-y-1 px-3">
          {items.map((it) => (
            <Link key={it.to} to={it.to} onClick={() => setMob(false)}
              className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors hover:bg-sidebar-accent",
                active(it.to) && "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary")}>
              <it.icon className="h-4 w-4 shrink-0" /><span className="truncate">{it.label}</span>
              {it.fase2 && <span className="ml-auto rounded-full bg-gold px-1.5 text-[10px] font-bold text-gold-foreground">F2</span>}
            </Link>
          ))}
        </nav>
        <div className="border-t border-sidebar-border p-4 text-xs text-sidebar-foreground/70">Año Escolar {2026} · Arequipa</div>
      </aside>
      {mob && <div className="fixed inset-0 z-30 bg-foreground/40 lg:hidden" onClick={() => setMob(false)} />}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-card/90 px-4 backdrop-blur sm:px-6">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMob(!mob)} aria-label="Menú">{mob ? <X /> : <Menu />}</Button>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-sm font-bold">Sistema de Control de Asistencia Escolar</p>
            <p className="truncate text-xs text-muted-foreground">I.E.P. Santa Clara · Arequipa</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setKit(true)}><Palette className="h-4 w-4" /><span className="hidden sm:inline">Kit UI / Guía de Estilos</span></Button>
          <div className="hidden text-right md:block">
            <p className="text-sm font-semibold">{user.nombre}</p>
            <p className="text-xs text-muted-foreground">{rolLabel[rol]}</p>
          </div>
          <Button variant="ghost" size="icon" aria-label="Cerrar sesión" onClick={() => { setUser(null); void navigate({ to: "/" }); }}><LogOut className="h-4 w-4" /></Button>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
        <footer className="flex flex-col items-center justify-between gap-2 border-t bg-card px-6 py-3 text-xs text-muted-foreground sm:flex-row">
          <span>© 2026 I.E.P. Santa Clara — Arequipa, Perú</span>
          <Button size="sm" variant="secondary" onClick={() => setHeart(true)}><HeartPulse className="h-4 w-4" /> Evaluar Usabilidad (Modelo HEART)</Button>
        </footer>
      </div>
      <KitUIModal open={kit} onOpenChange={setKit} />
      <HeartModal open={heart} onOpenChange={setHeart} />
    </div>
  );
}
