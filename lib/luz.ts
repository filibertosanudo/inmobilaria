import type { Extra, Orientacion } from "@/lib/propiedades";
import { posicionSol, rumbosDeLados } from "@/lib/sol";

/**
 * Cuánto pagarías de luz en verano: una estimación del recibo de julio en
 * Hermosillo, que es lo segundo que pregunta quien compra después del sol.
 *
 * No es un cálculo de ingeniería. Parte de consumos típicos de casas con
 * minisplits inverter en la ciudad y los ajusta por tamaño, por cuánto sol
 * directo reciben el frente y el fondo en julio, por el termostato, por la
 * alberca y por los paneles solares. Lo que da es un orden de magnitud
 * honesto para comparar casas entre sí.
 */

/** 15 de julio, a media temporada de calor. */
const DIA_DE_JULIO = 196;

/** Luz, refrigerador, lavadora y demás: lo que se gasta sin contar el clima. */
const BASE_FIJA = 120;
const BASE_POR_PERSONA = 45;
const BASE_POR_M2 = 0.25;

/** kWh al mes por m² construido para tener la casa a 24 °C en julio, con la fachada al norte o al sur. */
const CLIMA_POR_M2 = 6;
/** Sin minisplits se cuenta como equipos de ventana o centrales viejos. */
const SIN_MINISPLITS = 1.25;
/** Bomba de 1 hp, ocho horas diarias. */
const BOMBA_ALBERCA = 180;
/** Diez paneles, unos 4 kWp, en julio. */
const GENERAN_PANELES = 650;

export const TERMOSTATOS = [22, 24, 26] as const;
export type Termostato = (typeof TERMOSTATOS)[number];
const FACTOR_TERMOSTATO: Record<Termostato, number> = { 22: 1.16, 24: 1, 26: 0.86 };

export const PERSONAS = [2, 4, 6] as const;
export type Personas = (typeof PERSONAS)[number];

/**
 * Tarifa 1F de CFE (Hermosillo), escalones de verano por mes, en pesos por
 * kWh antes de IVA. Aproximados; CFE los ajusta cada mes.
 */
export const ESCALONES: { hasta: number; precio: number; nombre: string }[] = [
  { hasta: 300, precio: 0.75, nombre: "Básico" },
  { hasta: 1200, precio: 0.92, nombre: "Intermedio bajo" },
  { hasta: 2500, precio: 2.95, nombre: "Intermedio alto" },
  { hasta: Infinity, precio: 3.45, nombre: "Excedente" },
];
export const IVA = 0.16;
/** Si el promedio del año pasa de esto, CFE cambia la casa a tarifa DAC. */
export const LIMITE_DAC = 2500;

/**
 * Cuánto sol directo reciben al día el frente y el fondo en julio. Los lados
 * casi siempre dan a la casa vecina, así que no se cuentan. Es la suma de la
 * radiación sobre cada pared, en unidades arbitrarias.
 */
function solEnFachadas(orientacion: Orientacion): number {
  const lados = rumbosDeLados(orientacion);
  let total = 0;
  for (let m = 0; m < 24 * 60; m += 10) {
    const sol = posicionSol(DIA_DE_JULIO, m);
    if (sol.altura <= 0) continue;
    // Con el sol bajo, el aire se come buena parte de la radiación.
    const fuerza = 1 - Math.exp(-sol.altura / 8);
    for (const rumbo of [lados.frente, lados.fondo]) {
      const incidencia = Math.cos(((sol.azimut - rumbo) * Math.PI) / 180);
      if (incidencia > 0) total += fuerza * Math.cos((sol.altura * Math.PI) / 180) * incidencia;
    }
  }
  return total;
}

const SOL_NORTE = solEnFachadas("norte");
const SOL_PONIENTE = solEnFachadas("poniente");
/** Cuánto más clima pide la casa con más sol en las fachadas, en el peor caso. */
const EXTRA_PEOR_ORIENTACION = 0.22;

/**
 * Cuánto más clima necesita la casa por cómo le pega el sol. Con el frente
 * al norte o al sur vale 1: el sol de julio va casi por encima y apenas toca
 * esas paredes. Al oriente o al poniente, el sol de mañana y el de tarde
 * entran de lleno por una fachada o la otra, y vale 1.22. Solo una parte del
 * clima depende de las fachadas; el resto es el techo, el aire y la gente.
 */
export function factorOrientacion(orientacion: Orientacion): number {
  const t = (solEnFachadas(orientacion) - SOL_NORTE) / (SOL_PONIENTE - SOL_NORTE);
  return 1 + EXTRA_PEOR_ORIENTACION * t;
}

/** Con qué orientación comparar: la contraria en asoleamiento. */
export function orientacionContraria(o: Orientacion): Orientacion {
  return o === "norte" || o === "sur" ? "poniente" : "norte";
}

export type Recibo = {
  kwh: { casa: number; clima: number; alberca: number; paneles: number; total: number };
  /** Pesos al mes, con IVA. */
  mensual: number;
  /** El total de kWh repartido en los escalones de la tarifa. */
  porEscalon: { nombre: string; kwh: number; precio: number }[];
};

export type Entrada = {
  construccion: number;
  orientacion: Orientacion;
  extras: Extra[];
  termostato: Termostato;
  personas: Personas;
  /** Para comparar: la misma casa sin contar los paneles. */
  sinPaneles?: boolean;
};

export function costoDeKwh(kwh: number): { mensual: number; porEscalon: Recibo["porEscalon"] } {
  let resto = Math.max(0, kwh);
  let desde = 0;
  let subtotal = 0;
  const porEscalon: Recibo["porEscalon"] = [];
  for (const e of ESCALONES) {
    const aqui = Math.min(resto, e.hasta - desde);
    if (aqui > 0) {
      porEscalon.push({ nombre: e.nombre, kwh: aqui, precio: e.precio });
      subtotal += aqui * e.precio;
    }
    resto -= aqui;
    desde = e.hasta;
    if (resto <= 0) break;
  }
  return { mensual: subtotal * (1 + IVA), porEscalon };
}

export function reciboDeJulio(e: Entrada): Recibo {
  const casa = BASE_FIJA + BASE_POR_PERSONA * e.personas + BASE_POR_M2 * e.construccion;
  const clima =
    CLIMA_POR_M2 *
    e.construccion *
    factorOrientacion(e.orientacion) *
    FACTOR_TERMOSTATO[e.termostato] *
    (e.extras.includes("minisplits") ? 1 : SIN_MINISPLITS);
  const alberca = e.extras.includes("alberca") ? BOMBA_ALBERCA : 0;
  const consumo = casa + clima + alberca;
  // Lo que generan los paneles de más no se paga ni se cobra: CFE lo guarda
  // como saldo, que aquí no se cuenta.
  const paneles =
    e.extras.includes("paneles-solares") && !e.sinPaneles ? Math.min(GENERAN_PANELES, consumo) : 0;
  const total = consumo - paneles;
  const r = (n: number) => Math.round(n / 10) * 10;
  return {
    kwh: { casa: r(casa), clima: r(clima), alberca, paneles: r(paneles), total: r(total) },
    ...costoDeKwh(r(total)),
  };
}
