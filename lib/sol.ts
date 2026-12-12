import type { Orientacion } from "@/lib/propiedades";

/**
 * Posición del sol en Hermosillo, para el asoleamiento de cada casa.
 *
 * Fórmulas solares de uso común (declinación de Cooper, ecuación del tiempo
 * de Spencer simplificada): de sobra precisas para decir qué fachada recibe
 * sol y a qué hora, que es lo que se le enseña al comprador.
 */

export const HERMOSILLO = { latitud: 29.07, longitud: -110.96, husoHorario: -7 } as const;

export type Epoca = "junio" | "equinoccio" | "diciembre";

/** Un día representativo de cada época, como día del año. */
export const DIA_DE_EPOCA: Record<Epoca, number> = {
  junio: 172, // 21 de junio, el día más largo
  equinoccio: 80, // 21 de marzo; septiembre es casi igual
  diciembre: 355, // 21 de diciembre, el más corto
};

const rad = (g: number) => (g * Math.PI) / 180;
const grad = (r: number) => (r * 180) / Math.PI;
const normal360 = (g: number) => ((g % 360) + 360) % 360;

export type PosicionSol = {
  /** Grados sobre el horizonte; negativo es de noche. */
  altura: number;
  /** Rumbo en grados desde el norte, en el sentido del reloj (90 = oriente). */
  azimut: number;
};

/** Dónde está el sol a una hora de reloj de Hermosillo (minutos desde medianoche). */
export function posicionSol(dia: number, minutos: number, lugar = HERMOSILLO): PosicionSol {
  const declinacion = 23.44 * Math.sin(rad((360 / 365) * (284 + dia)));
  const b = rad((360 / 365) * (dia - 81));
  const ecuacionTiempo = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const meridiano = 15 * lugar.husoHorario;
  const minutosSolares = minutos + 4 * (lugar.longitud - meridiano) + ecuacionTiempo;
  const anguloHorario = rad(15 * (minutosSolares / 60 - 12));

  const lat = rad(lugar.latitud);
  const dec = rad(declinacion);
  const senoAltura =
    Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(anguloHorario);
  const altura = grad(Math.asin(senoAltura));
  const azimut = normal360(
    grad(
      Math.atan2(
        -Math.sin(anguloHorario),
        Math.tan(dec) * Math.cos(lat) - Math.sin(lat) * Math.cos(anguloHorario),
      ),
    ),
  );
  return { altura, azimut };
}

/** Rumbo hacia donde mira cada orientación de fachada. */
export const RUMBO: Record<Orientacion, number> = { norte: 0, oriente: 90, sur: 180, poniente: 270 };

const PUNTO_CARDINAL = ["norte", "noreste", "oriente", "sureste", "sur", "suroeste", "poniente", "noroeste"];

/** 100° → "oriente". */
export function puntoCardinal(rumbo: number): string {
  return PUNTO_CARDINAL[Math.round(normal360(rumbo) / 45) % 8];
}

export type Lado = "frente" | "fondo" | "izquierdo" | "derecho";

/**
 * Hacia dónde mira cada lado de la casa, visto desde la calle: el frente mira
 * a la calle, el fondo al patio, y los lados son los de quien ve la fachada.
 */
export function rumbosDeLados(orientacion: Orientacion): Record<Lado, number> {
  const f = RUMBO[orientacion];
  return {
    frente: f,
    fondo: normal360(f + 180),
    // Izquierda y derecha de quien ve la fachada desde la calle: con la
    // fachada al sur, quien mira ve hacia el norte y su izquierda es el poniente.
    izquierdo: normal360(f + 90),
    derecho: normal360(f + 270),
  };
}

/** Si el sol le pega directo a una pared que mira hacia `rumbo`. */
export function leDaElSol(sol: PosicionSol, rumbo: number): boolean {
  if (sol.altura <= 0) return false;
  return Math.cos(rad(sol.azimut - rumbo)) > 0.02;
}

export type Tramo = { desde: number; hasta: number };

/** Los tramos del día en que el sol le pega a una pared, en minutos de reloj. */
export function tramosDeSol(dia: number, rumbo: number, paso = 5): Tramo[] {
  const tramos: Tramo[] = [];
  let inicio: number | null = null;
  for (let m = 0; m <= 24 * 60; m += paso) {
    const pega = leDaElSol(posicionSol(dia, m), rumbo);
    if (pega && inicio === null) inicio = m;
    if (!pega && inicio !== null) {
      tramos.push({ desde: inicio, hasta: m - paso });
      inicio = null;
    }
  }
  if (inicio !== null) tramos.push({ desde: inicio, hasta: 24 * 60 });
  return tramos;
}

/**
 * Salida y puesta del sol, en minutos de reloj. Como en los calendarios, se
 * cuenta desde que asoma el borde del disco (-0.833°, por la refracción).
 */
export function luzDelDia(dia: number, paso = 2): Tramo {
  let desde = 0;
  let hasta = 0;
  for (let m = 0; m <= 24 * 60; m += paso) {
    if (posicionSol(dia, m).altura > -0.833) {
      if (!desde) desde = m;
      hasta = m;
    }
  }
  return { desde, hasta };
}

/** 970 → "4:10 p. m."; se redondea a 5 minutos. */
export function hora(minutos: number): string {
  const m = Math.round(minutos / 5) * 5;
  const h24 = Math.floor(m / 60) % 24;
  const min = m % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(min).padStart(2, "0")} ${h24 < 12 ? "a. m." : "p. m."}`;
}
