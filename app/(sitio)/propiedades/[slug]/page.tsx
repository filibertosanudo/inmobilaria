import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AgendarVisita } from "@/components/AgendarVisita";
import { Asoleamiento } from "@/components/Asoleamiento";
import { BotonGuardar } from "@/components/BotonGuardar";
import { Galeria } from "@/components/Galeria";
import { CalculadoraCredito, CostoDeEntrada } from "@/components/CalculadoraCredito";
import { CostoMensual } from "@/components/CostoMensual";
import { MapaPropiedades } from "@/components/MapaPropiedades";
import { PlanoLote } from "@/components/PlanoLote";
import { AvisoFicha } from "@/components/SelloEstado";
import { ReciboLuz } from "@/components/ReciboLuz";
import { TarjetaPropiedad } from "@/components/TarjetaPropiedad";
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

  // Las más parecidas: misma operación y tipo, las de precio más cercano.
  const parecidas = PROPIEDADES.filter((x) => x.slug !== p.slug && x.operacion === p.operacion)
    .sort(
      (a, b) =>
        Number(b.tipo === p.tipo) - Number(a.tipo === p.tipo) ||
        Math.abs(Math.log(a.precio / p.precio)) - Math.abs(Math.log(b.precio / p.precio)),
    )
    .slice(0, 3);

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

      {p.fotos.length > 0 && <Galeria fotos={p.fotos} nombre={nombre} slug={p.slug} />}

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
          <AvisoFicha p={p} />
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
          <AgendarVisita
            queVer={`${conArticulo} en ${nombreColonia(p.colonia)} (${p.folio})`}
            slug={p.slug}
            operacion={p.operacion}
          />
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

      {p.tipo === "casa" && p.construccion && (
        <section className="mt-20 border-t border-cantera pt-10" aria-labelledby="luz">
          <h2 id="luz" className="semiancho text-2xl font-semibold sm:text-3xl">
            Cuánto pagarías de luz en verano
          </h2>
          <p className="mt-3 max-w-2xl text-tinta-suave">
            En Hermosillo el recibo de julio es el que importa. Lo estimamos con el tamaño de la casa, cómo le
            pega el sol y lo que tiene.
          </p>
          <div className="mt-8">
            <ReciboLuz construccion={p.construccion} orientacion={p.orientacion} extras={p.extras} />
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
            <>
              <CalculadoraCredito precio={p.precio} />
              <p className="mt-6 text-tinta-suave">
                ¿No sabes cuánto te presta el banco?{" "}
                <Link href="/credito" className="text-tinta underline underline-offset-2">
                  Calcula hasta cuánto te alcanza
                </Link>{" "}
                con lo que ganas y lo que tienes ahorrado.
              </p>
            </>
          ) : (
            <CostoDeEntrada renta={p.precio} />
          )}
        </div>
      </section>

      {p.construccion && (
        <section className="mt-20 border-t border-cantera pt-10" aria-labelledby="vivir">
          <h2 id="vivir" className="semiancho text-2xl font-semibold sm:text-3xl">
            Lo que cuesta vivir aquí
          </h2>
          <p className="mt-3 max-w-2xl text-tinta-suave">
            No solo {p.operacion === "venta" ? "la mensualidad" : "la renta"}: la luz de todo el año, el agua,
            el gas{p.operacion === "venta" ? ", el predial" : ""} y lo que pide la casa.
          </p>
          <div className="mt-8">
            <CostoMensual p={p} />
          </div>
        </section>
      )}
      {parecidas.length > 0 && (
        <section className="mt-20 border-t border-cantera pt-10" aria-labelledby="parecidas">
          <h2 id="parecidas" className="semiancho text-2xl font-semibold sm:text-3xl">
            Otras que te pueden interesar
          </h2>
          <ul className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {parecidas.map((x) => (
              <li key={x.slug}>
                <TarjetaPropiedad p={x} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
