"use client";

import Link from "next/link";
import { useState } from "react";
import { RecorridoGuardadas } from "@/components/RecorridoGuardadas";
import { TarjetaPropiedad } from "@/components/TarjetaPropiedad";
import { useGuardadas } from "@/lib/guardadas";
import { PROPIEDADES } from "@/lib/propiedades";

const MAXIMO = 3;

export function ListaGuardadas() {
  const slugs = useGuardadas();
  const guardadas = slugs.map((s) => PROPIEDADES.find((p) => p.slug === s)).filter((p) => p !== undefined);

  // Sin elegir nada, se comparan las primeras tres: comparar queda a un toque.
  const [elegidas, setElegidas] = useState<string[] | null>(null);
  const seleccion = (elegidas ?? guardadas.slice(0, MAXIMO).map((p) => p.slug)).filter((s) =>
    slugs.includes(s),
  );
  const alternar = (slug: string) =>
    setElegidas(seleccion.includes(slug) ? seleccion.filter((s) => s !== slug) : [...seleccion, slug]);

  if (guardadas.length === 0) {
    return (
      <div className="mt-8 max-w-xl">
        <p className="text-lg leading-relaxed text-tinta-suave">
          Todavía no guardas ninguna propiedad. Toca el marcador en la foto de una casa para guardarla aquí y
          compararla después. Se guardan en este navegador, sin crear cuenta.
        </p>
        <Link
          href="/propiedades"
          className="mt-6 inline-block rounded-full bg-tinta px-6 py-3 font-medium text-cal hover:bg-palo-oscuro"
        >
          Ver propiedades
        </Link>
      </div>
    );
  }

  const puedeComparar = seleccion.length >= 2;

  return (
    <>
      <p className="mt-3 text-tinta-suave">
        {guardadas.length === 1
          ? "Guarda otra para poder compararlas."
          : `Elige hasta ${MAXIMO} para compararlas lado a lado.`}
      </p>

      <ul className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {guardadas.map((p) => {
          const marcada = seleccion.includes(p.slug);
          const bloqueada = !marcada && seleccion.length >= MAXIMO;
          return (
            <li key={p.slug}>
              <TarjetaPropiedad p={p} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" />
              {guardadas.length > 1 && (
                <label
                  className={`mt-3 inline-flex items-center gap-2 text-[15px] ${bloqueada ? "text-tinta-suave" : "cursor-pointer"}`}
                >
                  <input
                    type="checkbox"
                    checked={marcada}
                    disabled={bloqueada}
                    onChange={() => alternar(p.slug)}
                    className="size-4 accent-palo-oscuro"
                  />
                  Comparar
                </label>
              )}
            </li>
          );
        })}
      </ul>

      {guardadas.length > 1 && <RecorridoGuardadas propiedades={guardadas} />}

      {guardadas.length > 1 && (
        <div className="sticky bottom-20 z-10 mt-10 flex justify-center sm:bottom-6">
          {puedeComparar ? (
            <Link
              href={`/comparar?p=${seleccion.join(",")}`}
              className="cifras rounded-full bg-tinta px-7 py-3.5 text-lg font-medium text-cal shadow-[0_6px_20px_-6px_rgb(31_42_36/0.45)] hover:bg-palo-oscuro"
            >
              Comparar {seleccion.length} propiedades
            </Link>
          ) : (
            <p className="rounded-full bg-cal-oscura px-6 py-3 text-tinta-suave">
              Elige al menos dos para comparar
            </p>
          )}
        </div>
      )}
    </>
  );
}
