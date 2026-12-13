import { describir, filtrar, leerFiltros } from "@/lib/busqueda";
import type { DatosPanel, Prospecto } from "@/lib/panel/datos";
import { nombreColonia, propiedadPorSlug, type Propiedad } from "@/lib/propiedades";

/**
 * Quién de los prospectos busca algo como esta propiedad. Es lo que un asesor
 * hace de memoria cuando entra una casa o baja de precio ("esta le sirve a
 * Laura"), y lo que se le olvida cuando tiene cuarenta prospectos.
 */

export type Coincidencia = { prospecto: Prospecto; porque: string };

const ABIERTAS = new Set(["nuevo", "contactado", "visita", "oferta"]);
const corto = (n: number) =>
  n >= 1_000_000
    ? `$${(n / 1_000_000).toLocaleString("es-MX", { maximumFractionDigits: 1 })} M`
    : `$${Math.round(n / 1000).toLocaleString("es-MX")} mil`;

export function coincidencias(datos: DatosPanel, p: Propiedad, precio: number): Coincidencia[] {
  const conPrecio = { ...p, precio };
  const interes = p.operacion === "venta" ? "comprar" : "rentar";
  const resultado: Coincidencia[] = [];

  for (const x of datos.prospectos) {
    if (!ABIERTAS.has(x.etapa) || x.interes !== interes || x.propiedad === p.slug) continue;

    // 1. Dejó una búsqueda guardada: se le aplican sus filtros tal cual.
    if (x.busqueda) {
      const f = leerFiltros(new URLSearchParams(x.busqueda.split("?")[1] ?? ""));
      if (filtrar(f, [conPrecio]).length)
        resultado.push({ prospecto: x, porque: `Pidió aviso: ${describir(f)}` });
      continue;
    }

    // 2. Preguntó por otra parecida: mismo tipo y precio cercano, y su presupuesto alcanza.
    const otra = x.propiedad ? propiedadPorSlug(x.propiedad) : null;
    const alcanza = !x.presupuesto || precio <= x.presupuesto * 1.05;
    if (otra && otra.tipo === p.tipo && otra.operacion === p.operacion && alcanza) {
      const cerca = Math.abs(precio - otra.precio) / otra.precio <= 0.25;
      if (cerca || otra.colonia === p.colonia) {
        resultado.push({
          prospecto: x,
          porque: `Preguntó por ${otra.tipo === "casa" ? "la casa" : `el ${otra.tipo}`} en ${nombreColonia(otra.colonia)} de ${corto(otra.precio)}`,
        });
        continue;
      }
    }

    // 3. Solo dio presupuesto: entra si la propiedad cae entre 70 % y 105 % de lo que tiene.
    if (!otra && x.presupuesto && precio <= x.presupuesto * 1.05 && precio >= x.presupuesto * 0.7) {
      resultado.push({ prospecto: x, porque: `Busca hasta ${corto(x.presupuesto)}` });
    }
  }
  return resultado;
}

/** El mensaje para mandarle la propiedad, con el enlace a la ficha. */
export function mensajeCoincidencia(
  x: Prospecto,
  p: Propiedad,
  precio: number,
  origen: string,
  nombreAsesor: string,
): string {
  const nombre = x.nombre.split(" ")[0];
  const bajo = precio < p.precio;
  const que = `${p.tipo === "casa" ? "una casa" : p.tipo === "departamento" ? "un departamento" : "un terreno"} en ${nombreColonia(p.colonia)}`;
  const cuanto = `$${precio.toLocaleString("es-MX")}${p.operacion === "renta" ? " al mes" : ""}`;
  return (
    `Hola ${nombre}, soy ${nombreAsesor.split(" ")[0]} de Lindero. ` +
    (bajo
      ? `Bajó de precio ${que} que va con lo que buscas: ahora en ${cuanto}. `
      : `Tenemos ${que} en ${cuanto} que va con lo que buscas. `) +
    `Aquí la ves con fotos, plano y cómo le pega el sol: ${origen}/propiedades/${p.slug} ¿Te gustaría ir a verla?`
  );
}
