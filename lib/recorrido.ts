import { ubicacion, type Propiedad } from "@/lib/propiedades";

/**
 * Ver varias casas en una tarde: el orden que menos maneja y a qué hora se
 * llega a cada una. Las distancias son en línea recta con un margen por las
 * calles; para una tarde en Hermosillo es suficiente.
 */

/** Lo que dura enseñar una casa. */
export const MINUTOS_POR_VISITA = 30;
/** Las calles no van en línea recta. */
const FACTOR_CALLES = 1.35;
/** Velocidad promedio en la ciudad, en km/h. */
const VELOCIDAD = 30;

function kmEntre(a: Propiedad, b: Propiedad): number {
  const p = ubicacion(a);
  const q = ubicacion(b);
  const rad = Math.PI / 180;
  const dLat = (q.lat - p.lat) * rad;
  const dLng = (q.lng - p.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(p.lat * rad) * Math.cos(q.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export type Parada = { p: Propiedad; hora: string; manejo: number };

const aMinutos = (hora: string) => {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
};
const aHora = (min: number) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;

/**
 * Empieza por la primera guardada y sigue siempre a la más cercana. Con tres
 * o cuatro casas eso ya es el mejor orden o casi.
 */
export function planearRecorrido(propiedades: Propiedad[], inicio: string): Parada[] {
  if (!propiedades.length) return [];
  const pendientes = [...propiedades];
  const paradas: Parada[] = [];
  let actual = pendientes.shift()!;
  let reloj = aMinutos(inicio);
  paradas.push({ p: actual, hora: aHora(reloj), manejo: 0 });
  while (pendientes.length) {
    pendientes.sort((a, b) => kmEntre(actual, a) - kmEntre(actual, b));
    const siguiente = pendientes.shift()!;
    // Se redondea a cinco minutos, como se queda de verdad.
    const manejo = Math.max(
      5,
      Math.ceil((((kmEntre(actual, siguiente) * FACTOR_CALLES) / VELOCIDAD) * 60) / 5) * 5,
    );
    reloj += MINUTOS_POR_VISITA + manejo;
    paradas.push({ p: siguiente, hora: aHora(reloj), manejo });
    actual = siguiente;
  }
  return paradas;
}
