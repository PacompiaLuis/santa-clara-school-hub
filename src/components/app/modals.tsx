import { useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EstadoBadge, Fase2Badge } from "./common";
import { cn } from "@/lib/utils";

const colores = [
  ["Índigo Profundo", "Primario profundo", "bg-primary-deep"], ["Índigo Suave", "Primario", "bg-primary"],
  ["Ámbar Suave", "Acento", "bg-gold"], ["Gris Perla", "Fondo", "bg-background border"],
  ["Blanco", "Superficie", "bg-card border"], ["Gris Claro", "Borde", "bg-border"],
  ["Verde Sereno", "Presente", "bg-success"], ["Rojo Atenuado", "Ausente", "bg-destructive"], ["Azul Sereno", "Información", "bg-info"],
];

export function KitUIModal({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Kit UI / Guía de Estilos</DialogTitle>
          <DialogDescription>Sistema visual único para todas las vistas del sistema.</DialogDescription>
        </DialogHeader>
        <section className="space-y-6">
          <div>
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-muted-foreground">Paleta</h3>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
              {colores.map(([n, h, c]) => (
                <div key={n}><div className={cn("h-14 rounded-xl", c)} /><p className="mt-1 text-xs font-semibold">{n}</p><p className="text-xs text-muted-foreground">{h}</p></div>
              ))}
            </div>
          </div>
          <div>
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-muted-foreground">Tipografía</h3>
            <p className="font-display text-3xl font-extrabold">Plus Jakarta Sans · 94%</p>
            <p className="text-sm">Inter — tablas, formularios y textos de apoyo. 0123456789</p>
          </div>
          <div>
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-muted-foreground">Botones</h3>
            <div className="flex flex-wrap gap-2">
              <Button>Primario</Button><Button variant="secondary">Secundario</Button><Button variant="outline">Contorno</Button>
              <Button variant="destructive">Peligro</Button><Button variant="ghost">Fantasma</Button><Button disabled>Deshabilitado</Button>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1"><Label>Input normal</Label><Input placeholder="DNI de 8 dígitos" /></div>
            <div className="space-y-1"><Label>Input con error</Label><Input aria-invalid className="border-destructive" defaultValue="1234" /><p className="text-xs text-destructive">El DNI debe tener 8 dígitos</p></div>
          </div>
          <div>
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-muted-foreground">Badges</h3>
            <div className="flex flex-wrap gap-2">
              <EstadoBadge estado="PRESENTE" /><EstadoBadge estado="AUSENTE" /><EstadoBadge estado="JUSTIFICADO" /><Fase2Badge />
            </div>
          </div>
        </section>
      </DialogContent>
    </Dialog>
  );
}

const dims = [
  ["felicidad", "Felicidad", "¿Qué tan satisfecho(a) te sientes usando el sistema?"],
  ["facilidad", "Facilidad de uso", "¿Qué tan fácil fue encontrar y usar las funciones?"],
  ["exito", "Éxito en la tarea", "¿Lograste completar lo que querías hacer?"],
] as const;

export function HeartModal({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const [r, setR] = useState<Record<string, number>>({});
  const listo = dims.every(([k]) => r[k]);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Evaluar Usabilidad (Modelo HEART)</DialogTitle>
          <DialogDescription>Escala Likert: 1 = Muy en desacuerdo · 5 = Muy de acuerdo</DialogDescription>
        </DialogHeader>
        <div className="space-y-5">
          {dims.map(([k, t, q]) => (
            <div key={k}>
              <p className="font-display font-bold">{t}</p>
              <p className="mb-2 text-sm text-muted-foreground">{q}</p>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" aria-label={`${t} ${n}`} onClick={() => setR({ ...r, [k]: n })}
                    className={cn("rounded-lg border py-2 font-display font-bold transition-all hover:border-primary hover:bg-primary/5 focus-visible:ring-3 focus-visible:ring-ring/40 outline-hidden",
                      r[k] === n && "border-primary bg-primary text-primary-foreground hover:bg-primary")}>{n}</button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button disabled={!listo} onClick={() => {
            const prom = (dims.reduce((a, [k]) => a + (r[k] ?? 0), 0) / 3).toFixed(1);
            toast.success("¡Gracias por tu evaluación!", { description: `Puntaje HEART promedio: ${prom} / 5` });
            setR({}); onOpenChange(false);
          }}>Enviar evaluación</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
