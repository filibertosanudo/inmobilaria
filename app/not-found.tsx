import type { Metadata } from "next";
import Link from "next/link";
import { Encabezado } from "@/components/Encabezado";
import { PiePagina } from "@/components/PiePagina";

export const metadata: Metadata = {
  title: "Página no encontrada",
  robots: { index: false },
};

/** Un lote vacío: está medido y deslindado, pero aquí no hay nada construido. */
export default function NoEncontrada() {
  // Este 404 se dibuja fuera del layout del sitio, así que trae su encabezado y su pie.
  return (
    <>
      <Encabezado />
      <main className="flex-1">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:py-24">
          <div>
            <p className="cifras text-tinta-suave">Error 404</p>
            <h1 className="semiancho mt-2 text-4xl font-semibold text-balance sm:text-5xl">
              Este lote está vacío
            </h1>
            <p className="mt-5 max-w-md text-lg text-tinta-suave">
              La página que buscas no existe o la propiedad ya se vendió. Hay más casas en el buscador.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link
                href="/propiedades"
                className="inline-block rounded-full bg-tinta px-7 py-3.5 text-lg font-medium text-cal hover:bg-palo-oscuro"
              >
                Ver propiedades
              </Link>
              <Link href="/" className="font-medium text-palo-oscuro underline-offset-4 hover:underline">
                Volver al inicio
              </Link>
            </div>
          </div>
          <svg
            viewBox="0 0 320 300"
            className="mx-auto w-full max-w-[340px] text-tinta-suave"
            role="img"
            aria-label="Plano de un lote de 10 por 20 metros sin construcción"
          >
            <rect
              x="90"
              y="20"
              width="140"
              height="220"
              className="fill-cal-oscura stroke-palo"
              strokeWidth="2.5"
              strokeDasharray="8 6"
            />
            <text x="160" y="136" textAnchor="middle" className="fill-tinta-suave" fontSize="15">
              Sin construir
            </text>
            <line x1="40" y1="262" x2="280" y2="262" className="stroke-cantera" strokeWidth="2" />
            <text x="160" y="288" textAnchor="middle" className="fill-tinta-suave" fontSize="13">
              Calle
            </text>
            <text x="160" y="12" textAnchor="middle" className="cifras fill-tinta-suave" fontSize="13">
              10 m
            </text>
            <text
              x="76"
              y="130"
              textAnchor="middle"
              className="cifras fill-tinta-suave"
              fontSize="13"
              transform="rotate(-90 76 130)"
            >
              20 m
            </text>
          </svg>
        </div>
      </main>
      <PiePagina />
    </>
  );
}
