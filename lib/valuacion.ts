import { coloniaPorSlug } from "@/lib/propiedades";

/**
 * Estimación rápida del precio de venta de una casa. No es un avalúo: parte del
 * precio de referencia por m² construido de la colonia y lo ajusta por tamaño,
 * antigüedad, estado y extras. Sirve para dar una idea y abrir la conversación.
 */

export type Antiguedad = "nueva" | "5-15" | "15-30" | "30+";
export type Estado = "remodelada" | "buena" | "arreglar";

export const ANTIGUEDADES: { valor: Antiguedad; texto: string; factor: number }[] = [
  { valor: "nueva", texto: "con menos de 5 años", factor: 1.04 },
  { valor: "5-15", texto: "de 5 a 15 años", factor: 1 },
  { valor: "15-30", texto: "de 15 a 30 años", factor: 0.9 },
  { valor: "30+", texto: "con más de 30 años", factor: 0.82 },
];

export const ESTADOS: { valor: Estado; texto: string; factor: number }[] = [
  { valor: "remodelada", texto: "recién remodelada", factor: 1.06 },
  { valor: "buena", texto: "en buen estado", factor: 1 },
  { valor: "arreglar", texto: "para arreglar", factor: 0.85 },
];

export const METROS = [80, 100, 120, 140, 160, 180, 200, 250, 300, 350, 400, 500, 600];

export type DatosCasa = {
  colonia: string;
  metros: number;
  antiguedad: Antiguedad;
  estado: Estado;
  alberca: boolean;
  paneles: boolean;
};

export const DATOS_INICIALES: DatosCasa = {
  colonia: "pitic",
  metros: 200,
  antiguedad: "5-15",
  estado: "buena",
  alberca: false,
  paneles: false,
};

/** Qué tanto se aleja el precio real de la estimación, hacia arriba y hacia abajo. */
export const MARGEN = 0.07;

export function estimar(d: DatosCasa): { bajo: number; medio: number; alto: number; porM2: number } {
  const colonia = coloniaPorSlug(d.colonia);
  if (!colonia) throw new Error(`Colonia desconocida: ${d.colonia}`);
  // Las casas chicas se venden un poco más caras por m², las grandes un poco más baratas.
  const tamano = Math.min(1.1, Math.max(0.9, (200 / d.metros) ** 0.1));
  const antiguedad = ANTIGUEDADES.find((a) => a.valor === d.antiguedad)!.factor;
  const estado = ESTADOS.find((e) => e.valor === d.estado)!.factor;
  const extras = 1 + (d.alberca ? 0.04 : 0) + (d.paneles ? 0.02 : 0);
  const medio = d.metros * colonia.m2Referencia * tamano * antiguedad * estado * extras;
  const redondear = (n: number) => Math.round(n / 50_000) * 50_000;
  return {
    bajo: redondear(medio * (1 - MARGEN)),
    medio: redondear(medio),
    alto: redondear(medio * (1 + MARGEN)),
    porM2: Math.round(medio / d.metros / 100) * 100,
  };
}
