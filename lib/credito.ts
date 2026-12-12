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
