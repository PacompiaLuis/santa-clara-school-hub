import { createContext, useContext, useState, type ReactNode } from "react";

export type Rol = "ADMIN" | "PROFESOR" | "ESTUDIANTE";
export type Usuario = { id: string; dni: string; usuario: string; nombre: string; rol: Rol; activo: boolean; password: string };
export type Grado = { id: string; nombre: string; anio: number };
export type CursoSeccion = { id: string; curso: string; gradoId: string; seccion: string; profesorId: string };
export type Matricula = { id: string; estudianteId: string; cursoSeccionId: string };
export type Sesion = { id: string; cursoSeccionId: string; fecha: string; bloque: string };
export type Estado = "PRESENTE" | "AUSENTE" | "JUSTIFICADO";
export type Asistencia = { sesionId: string; estudianteId: string; estado: Estado; obs: string };
export type DiaCal = { tipo: "LECTIVO" | "NO_LECTIVO"; motivo: string };
export type Auditoria = { id: string; fecha: string; usuario: string; accion: string; tabla: string; anterior: string; nuevo: string };
export type Nota = { estudianteId: string; cursoSeccionId: string; periodo: string; tipo: string; valor: number | null };

export const ANIO = 2026;
export const HOY = "2026-11-26";
export const BLOQUES = ["07:45 - 09:15", "09:15 - 10:45", "11:00 - 12:30", "12:30 - 14:00"];
export const PERIODOS = ["I Bimestre", "II Bimestre", "III Bimestre", "IV Bimestre"];
export const TIPOS_EVAL = ["Práctica", "Examen", "Participación"];

export const FERIADOS: Record<string, string> = {
  "2026-01-01": "Año Nuevo", "2026-04-02": "Jueves Santo", "2026-04-03": "Viernes Santo",
  "2026-05-01": "Día del Trabajo", "2026-06-29": "San Pedro y San Pablo", "2026-07-28": "Fiestas Patrias",
  "2026-07-29": "Fiestas Patrias", "2026-08-06": "Batalla de Junín", "2026-08-15": "Aniversario de Arequipa",
  "2026-08-30": "Santa Rosa de Lima", "2026-10-08": "Combate de Angamos", "2026-11-01": "Todos los Santos",
  "2026-12-08": "Inmaculada Concepción", "2026-12-25": "Navidad",
};

export function fmt(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function parse(s: string) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y ?? ANIO, (m ?? 1) - 1, d ?? 1);
}
function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

const grados: Grado[] = [
  { id: "g3", nombre: "3° Secundaria", anio: ANIO },
  { id: "g4", nombre: "4° Secundaria", anio: ANIO },
  { id: "g5", nombre: "5° Secundaria", anio: ANIO },
];

const nombres = [
  "Ana Lucía Quispe Mamani", "Bruno Huamán Ccori", "Camila Flores Apaza", "Diego Condori Turpo",
  "Elena Vargas Choque", "Fabián Torres Puma", "Gabriela Medina Soto", "Hugo Zegarra Linares",
  "Isabel Paredes Núñez", "Joaquín Delgado Ramos", "Karla Salas Benavente", "Luis Cárdenas Llerena",
  "María José Rivera Pinto", "Nicolás Bustamante Rey", "Olivia Chávez Arce", "Pablo Mendoza Ticona",
];

function seed() {
  const usuarios: Usuario[] = [
    { id: "u-admin", dni: "29123456", usuario: "admin", nombre: "Rosa Herrera Valdivia", rol: "ADMIN", activo: true, password: "admin123" },
    { id: "p1", dni: "40123456", usuario: "jperez", nombre: "Jorge Pérez Calderón", rol: "PROFESOR", activo: true, password: "prof123" },
    { id: "p2", dni: "41234567", usuario: "mlopez", nombre: "Marta López Gamarra", rol: "PROFESOR", activo: true, password: "prof123" },
    ...nombres.map((n, i) => ({
      id: `e${i + 1}`, dni: String(70111222 + i * 1013), usuario: `est${i + 1}`, nombre: n,
      rol: "ESTUDIANTE" as Rol, activo: i !== 15, password: "est123",
    })),
  ];
  const cursoSecciones: CursoSeccion[] = [
    { id: "cs1", curso: "Matemática", gradoId: "g3", seccion: "A", profesorId: "p1" },
    { id: "cs2", curso: "Física", gradoId: "g4", seccion: "B", profesorId: "p1" },
    { id: "cs3", curso: "Álgebra", gradoId: "g3", seccion: "B", profesorId: "p1" },
    { id: "cs4", curso: "Comunicación", gradoId: "g3", seccion: "A", profesorId: "p2" },
    { id: "cs5", curso: "Historia del Perú", gradoId: "g5", seccion: "A", profesorId: "p2" },
  ];
  const matriculas: Matricula[] = [];
  const add = (e: number, cs: string) => matriculas.push({ id: `m-${cs}-e${e}`, estudianteId: `e${e}`, cursoSeccionId: cs });
  for (let e = 1; e <= 8; e++) { add(e, "cs1"); add(e, "cs4"); }
  for (let e = 9; e <= 13; e++) add(e, "cs2");
  for (let e = 1; e <= 4; e++) add(e, "cs2");
  for (let e = 9; e <= 15; e++) add(e, "cs3");
  for (let e = 10; e <= 15; e++) add(e, "cs5");

  const calendario: Record<string, DiaCal> = {};
  const d = new Date(ANIO, 2, 9);
  while (d.getFullYear() === ANIO && !(d.getMonth() === 11 && d.getDate() > 18)) {
    const k = fmt(d);
    const dow = d.getDay();
    if (FERIADOS[k]) calendario[k] = { tipo: "NO_LECTIVO", motivo: FERIADOS[k] ?? "" };
    else if (dow === 0 || dow === 6) calendario[k] = { tipo: "NO_LECTIVO", motivo: "Fin de semana" };
    else calendario[k] = { tipo: "LECTIVO", motivo: "" };
    d.setDate(d.getDate() + 1);
  }

  const sesiones: Sesion[] = [];
  const asistencias: Asistencia[] = [];
  const dias: Record<string, number[]> = { cs1: [1, 3, 4], cs2: [2, 4], cs3: [1, 5], cs4: [2, 3, 5], cs5: [1, 4] };
  const start = new Date(2026, 9, 26);
  const end = parse(HOY);
  for (const cs of cursoSecciones) {
    let b = 0;
    for (const x = new Date(start); x <= end; x.setDate(x.getDate() + 1)) {
      const k = fmt(x);
      if (calendario[k]?.tipo !== "LECTIVO" || !(dias[cs.id] ?? []).includes(x.getDay())) continue;
      const id = `s-${cs.id}-${k}`;
      sesiones.push({ id, cursoSeccionId: cs.id, fecha: k, bloque: BLOQUES[(hash(cs.id) + b++) % 2] ?? BLOQUES[0]! });
      if (k === HOY) continue;
      for (const m of matriculas.filter((m) => m.cursoSeccionId === cs.id)) {
        const h = hash(id + m.estudianteId) % 100;
        const estado: Estado = h < 84 ? "PRESENTE" : h < 95 ? "AUSENTE" : "JUSTIFICADO";
        asistencias.push({ sesionId: id, estudianteId: m.estudianteId, estado, obs: estado === "JUSTIFICADO" ? "Certificado médico" : estado === "AUSENTE" && h % 2 ? "Sin comunicación de apoderado" : "" });
      }
    }
  }

  const notas: Nota[] = [];
  for (const m of matriculas) for (const p of PERIODOS.slice(0, 3)) for (const t of TIPOS_EVAL) {
    const v = 10 + (hash(m.id + p + t) % 100) / 10;
    notas.push({ estudianteId: m.estudianteId, cursoSeccionId: m.cursoSeccionId, periodo: p, tipo: t, valor: Math.round(v * 10) / 10 });
  }

  const auditoria: Auditoria[] = [
    { id: "a1", fecha: "2026-11-24 10:12:05", usuario: "admin", accion: "UPDATE", tabla: "Calendario", anterior: "2026-12-08: LECTIVO", nuevo: "2026-12-08: NO_LECTIVO (Inmaculada Concepción)" },
    { id: "a2", fecha: "2026-11-25 08:03:41", usuario: "admin", accion: "INSERT", tabla: "Matricula", anterior: "—", nuevo: "Pablo Mendoza Ticona → Historia del Perú - 5° Sec. A" },
  ];
  return { usuarios, grados, cursoSecciones, matriculas, calendario, sesiones, asistencias, notas, auditoria };
}

type Data = ReturnType<typeof seed>;
type Store = Data & {
  user: Usuario | null;
  setUser: (u: Usuario | null) => void;
  update: (fn: (d: Data) => Partial<Data>) => void;
  log: (e: Omit<Auditoria, "id" | "fecha">) => void;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data>(seed);
  const [user, setUser] = useState<Usuario | null>(null);
  const update = (fn: (d: Data) => Partial<Data>) => setData((d) => ({ ...d, ...fn(d) }));
  const log = (e: Omit<Auditoria, "id" | "fecha">) => {
    const now = new Date();
    const fecha = `${HOY} ${now.toTimeString().slice(0, 8)}`;
    setData((d) => ({ ...d, auditoria: [{ ...e, id: `a${d.auditoria.length + 1}-${now.getTime()}`, fecha }, ...d.auditoria] }));
  };
  return <Ctx.Provider value={{ ...data, user, setUser, update, log }}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("StoreProvider missing");
  return s;
}

export function csLabel(s: Pick<Data, "grados">, cs: CursoSeccion, corto = false) {
  const g = s.grados.find((g) => g.id === cs.gradoId)?.nombre ?? "";
  return `${cs.curso} - ${corto ? g.replace("Secundaria", "Sec.") : g} ${cs.seccion}`;
}

export function pct(a: Asistencia[]) {
  if (!a.length) return 0;
  return Math.round((a.filter((x) => x.estado !== "AUSENTE").length / a.length) * 100);
}
