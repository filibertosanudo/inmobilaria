"use client";

import Link from "next/link";
import { useState } from "react";
import { FraseBusqueda } from "@/components/FraseBusqueda";
import { FILTROS_INICIALES, contar, filtrar, urlBusqueda, type Filtros } from "@/lib/busqueda";
import { nombreColonia } from "@/lib/propiedades";

/** La frase del inicio: cuenta en vivo y lleva a los resultados. */
export function BusquedaInicio() {
  const [filtros, setFiltros] = useState<Filtros>(FILTROS_INICIALES);
  const total = filtrar(filtros).length;

  // Sin resultados: se suelta la colonia y el precio, que es lo que más acota.
  const masAmplia: Filtros = { ...filtros, colonia: null, max: null };
  const totalAmplia = filtrar(masAmplia).length;

  return (
    <div>
      <FraseBusqueda
        como="h1"
        filtros={filtros}
        onChange={setFiltros}
        className="semiancho text-[clamp(1.75rem,5.2vw,3.9rem)] leading-[1.18] font-normal tracking-[-0.01em] text-balance"
      />
      <div className="mt-9 flex min-h-14 flex-wrap items-center gap-x-6 gap-y-3" aria-live="polite">
        {total > 0 ? (
          <Link
            href={urlBusqueda(filtros)}
            className="cifras inline-block rounded-full bg-tinta px-7 py-3.5 text-lg font-medium text-cal hover:bg-palo-oscuro"
          >
            Ver {contar(total, filtros.tipo)}
          </Link>
        ) : (
          <>
            <p className="max-w-md text-tinta-suave">
              Ahora no hay {contar(0, filtros.tipo).slice(2)} en {filtros.operacion}
              {filtros.colonia ? ` en ${nombreColonia(filtros.colonia)}` : ""} a ese precio.
            </p>
            {totalAmplia > 0 && (
              <Link
                href={urlBusqueda(masAmplia)}
                className="cifras inline-block rounded-full bg-tinta px-6 py-3 font-medium text-cal hover:bg-palo-oscuro"
              >
                Ver {contar(totalAmplia, filtros.tipo)} en {filtros.operacion}
                {filtros.colonia ? " en todas las colonias" : " a cualquier precio"}
              </Link>
            )}
          </>
        )}
      </div>
    </div>
  );
}
