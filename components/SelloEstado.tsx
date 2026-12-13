"use client";

import { precio as formatoPrecio } from "@/lib/formato";
import { usePanel } from "@/lib/panel/almacen";
import { ESTADOS_PROPIEDAD, estadoDe } from "@/lib/panel/datos";
import type { Propiedad } from "@/lib/propiedades";

/**
 * Lo que el panel de asesores cambió de una propiedad, visto en el sitio:
 * apartada, vendida, o un precio nuevo. En la demo sale del navegador; con un
 * cliente real, de la base de datos al publicar.
 */
function useCambios(p: Propiedad) {
  const datos = usePanel();
  if (!datos) return null;
  const estado = estadoDe(datos, p.slug);
  const nuevoPrecio = datos.propiedades[p.slug]?.precio;
  return { estado, nuevoPrecio: nuevoPrecio && nuevoPrecio !== p.precio ? nuevoPrecio : null };
}

/** Sobre la foto de la tarjeta. */
export function SelloTarjeta({ p }: { p: Propiedad }) {
  const c = useCambios(p);
  if (!c) return null;
  const texto =
    c.estado !== "activa"
      ? ESTADOS_PROPIEDAD[c.estado]
      : c.nuevoPrecio && c.nuevoPrecio < p.precio
        ? "Bajó de precio"
        : null;
  if (!texto) return null;
  return (
    <span
      className={`absolute top-3 left-3 rounded-full px-3 py-1 text-[13px] font-semibold ${
        c.estado === "activa" ? "bg-bugambilia text-white" : "bg-tinta text-cal"
      }`}
    >
      {texto}
    </span>
  );
}

/** En la ficha, junto al precio. */
export function AvisoFicha({ p }: { p: Propiedad }) {
  const c = useCambios(p);
  if (!c || (c.estado === "activa" && !c.nuevoPrecio)) return null;
  return (
    <div className="mt-4 max-w-2xl rounded-xl bg-cal-oscura px-4 py-3" role="status">
      {c.estado !== "activa" && (
        <p className="font-semibold">
          {ESTADOS_PROPIEDAD[c.estado]}
          <span className="font-normal text-tinta-suave">
            {c.estado === "apartada"
              ? ": alguien ya dejó apartado. Si se cae, te avisamos."
              : c.estado === "pausada"
                ? ": el dueño la retiró por ahora."
                : ". Te mostramos otras parecidas abajo."}
          </span>
        </p>
      )}
      {c.nuevoPrecio && (
        <p className="cifras">
          Precio nuevo:{" "}
          <span className="font-semibold text-bugambilia">{formatoPrecio(c.nuevoPrecio, p.operacion)}</span>{" "}
          <span className="text-tinta-suave line-through">{formatoPrecio(p.precio, p.operacion)}</span>
        </p>
      )}
    </div>
  );
}
