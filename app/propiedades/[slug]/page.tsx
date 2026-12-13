import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AgendarVisita } from "@/components/AgendarVisita";
import { Asoleamiento } from "@/components/Asoleamiento";
import { BotonGuardar } from "@/components/BotonGuardar";
import { CalculadoraCredito, CostoDeEntrada } from "@/components/CalculadoraCredito";
import { MapaPropiedades } from "@/components/MapaPropiedades";
import { PlanoLote } from "@/components/PlanoLote";
import { banos, medidas, precio, titulo } from "@/lib/formato";
import { compartir, enlaceWhatsApp, negocio } from "@/lib/negocio";
import { EXTRAS, PROPIEDADES, nombreColonia, propiedadPorSlug } from "@/lib/propiedades";

export function generateStaticParams() {
  return PROPIEDADES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/propiedades/[slug]">): Promise<Metadata> {
  const p = propiedadPorSlug((await params).slug);
  if (!p) return {};
  const nombre = `${titulo(p)} en ${p.operacion}`;
  const tituloCompartir = `${nombre}, ${precio(p.precio, p.operacion)}`;
  const descripcion = `${nombre}, ${negocio.ciudad}. ${p.descripcion}`;
  return {
    title: tituloCompartir,
    description: descripcion,
    alternates: { canonical: `/propiedades/${p.slug}` },
    openGraph: compartir(tituloCompartir, descripcion),
  };
}

export default async function Ficha({ params }: PageProps<"/propiedades/[slug]">) {
  const p = propiedadPorSlug((await params).slug);
  if (!p) notFound();

  const nombre = titulo(p);
  const conAsoleamiento = p.tipo === "casa" && Boolean(p.frente && p.fondo);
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
      <Link
        href="/propiedades"
        className="text-[15px] text-tinta-suave hover:text-tinta hover:underline underline-offset-4"
      >
        Volver a la búsqueda
      </Link>

      {p.fotos.length > 0 && (
        <div className="mt-5 grid gap-2 sm:grid-cols-[2fr_1fr]">
          <div className="relative aspect-[4/3] bg-cal-oscura sm:row-span-2">
            <Image
              src={p.fotos[0]}
              alt={nombre}
              fill
              preload
              sizes="(min-width: 640px) 66vw, 100vw"
              className="object-cover"
            />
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
          <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3">
            <p className="cifras text-2xl font-semibold text-bugambilia">{precio(p.precio, p.operacion)}</p>
            <BotonGuardar slug={p.slug} nombre={nombre} variante="boton" />
          </div>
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

        <aside className="lg:sticky lg:top-[calc(var(--encabezado,0px)+2rem)] lg:self-start lg:transition-[top] lg:duration-300 motion-reduce:transition-none">
          {/* En casas el lote ya aparece en el asoleamiento; aquí, solo en terrenos. */}
          {p.frente && p.fondo && !conAsoleamiento && (
            <div className="mb-6 bg-cal-oscura p-6">
              <PlanoLote
                frente={p.frente}
                fondo={p.fondo}
                orientacion={p.orientacion}
                variante="completo"
                className="mx-auto w-full max-w-[300px]"
              />
            </div>
          )}
          <AgendarVisita queVer={`${conArticulo} en ${nombreColonia(p.colonia)} (${p.folio})`} />
          <p className="mt-5 text-center text-[15px] text-tinta-suave">
            <a
              href={enlaceWhatsApp(mensaje)}
              className="font-medium text-tinta underline underline-offset-2 hover:text-palo-oscuro"
            >
              Preguntar por WhatsApp
            </a>{" "}
            <span className="cifras">
              o llama al {negocio.telefono} y menciona el folio {p.folio}
            </span>
          </p>
          <p className="mt-6 text-center text-[15px]">
            <Link
              href={`/colonias/${p.colonia}`}
              className="text-palo-oscuro hover:underline underline-offset-4"
            >
              Más propiedades en {nombreColonia(p.colonia)}
            </Link>
          </p>
        </aside>
      </div>

      {conAsoleamiento && (
        <section className="mt-20 border-t border-cantera pt-10" aria-labelledby="sol">
          <h2 id="sol" className="semiancho text-2xl font-semibold sm:text-3xl">
            Cómo le pega el sol
          </h2>
          <p className="mt-3 max-w-2xl text-tinta-suave">
            La casa vista desde arriba, con la calle abajo. Mueve la hora y la época del año para ver qué
            lados reciben sol.
          </p>
          <div className="mt-8">
            <Asoleamiento frente={p.frente!} fondo={p.fondo!} orientacion={p.orientacion} />
          </div>
        </section>
      )}

      <section className="mt-20 border-t border-cantera pt-10" aria-labelledby="donde">
        <h2 id="donde" className="semiancho text-2xl font-semibold sm:text-3xl">
          Dónde está
        </h2>
        <p className="mt-3 max-w-2xl text-tinta-suave">
          Ubicación aproximada en{" "}
          <Link href={`/colonias/${p.colonia}`} className="text-tinta underline underline-offset-2">
            {nombreColonia(p.colonia)}
          </Link>
          . Te damos la dirección exacta al agendar la visita.
        </p>
        <MapaPropiedades propiedades={[p]} conTarjeta={false} className="mt-6 h-[320px]" />
      </section>

      <section className="mt-20 border-t border-cantera pt-10" aria-labelledby="dinero">
        <h2 id="dinero" className="semiancho text-2xl font-semibold sm:text-3xl">
          {p.operacion === "venta" ? "Cuánto pagarías al mes" : "Lo que necesitas para entrar"}
        </h2>
        <div className="mt-8">
          {p.operacion === "venta" ? (
            <CalculadoraCredito precio={p.precio} />
          ) : (
            <CostoDeEntrada renta={p.precio} />
          )}
        </div>
      </section>
    </article>
  );
}
