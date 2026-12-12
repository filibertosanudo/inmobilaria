"use client";

import { COLONIAS } from "@/lib/propiedades";
import { TIPOS, TOPES, type Filtros } from "@/lib/busqueda";
import { tope } from "@/lib/formato";
import { Campo } from "@/components/Campo";

/**
 * "Busco una casa en venta en Pitic, hasta $5 millones." Cada parte que se
 * puede cambiar es un menú nativo, así en el celular abre el selector del
 * sistema y con teclado se recorre con Tab.
 */

export function FraseBusqueda({
  filtros,
  onChange,
  className,
  como: Etiqueta = "p",
}: {
  filtros: Filtros;
  onChange: (f: Filtros) => void;
  className?: string;
  /** h1 en el inicio, donde la frase es el título de la página. */
  como?: "h1" | "p";
}) {
  const cambiar = (parcial: Partial<Filtros>) => onChange({ ...filtros, ...parcial });

  return (
    <Etiqueta className={className}>
      Busco{" "}
      <Campo
        etiqueta="Tipo de propiedad"
        valor={filtros.tipo}
        opciones={TIPOS.map((t) => ({ valor: t.valor, texto: t.conArticulo }))}
        onChange={(v) => cambiar({ tipo: v as Filtros["tipo"] })}
      />{" "}
      en{" "}
      <Campo
        etiqueta="Venta o renta"
        valor={filtros.operacion}
        opciones={[
          { valor: "venta", texto: "venta" },
          { valor: "renta", texto: "renta" },
        ]}
        // Los topes de venta no sirven para renta: al cambiar se quita el tope.
        onChange={(v) => cambiar({ operacion: v as Filtros["operacion"], max: null })}
      />{" "}
      en {/* La coma y el punto van pegados a su campo, nunca solos en otra línea. */}
      <span className="whitespace-nowrap">
        <Campo
          etiqueta="Colonia"
          valor={filtros.colonia ?? ""}
          opciones={[
            { valor: "", texto: "cualquier colonia" },
            ...COLONIAS.map((c) => ({ valor: c.slug, texto: c.nombre })),
          ]}
          onChange={(v) => cambiar({ colonia: v || null })}
        />
        ,
      </span>{" "}
      <span className="whitespace-nowrap">
        <Campo
          etiqueta="Precio máximo"
          valor={filtros.max ? String(filtros.max) : ""}
          opciones={[
            ...TOPES[filtros.operacion].map((m) => ({
              valor: String(m),
              texto: `hasta ${tope(m, filtros.operacion)}`,
            })),
            { valor: "", texto: "sin límite de precio" },
          ]}
          onChange={(v) => cambiar({ max: v ? Number(v) : null })}
        />
        .
      </span>
    </Etiqueta>
  );
}
