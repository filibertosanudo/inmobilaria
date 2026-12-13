"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { hoyEnHermosillo } from "@/lib/fechas";
import { nombreEtapa, type Etapa, type EstadoVisita, type Prospecto } from "@/lib/panel/datos";
import { propiedadPorSlug } from "@/lib/propiedades";
import { titulo } from "@/lib/formato";

const sinSuscripcion = () => () => {};
/** Hoy en Hermosillo, o null en el servidor. */
export function useHoy(): string | null {
  return useSyncExternalStore(sinSuscripcion, hoyEnHermosillo, () => null);
}

/** Lo que se ve mientras el navegador lee los datos. */
export function Cargando({ filas = 3 }: { filas?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Cargando">
      {Array.from({ length: filas }, (_, i) => (
        <div key={i} className="h-16 animate-pulse rounded-xl bg-cal-oscura motion-reduce:animate-none" />
      ))}
    </div>
  );
}

export function Titulo({ children, accion }: { children: ReactNode; accion?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <h1 className="semiancho text-3xl font-semibold sm:text-4xl">{children}</h1>
      {accion}
    </div>
  );
}

// Las etapas se distinguen por su nombre escrito; el color solo acompaña.
const COLOR_ETAPA: Record<Etapa, string> = {
  nuevo: "bg-bugambilia text-white",
  contactado: "bg-cal-oscura text-tinta",
  visita: "bg-palo-oscuro text-white",
  oferta: "bg-tinta text-cal",
  cerrado: "border border-palo-oscuro text-palo-oscuro",
  perdido: "border border-cantera text-tinta-suave",
};

export function EtiquetaEtapa({ etapa }: { etapa: Etapa }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-[12px] font-medium ${COLOR_ETAPA[etapa]}`}>
      {nombreEtapa(etapa)}
    </span>
  );
}

const COLOR_VISITA: Record<EstadoVisita, string> = {
  pendiente: "border border-bugambilia text-bugambilia-oscura",
  confirmada: "bg-palo-oscuro text-white",
  realizada: "bg-cal-oscura text-tinta",
  cancelada: "border border-cantera text-tinta-suave line-through",
};
const NOMBRE_VISITA: Record<EstadoVisita, string> = {
  pendiente: "Por confirmar",
  confirmada: "Confirmada",
  realizada: "Realizada",
  cancelada: "Cancelada",
};

export function EtiquetaVisita({ estado }: { estado: EstadoVisita }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-[12px] font-medium ${COLOR_VISITA[estado]}`}
    >
      {NOMBRE_VISITA[estado]}
    </span>
  );
}

export function Iniciales({ texto, chico = false }: { texto: string; chico?: boolean }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full bg-cantera font-semibold text-tinta ${
        chico ? "size-6 text-[10px]" : "size-9 text-[13px]"
      }`}
      aria-hidden="true"
    >
      {texto}
    </span>
  );
}

/** "Ana" de "Ana Lucía Robles"; "Jorge" de "Jorge Valenzuela". */
export function primerNombre(nombre: string): string {
  return nombre.split(" ")[0];
}

export function iniciales(nombre: string): string {
  const partes = nombre.split(" ").filter(Boolean);
  return ((partes[0]?.[0] ?? "") + (partes.length > 1 ? partes[partes.length - 1][0] : "")).toUpperCase();
}

const millones = (n: number) => `$${(n / 1_000_000).toLocaleString("es-MX", { maximumFractionDigits: 2 })} M`;
const miles = (n: number) => `$${Math.round(n / 1000).toLocaleString("es-MX")} mil`;
/** $5.98 M, $32 mil */
export function dineroCorto(n: number): string {
  return n >= 1_000_000 ? millones(n) : miles(n);
}

/** "Casa en Pitic · LIN-0142" o, para quien vende, "Vende su casa". */
export function queBusca(p: Prospecto): string {
  const prop = p.propiedad ? propiedadPorSlug(p.propiedad) : null;
  // El guion del folio no se parte: el folio va siempre junto.
  if (prop) return `${titulo(prop)} · ${prop.folio.replace("-", "\u2060-\u2060")}`;
  if (p.interes === "vender") return "Quiere vender su casa";
  return p.interes === "rentar" ? "Busca rentar" : "Busca comprar";
}

/** WhatsApp del prospecto con un saludo ya escrito. */
export function whatsappDe(p: Pick<Prospecto, "telefono" | "nombre">, mensaje?: string): string {
  const numero = `52${p.telefono.replace(/\D/g, "")}`;
  const texto = mensaje ?? `Hola ${primerNombre(p.nombre)}, te escribe Mariana de Lindero.`;
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}

export function telefonoDe(p: Pick<Prospecto, "telefono">): string {
  return `tel:+52${p.telefono.replace(/\D/g, "")}`;
}
