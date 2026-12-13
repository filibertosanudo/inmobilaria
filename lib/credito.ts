/**
 * Números de una compra con crédito bancario. Son estimaciones para orientar
 * al comprador; la tasa real la da cada banco según su perfil.
 */

/** Pago mensual fijo de un crédito: monto, tasa anual en % y plazo en años. */
export function pagoMensual(monto: number, tasaAnual: number, anios: number): number {
  const n = anios * 12;
  const i = tasaAnual / 100 / 12;
  if (monto <= 0) return 0;
  if (i === 0) return monto / n;
  return (monto * i) / (1 - Math.pow(1 + i, -n));
}

/** Gastos de escrituración en Sonora: impuestos, notario y avalúo, alrededor del 6 %. */
export const GASTOS_ESCRITURACION = 0.06;

/** Los bancos suelen pedir que el pago no pase de un tercio del ingreso. */
export const PARTE_DEL_INGRESO = 1 / 3;

/** Tasa de referencia de un crédito hipotecario bancario a tasa fija. */
export const TASA_REFERENCIA = 11.5;

/** El enganche mínimo que piden los bancos. */
export const ENGANCHE_MINIMO = 0.1;

/** Cuánto presta el banco para un pago mensual dado: el valor presente del crédito. */
export function montoParaPago(pago: number, tasaAnual: number, anios: number): number {
  const n = anios * 12;
  const i = tasaAnual / 100 / 12;
  if (pago <= 0) return 0;
  if (i === 0) return pago * n;
  return (pago * (1 - Math.pow(1 + i, -n))) / i;
}

export type Alcance = {
  /** Precio máximo de la casa. */
  precio: number;
  credito: number;
  pago: number;
  enganche: number;
  gastos: number;
  /** Qué pone el tope: lo que se gana (el banco no presta más) o lo ahorrado (no alcanza el enganche). */
  limita: "ingreso" | "ahorro";
};

/**
 * Hasta qué precio de casa alcanza: el banco presta lo que se paga con un
 * tercio del ingreso, y lo ahorrado (más el saldo de la subcuenta de vivienda
 * del Infonavit, que se puede usar con Cofinavit) tiene que cubrir el
 * enganche y los gastos de escrituración.
 */
export function alcance(ingreso: number, ahorro: number, anios: number, tasa = TASA_REFERENCIA): Alcance {
  const g = GASTOS_ESCRITURACION;
  const creditoMax = montoParaPago(ingreso * PARTE_DEL_INGRESO, tasa, anios);
  // Con el crédito al máximo, lo ahorrado paga el resto y los gastos.
  const porIngreso = (ahorro + creditoMax) / (1 + g);
  // Con el enganche al mínimo, lo ahorrado apenas cubre enganche y gastos.
  const porAhorro = ahorro / (ENGANCHE_MINIMO + g);
  const limita = porIngreso <= porAhorro ? "ingreso" : "ahorro";
  // Se redondea hacia abajo a miles: es un tope.
  const precio = Math.floor(Math.min(porIngreso, porAhorro) / 1000) * 1000;
  const gastos = precio * g;
  const credito = Math.min(creditoMax, Math.max(0, precio + gastos - ahorro));
  return {
    precio,
    credito,
    pago: pagoMensual(credito, tasa, anios),
    enganche: precio - credito,
    gastos,
    limita,
  };
}
