import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PlanoLote } from "@/components/PlanoLote";
import { banos, medidas, precio, titulo } from "@/lib/formato";
import { enlaceWhatsApp, negocio } from "@/lib/negocio";
import { EXTRAS, PROPIEDADES, nombreColonia, propiedadPorSlug } from "@/lib/propiedades";

export function generateStaticParams() {
  return PROPIEDADES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/propiedades/[slug]">): Promise<Metadata> {
  const p = propiedadPorSlug((await params).slug);
  if (!p) return {};
  const nombre = `${titulo(p)} en ${p.operacion}`;
  return {
    title: `${nombre}, ${precio(p.precio, p.operacion)}`,
    description: `${nombre}, ${negocio.ciudad}. ${p.descripcion}`,
    alternates: { canonical: `/propiedades/${p.slug}` },
    openGraph: p.fotos[0] ? { images: [{ url: p.fotos[0] }] } : undefined,
  };
}

export default async function Ficha({ params }: PageProps<"/propiedades/[slug]">) {
  const p = propiedadPorSlug((await params).slug);
  if (!p) notFound();

  const nombre = titulo(p);
  const datos: [string, string][] = [
    ...(p.tipo !== "terreno"
      ? ([
          ["Recámaras", String(p.recamaras)],
          ["Baños", banos(p.banos)],
          ["Estacionamiento", `${p.estacionamientos} ${p.estacionamientos === 1 ? "auto" : "autos"}`],
          ["Construcción", `${p.construccion} m²`],
        ] as [string, string][])
      : []),
    ...(p.terreno ? ([["Terreno", `${p.terreno} m²`]] as [string, string][]) : []),
    ...(medidas(p) ? ([["Frente × fondo", medidas(p)!]] as [string, string][]) : []),
    ["Fachada", `al ${p.orientacion}`],
    ...(p.antiguedad !== null
      ? ([["Antigüedad", p.antiguedad === 1 ? "1 año" : `${p.antiguedad} años`]] as [string, string][])
      : []),
  ];

  const conArticulo = p.tipo === "casa" ? "la casa" : `el ${p.tipo}`;
  const mensaje = `Hola, me interesa ${conArticulo} en ${nombreColonia(p.colonia)} (${p.folio}). ¿Sigue disponible?`;

  return (
    <article className="mx-auto max-w-7xl px-5 pt-4 sm:px-8 lg:pt-8">
      <Link href="/propiedades" className="text-[15px] text-tinta-suave hover:text-tinta hover:underline underline-offset-4">
        Volver a la búsqueda
      </Link>

      {p.fotos.length > 0 && (
        <div className="mt-5 grid gap-2 sm:grid-cols-[2fr_1fr]">
          <div className="relative aspect-[4/3] bg-cal-oscura sm:row-span-2">
            <Image src={p.fotos[0]} alt={nombre} fill preload sizes="(min-width: 640px) 66vw, 100vw" className="object-cover" />
          </div>
          {p.fotos.slice(1, 3).map((f, i) => (
            <div key={f} className="relative hidden aspect-[4/3] bg-cal-oscura sm:block">
              <Image src={f} alt={`${nombre}, foto ${i + 2}`} fill sizes="33vw" className="object-cover" />
            </div>
          ))}
        </div>
      )}

      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_360px]">
        <div>
          <p className="text-tinta-suave">
            {p.folio}, {p.operacion === "venta" ? "en venta" : "en renta"}
          </p>
          <h1 className="semiancho mt-1 text-3xl font-semibold sm:text-4xl">{nombre}</h1>
          <p className="cifras mt-3 text-2xl font-semibold text-bugambilia">{precio(p.precio, p.operacion)}</p>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed">{p.descripcion}</p>

          <dl className="cifras mt-8 grid max-w-2xl grid-cols-2 gap-x-8 sm:grid-cols-3">
            {datos.map(([k, v]) => (
              <div key={k} className="border-t border-cantera py-3">
                <dt className="text-[15px] text-tinta-suave">{k}</dt>
                <dd className="mt-0.5 font-medium">{v}</dd>
              </div>
            ))}
          </dl>

          {p.extras.length > 0 && (
            <>
              <h2 className="mt-10 font-semibold">Cuenta con</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {p.extras.map((e) => (
                  <li key={e} className="rounded-full border border-cantera px-3 py-1.5 text-[15px]">
                    {EXTRAS[e]}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <aside className="lg:sticky lg:top-8 lg:self-start">
          {p.frente && p.fondo && (
            <div className="bg-cal-oscura p-6">
              <PlanoLote
                frente={p.frente}
                fondo={p.fondo}
                orientacion={p.orientacion}
                variante="completo"
                className="mx-auto w-full max-w-[300px]"
              />
            </div>
          )}
          <a
            href={enlaceWhatsApp(mensaje)}
            className="mt-6 block rounded-full bg-bugambilia px-6 py-3.5 text-center text-lg font-medium text-white hover:bg-bugambilia-oscura"
          >
            Preguntar por WhatsApp
          </a>
          <p className="cifras mt-3 text-center text-[15px] text-tinta-suave">
            o llama al {negocio.telefono} y menciona el folio {p.folio}
          </p>
          <p className="mt-6 text-center text-[15px]">
            <Link href={`/propiedades?colonia=${p.colonia}${p.operacion === "renta" ? "&op=renta" : ""}`} className="text-palo-oscuro hover:underline underline-offset-4">
              Más propiedades en {nombreColonia(p.colonia)}
            </Link>
          </p>
        </aside>
      </div>
    </article>
  );
}
