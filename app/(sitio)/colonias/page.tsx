import type { Metadata } from "next";
import Link from "next/link";
import { MapaColonias } from "@/components/MapaColonias";
import { precio } from "@/lib/formato";
import { negocio } from "@/lib/negocio";
import { COLONIAS, PROPIEDADES } from "@/lib/propiedades";

export const metadata: Metadata = {
  title: `Colonias de ${negocio.ciudad}`,
  description: `Casas en venta y renta por colonia en ${negocio.ciudad}: Pitic, Los Lagos, Country Club, Valle Grande y más.`,
  alternates: { canonical: "/colonias" },
};

export default function Colonias() {
  const filas = COLONIAS.map((c) => {
    const aqui = PROPIEDADES.filter((p) => p.colonia === c.slug);
    const venta = aqui.filter((p) => p.operacion === "venta");
    return {
      ...c,
      total: aqui.length,
      desde: venta.length ? Math.min(...venta.map((p) => p.precio)) : null,
    };
  });

  return (
    <div className="mx-auto max-w-7xl px-5 pt-6 sm:px-8 lg:pt-12">
      <h1 className="semiancho text-3xl font-semibold sm:text-4xl">Colonias de {negocio.ciudad}</h1>
      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <ul>
          {filas.map((c, i) => (
            <li key={c.slug} className="border-t border-cantera">
              <Link href={`/colonias/${c.slug}`} className="group block py-4">
                <span className="flex items-baseline justify-between gap-4">
                  <span className="flex items-baseline gap-3">
                    <span
                      aria-hidden="true"
                      className="cifras grid size-6 shrink-0 translate-y-[-2px] place-items-center self-center rounded-full bg-tinta text-xs font-semibold text-cal"
                    >
                      {i + 1}
                    </span>
                    <span className="semiancho text-xl font-medium group-hover:underline underline-offset-4">
                      {c.nombre}
                    </span>
                  </span>
                  <span className="cifras text-[15px] text-tinta-suave">
                    {c.total} {c.total === 1 ? "propiedad" : "propiedades"}
                    {c.desde ? `, desde ${precio(c.desde, "venta")}` : ""}
                  </span>
                </span>
                <span className="mt-1 block max-w-lg text-[15px] text-tinta-suave">{c.descripcion}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="lg:sticky lg:top-[calc(var(--encabezado,0px)+1.5rem)] lg:transition-[top] lg:duration-300 motion-reduce:transition-none">
          <MapaColonias className="h-[360px] lg:h-[560px]" />
        </div>
      </div>
    </div>
  );
}
