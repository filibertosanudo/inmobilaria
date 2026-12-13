import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapaPropiedades } from "@/components/MapaPropiedades";
import { TarjetaPropiedad } from "@/components/TarjetaPropiedad";
import { ordenar } from "@/lib/busqueda";
import { precio } from "@/lib/formato";
import { compartir, negocio } from "@/lib/negocio";
import { COLONIAS, PROPIEDADES, coloniaPorSlug, type Propiedad } from "@/lib/propiedades";

export function generateStaticParams() {
  return COLONIAS.map((c) => ({ slug: c.slug }));
}

function datosDe(slug: string) {
  const aqui = ordenar(
    PROPIEDADES.filter((p) => p.colonia === slug),
    "recientes",
  );
  const venta = aqui.filter((p) => p.operacion === "venta");
  const renta = aqui.filter((p) => p.operacion === "renta");
  const casasVenta = venta.filter((p) => p.tipo !== "terreno" && p.construccion);
  const m2 = casasVenta.length
    ? casasVenta.reduce((s, p) => s + p.precio, 0) / casasVenta.reduce((s, p) => s + p.construccion!, 0)
    : null;
  return { aqui, venta, renta, m2 };
}

function rango(lista: Propiedad[]): string | null {
  if (lista.length === 0) return null;
  const precios = lista.map((p) => p.precio);
  const min = Math.min(...precios);
  const max = Math.max(...precios);
  const op = lista[0].operacion;
  return min === max ? precio(min, op) : `${precio(min, op)} a ${precio(max, op)}`;
}

export async function generateMetadata({ params }: PageProps<"/colonias/[slug]">): Promise<Metadata> {
  const c = coloniaPorSlug((await params).slug);
  if (!c) return {};
  const { venta, renta } = datosDe(c.slug);
  const titulo = `Casas en venta y renta en ${c.nombre}, ${negocio.ciudad}`;
  const descripcion = `${venta.length} en venta y ${renta.length} en renta en ${c.nombre}, ${negocio.ciudad}. ${c.descripcion}`;
  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical: `/colonias/${c.slug}` },
    openGraph: compartir(titulo, descripcion),
  };
}

export default async function Colonia({ params }: PageProps<"/colonias/[slug]">) {
  const c = coloniaPorSlug((await params).slug);
  if (!c) notFound();
  const { aqui, venta, renta, m2 } = datosDe(c.slug);

  const datos: [string, string][] = [
    ["En venta", venta.length ? `${venta.length}, de ${rango(venta)}` : "Ninguna por ahora"],
    ["En renta", renta.length ? `${renta.length}, de ${rango(renta)}` : "Ninguna por ahora"],
    ...(m2
      ? ([["Precio promedio por m² construido", precio(Math.round(m2 / 100) * 100, "venta")]] as [
          string,
          string,
        ][])
      : []),
  ];

  const migas = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: negocio.urlSitio },
      { "@type": "ListItem", position: 2, name: "Colonias", item: `${negocio.urlSitio}/colonias` },
      { "@type": "ListItem", position: 3, name: c.nombre, item: `${negocio.urlSitio}/colonias/${c.slug}` },
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-5 pt-6 sm:px-8 lg:pt-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(migas).replace(/</g, "\\u003c") }}
      />
      <nav aria-label="Ruta" className="text-[15px] text-tinta-suave">
        <Link href="/colonias" className="hover:text-tinta hover:underline underline-offset-4">
          Colonias
        </Link>{" "}
        / <span aria-current="page">{c.nombre}</span>
      </nav>

      <div className="mt-4 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div>
          <h1 className="semiancho text-4xl font-semibold sm:text-5xl">{c.nombre}</h1>
          <p className="mt-2 text-tinta-suave">
            {negocio.ciudad}, {negocio.estado}
          </p>
          <p className="mt-5 max-w-xl text-lg leading-relaxed">{c.descripcion}</p>
          <dl className="cifras mt-8 max-w-xl">
            {datos.map(([k, v]) => (
              <div key={k} className="flex flex-wrap justify-between gap-x-6 border-t border-cantera py-3">
                <dt className="text-tinta-suave">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 font-medium">
            {venta.length > 0 && (
              <Link
                href={`/propiedades?colonia=${c.slug}`}
                className="text-palo-oscuro hover:underline underline-offset-4"
              >
                Buscar en venta en {c.nombre}
              </Link>
            )}
            {renta.length > 0 && (
              <Link
                href={`/propiedades?colonia=${c.slug}&op=renta`}
                className="text-palo-oscuro hover:underline underline-offset-4"
              >
                Buscar en renta en {c.nombre}
              </Link>
            )}
          </div>
        </div>
        <MapaPropiedades propiedades={aqui} className="h-[340px] lg:h-[420px]" />
      </div>

      <section className="mt-16" aria-labelledby="en-la-colonia">
        <h2 id="en-la-colonia" className="semiancho text-2xl font-semibold sm:text-3xl">
          Propiedades en {c.nombre}
        </h2>
        <ul className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {aqui.map((p) => (
            <li key={p.slug}>
              <TarjetaPropiedad p={p} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" />
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-16" aria-labelledby="otras">
        <h2 id="otras" className="font-semibold">
          Otras colonias
        </h2>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
          {COLONIAS.filter((x) => x.slug !== c.slug).map((x) => (
            <li key={x.slug}>
              <Link
                href={`/colonias/${x.slug}`}
                className="text-tinta-suave hover:text-tinta hover:underline underline-offset-4"
              >
                {x.nombre}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
