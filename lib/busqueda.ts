import {
  COLONIAS,
  EXTRAS,
  PROPIEDADES,
  type Extra,
  type Operacion,
  type Propiedad,
  type Tipo,
} from "@/lib/propiedades";

/**
 * Los filtros viven en la URL (?tipo=casa&op=venta&colonia=pitic&max=5000000)
 * para que una búsqueda se pueda mandar por WhatsApp tal cual.
 */
export type Orden = "recientes" | "precio-asc" | "precio-desc" | "terreno";
export type Vista = "lista" | "mapa";

export type Filtros = {
  tipo: Tipo;
  operacion: Operacion;
  /** Slug de la colonia, o null para cualquiera. */
  colonia: string | null;
  /** Precio máximo en pesos, o null sin límite. */
  max: number | null;
  recamaras: number;
  banos: number;
  extras: Extra[];
  orden: Orden;
  vista: Vista;
};

export const FILTROS_INICIALES: Filtros = {
  tipo: "casa",
  operacion: "venta",
  colonia: null,
  max: null,
  recamaras: 0,
  banos: 0,
  extras: [],
  orden: "recientes",
  vista: "lista",
};

export const TIPOS: { valor: Tipo; conArticulo: string; singular: string; plural: string }[] = [
  { valor: "casa", conArticulo: "una casa", singular: "casa", plural: "casas" },
  {
    valor: "departamento",
    conArticulo: "un departamento",
    singular: "departamento",
    plural: "departamentos",
  },
  { valor: "terreno", conArticulo: "un terreno", singular: "terreno", plural: "terrenos" },
];

export const TOPES: Record<Operacion, number[]> = {
  venta: [2_500_000, 3_500_000, 5_000_000, 7_500_000, 10_000_000],
  renta: [15_000, 25_000, 35_000, 50_000],
};

export const ORDENES: { valor: Orden; etiqueta: string }[] = [
  { valor: "recientes", etiqueta: "Más recientes" },
  { valor: "precio-asc", etiqueta: "Menor precio" },
  { valor: "precio-desc", etiqueta: "Mayor precio" },
  { valor: "terreno", etiqueta: "Más terreno" },
];

const esTipo = (v: string | null): v is Tipo => TIPOS.some((t) => t.valor === v);
const esExtra = (v: string): v is Extra => v in EXTRAS;
const esOrden = (v: string | null): v is Orden => ORDENES.some((o) => o.valor === v);

function entero(v: string | null, min: number, max: number): number {
  const n = Number(v);
  return Number.isInteger(n) && n >= min && n <= max ? n : 0;
}

/** Lee los filtros de la URL; lo que no se entiende se ignora. */
export function leerFiltros(params: URLSearchParams): Filtros {
  const tipo = params.get("tipo");
  const op = params.get("op");
  const colonia = params.get("colonia");
  const max = Number(params.get("max"));
  const orden = params.get("orden");
  return {
    tipo: esTipo(tipo) ? tipo : FILTROS_INICIALES.tipo,
    operacion: op === "renta" ? "renta" : "venta",
    colonia: COLONIAS.some((c) => c.slug === colonia) ? colonia : null,
    max: Number.isFinite(max) && max > 0 ? max : null,
    recamaras: entero(params.get("rec"), 0, 5),
    banos: entero(params.get("banos"), 0, 5),
    extras: (params.get("extras") ?? "").split(",").filter(esExtra),
    orden: esOrden(orden) ? orden : "recientes",
    vista: params.get("vista") === "mapa" ? "mapa" : "lista",
  };
}

/** La URL de una búsqueda, sin los valores que ya son los de entrada. */
export function urlBusqueda(f: Filtros): string {
  const p = new URLSearchParams();
  if (f.tipo !== FILTROS_INICIALES.tipo) p.set("tipo", f.tipo);
  if (f.operacion !== FILTROS_INICIALES.operacion) p.set("op", f.operacion);
  if (f.colonia) p.set("colonia", f.colonia);
  if (f.max) p.set("max", String(f.max));
  if (f.recamaras) p.set("rec", String(f.recamaras));
  if (f.banos) p.set("banos", String(f.banos));
  if (f.extras.length) p.set("extras", f.extras.join(","));
  if (f.orden !== "recientes") p.set("orden", f.orden);
  if (f.vista === "mapa") p.set("vista", "mapa");
  const qs = p.toString();
  return qs ? `/propiedades?${qs}` : "/propiedades";
}

export function filtrar(f: Filtros, lista: Propiedad[] = PROPIEDADES): Propiedad[] {
  const conCuartos = f.tipo !== "terreno";
  const resultado = lista.filter(
    (p) =>
      p.tipo === f.tipo &&
      p.operacion === f.operacion &&
      (!f.colonia || p.colonia === f.colonia) &&
      (!f.max || p.precio <= f.max) &&
      (!conCuartos || p.recamaras >= f.recamaras) &&
      (!conCuartos || p.banos >= f.banos) &&
      f.extras.every((e) => p.extras.includes(e)),
  );
  return ordenar(resultado, f.orden);
}

export function ordenar(lista: Propiedad[], orden: Orden): Propiedad[] {
  const copia = [...lista];
  switch (orden) {
    case "precio-asc":
      return copia.sort((a, b) => a.precio - b.precio);
    case "precio-desc":
      return copia.sort((a, b) => b.precio - a.precio);
    case "terreno":
      return copia.sort((a, b) => (b.terreno ?? 0) - (a.terreno ?? 0));
    default:
      return copia.sort((a, b) => b.publicada.localeCompare(a.publicada));
  }
}

/** "1 casa", "3 casas". */
export function contar(n: number, tipo: Tipo): string {
  const t = TIPOS.find((x) => x.valor === tipo)!;
  return `${n} ${n === 1 ? t.singular : t.plural}`;
}

const LISTA = new Intl.ListFormat("es", { type: "conjunction" });

/**
 * La búsqueda en palabras, para el aviso y para el asesor: "una casa en venta
 * en Pitic, hasta $5 millones, con 3 recámaras o más y alberca".
 */
export function describir(f: Filtros): string {
  const tipo = TIPOS.find((t) => t.valor === f.tipo)!.conArticulo;
  const colonia = COLONIAS.find((c) => c.slug === f.colonia);
  const partes = [`${tipo} en ${f.operacion}${colonia ? ` en ${colonia.nombre}` : ""}`];
  if (f.max) {
    const tope =
      f.operacion === "renta"
        ? `$${f.max.toLocaleString("es-MX")} al mes`
        : `$${(f.max / 1_000_000).toLocaleString("es-MX", { maximumFractionDigits: 1 })} millones`;
    partes.push(`hasta ${tope}`);
  }
  const con: string[] = [];
  if (f.tipo !== "terreno" && f.recamaras) con.push(`${f.recamaras} recámaras o más`);
  if (f.tipo !== "terreno" && f.banos) con.push(`${f.banos} baños o más`);
  con.push(...f.extras.map((e) => EXTRAS[e].toLowerCase()));
  if (con.length) partes.push(`con ${LISTA.format(con)}`);
  return partes.join(", ");
}
