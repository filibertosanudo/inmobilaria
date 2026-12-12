import { nombreColonia, type Operacion, type Propiedad } from "@/lib/propiedades";

const pesos = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  maximumFractionDigits: 0,
});

/** "$7,450,000" o "$32,000 al mes". */
export function precio(monto: number, operacion: Operacion): string {
  const texto = pesos.format(monto);
  return operacion === "renta" ? `${texto} al mes` : texto;
}

/** Para los topes del buscador: "$2.5 millones", "$25,000 al mes". */
export function tope(monto: number, operacion: Operacion): string {
  if (operacion === "renta") return `${pesos.format(monto)} al mes`;
  const millones = monto / 1_000_000;
  return `$${millones.toLocaleString("es-MX", { maximumFractionDigits: 1 })} millones`;
}

/** 2.5 → "2½". */
export function banos(n: number): string {
  return Number.isInteger(n) ? String(n) : `${Math.floor(n)}½`;
}

/** "Casa en Pitic". */
export function titulo(p: Propiedad): string {
  const tipo = p.tipo.charAt(0).toUpperCase() + p.tipo.slice(1);
  return `${tipo} en ${nombreColonia(p.colonia)}`;
}

/** Medida del lote: "15 × 30 m". */
export function medidas(p: Propiedad): string | null {
  if (!p.frente || !p.fondo) return null;
  const n = (x: number) => x.toLocaleString("es-MX", { maximumFractionDigits: 1 });
  return `${n(p.frente)} × ${n(p.fondo)} m`;
}

/** Para los marcadores del mapa: "$7.5 M", "$32 mil". */
export function precioCorto(monto: number, operacion: Operacion): string {
  if (operacion === "renta" || monto < 1_000_000) {
    return `$${Math.round(monto / 1000).toLocaleString("es-MX")} mil`;
  }
  return `$${(monto / 1_000_000).toLocaleString("es-MX", { maximumFractionDigits: 1 })} M`;
}
