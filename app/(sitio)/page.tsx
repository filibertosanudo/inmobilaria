import Image from "next/image";
import { FotoCompartida } from "@/components/FotoCompartida";
import Link from "next/link";
import { BusquedaInicio } from "@/components/BusquedaInicio";
import { PlanoLote } from "@/components/PlanoLote";
import { TarjetaPropiedad } from "@/components/TarjetaPropiedad";
import { ordenar } from "@/lib/busqueda";
import { medidas, precio, titulo } from "@/lib/formato";
import { enlaceWhatsApp, negocio } from "@/lib/negocio";
import { COLONIAS, PROPIEDADES, nombreColonia, propiedadPorSlug } from "@/lib/propiedades";

const DESTACADA = propiedadPorSlug("casa-country-club-lin-0137")!;
const EJEMPLO_PLANO = propiedadPorSlug("casa-pitic-lin-0142")!;

function resumenColonias() {
  return COLONIAS.map((c) => {
    const aqui = PROPIEDADES.filter((p) => p.colonia === c.slug);
    const venta = aqui.filter((p) => p.operacion === "venta");
    const renta = aqui.filter((p) => p.operacion === "renta");
    return {
      ...c,
      venta: venta.length,
      ventaDesde: venta.length ? Math.min(...venta.map((p) => p.precio)) : null,
      renta: renta.length,
    };
  }).filter((c) => c.venta + c.renta > 0);
}

export default function Inicio() {
  // La destacada ya está arriba, junto a la frase.
  const recientes = ordenar(PROPIEDADES, "recientes")
    .filter((p) => p.slug !== DESTACADA.slug)
    .slice(0, 6);
  const colonias = resumenColonias();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: negocio.nombreLegal,
    url: negocio.urlSitio,
    telephone: `+52 ${negocio.telefono}`,
    email: negocio.correo,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Blvd. Kino 1000, local 4",
      addressLocality: negocio.ciudad,
      addressRegion: negocio.estado,
      addressCountry: "MX",
    },
    areaServed: { "@type": "City", name: negocio.ciudad },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <section className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-5 pt-6 pb-16 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pt-14">
        <div>
          <BusquedaInicio />
          <p className="mt-8 max-w-md text-tinta-suave">
            {PROPIEDADES.length} propiedades en {negocio.ciudad}. Cada una con sus medidas, su plano y hacia
            dónde mira la fachada.
          </p>
        </div>

        <figure>
          <div className="relative">
            <div className="lindero-foto relative aspect-[4/3] overflow-hidden lg:aspect-[5/6]">
              <FotoCompartida slug={DESTACADA.slug}>
                <Image
                  src={DESTACADA.fotos[0]}
                  alt={`${titulo(DESTACADA)} al atardecer, con alberca y arcos`}
                  fill
                  preload
                  fetchPriority="high"
                  sizes="(min-width: 1024px) 600px, 100vw"
                  className="object-cover"
                />
              </FotoCompartida>
            </div>
            {/* El lindero que se traza alrededor de la foto al cargar */}
            <svg
              className="pointer-events-none absolute -inset-2.5 size-[calc(100%+1.25rem)] overflow-visible"
              aria-hidden="true"
            >
              <rect
                width="100%"
                height="100%"
                pathLength={1}
                fill="none"
                strokeWidth="1.5"
                className="lindero-trazo stroke-palo"
              />
            </svg>
          </div>
          <figcaption className="mt-5 flex items-baseline justify-between gap-4">
            <Link
              href={`/propiedades/${DESTACADA.slug}`}
              className="font-medium hover:underline underline-offset-4"
            >
              {titulo(DESTACADA)}
            </Link>
            <span className="cifras font-semibold text-bugambilia">
              {precio(DESTACADA.precio, DESTACADA.operacion)}
            </span>
          </figcaption>
        </figure>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8" aria-labelledby="recientes">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="recientes" className="semiancho text-2xl font-semibold sm:text-3xl">
            Recién publicadas
          </h2>
          <Link
            href="/propiedades"
            className="font-medium text-palo-oscuro hover:underline underline-offset-4"
          >
            Ver todas
          </Link>
        </div>
        <ul className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {recientes.map((p) => (
            <li key={p.slug}>
              <TarjetaPropiedad p={p} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" />
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-4 sm:px-8" aria-labelledby="alcanza">
        <div className="flex flex-col gap-6 border-y border-cantera py-10 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 id="alcanza" className="semiancho text-2xl font-semibold sm:text-3xl">
              ¿Hasta cuánto te alcanza?
            </h2>
            <p className="mt-3 text-lg leading-relaxed text-tinta-suave">
              Dinos cuánto ganas y cuánto tienes ahorrado: te decimos el precio tope, la mensualidad y qué
              casas ya entran. Con o sin Infonavit.
            </p>
          </div>
          <Link
            href="/credito"
            className="self-start rounded-full bg-tinta px-7 py-3.5 text-lg font-medium text-cal hover:bg-palo-oscuro md:self-auto"
          >
            Calcular lo que me alcanza
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8" aria-labelledby="colonias">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="colonias" className="semiancho text-2xl font-semibold sm:text-3xl">
            Por colonia
          </h2>
          <Link href="/colonias" className="font-medium text-palo-oscuro hover:underline underline-offset-4">
            Ver en el mapa
          </Link>
        </div>
        <ul className="mt-8 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {colonias.map((c) => (
            <li key={c.slug} className="border-t border-cantera">
              <Link
                href={`/colonias/${c.slug}`}
                className="group flex items-baseline justify-between gap-4 py-4"
              >
                <span className="semiancho text-xl font-medium group-hover:underline underline-offset-4">
                  {c.nombre}
                </span>
                <span className="cifras text-right text-[15px] text-tinta-suave">
                  {c.ventaDesde
                    ? `${c.venta} en venta desde ${precio(c.ventaDesde, "venta")}`
                    : `${c.renta} en renta`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8" aria-labelledby="plano">
        <div className="grid items-center gap-10 bg-cal-oscura px-6 py-10 sm:px-10 md:grid-cols-[1fr_320px] lg:gap-20 lg:px-16">
          <div className="max-w-xl">
            <h2 id="plano" className="semiancho text-2xl font-semibold sm:text-3xl">
              Sabes cómo es el terreno antes de ir a verlo
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-tinta-suave">
              Publicamos cada propiedad con su plano a escala: cuánto mide de frente y de fondo, y hacia dónde
              mira la fachada. En {negocio.ciudad} eso importa: una casa con la fachada al norte no recibe el
              sol de la tarde en el frente.
            </p>
            <p className="mt-4 text-tinta-suave">
              Este es el lote de la{" "}
              <Link
                href={`/propiedades/${EJEMPLO_PLANO.slug}`}
                className="text-tinta underline underline-offset-2"
              >
                {EJEMPLO_PLANO.tipo} en {nombreColonia(EJEMPLO_PLANO.colonia)}
              </Link>
              : {medidas(EJEMPLO_PLANO)}, fachada al {EJEMPLO_PLANO.orientacion}.
            </p>
          </div>
          <PlanoLote
            frente={EJEMPLO_PLANO.frente!}
            fondo={EJEMPLO_PLANO.fondo!}
            orientacion={EJEMPLO_PLANO.orientacion}
            variante="completo"
            className="mx-auto w-full max-w-[320px]"
          />
        </div>
      </section>

      <section
        id="vender"
        className="mx-auto max-w-7xl scroll-mt-8 px-5 py-16 sm:px-8"
        aria-labelledby="vender-titulo"
      >
        <div className="max-w-2xl">
          <h2 id="vender-titulo" className="semiancho text-2xl font-semibold sm:text-3xl">
            ¿Vas a vender o rentar tu casa?
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-tinta-suave">
            Vamos a verla, te decimos en cuánto se puede vender según lo que se ha vendido cerca, y la
            publicamos con fotos profesionales y su plano. Cobramos comisión solo cuando se cierra la venta.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              href="/vender"
              className="inline-block rounded-full bg-tinta px-7 py-3.5 text-lg font-medium text-cal hover:bg-palo-oscuro"
            >
              Calcula cuánto vale tu casa
            </Link>
            <a
              href={enlaceWhatsApp("Hola, quiero vender mi casa. ¿Me pueden ayudar?")}
              className="font-medium text-palo-oscuro underline-offset-4 hover:underline"
            >
              o escríbenos por WhatsApp
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
