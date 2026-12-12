"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { PlanoLote } from "@/components/PlanoLote";
import { PARTE_DEL_INGRESO, TASA_REFERENCIA, pagoMensual } from "@/lib/credito";
import { banos, medidas, precio, titulo } from "@/lib/formato";
import { enlaceWhatsApp } from "@/lib/negocio";
import { EXTRAS, PROPIEDADES, nombreColonia, type Extra, type Propiedad } from "@/lib/propiedades";
import { DIA_DE_EPOCA, hora, rumbosDeLados, tramosDeSol } from "@/lib/sol";

const pesos = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  maximumFractionDigits: 0,
});

/** Con qué crédito se compara el pago: el mismo para todas. */
const ENGANCHE = 0.2;
const PLAZO = 20;

function solEnElFrente(p: Propiedad): string {
  if (p.tipo === "terreno" || !p.frente) return "—";
  const tramos = tramosDeSol(DIA_DE_EPOCA.junio, rumbosDeLados(p.orientacion).frente);
  if (tramos.length === 0) return "No le da directo";
  return tramos.map((t) => `${hora(t.desde)} a ${hora(t.hasta)}`).join(" y ");
}

function precioPorM2(p: Propiedad): string {
  if (p.operacion !== "venta") return "—";
  const m2 = p.tipo === "terreno" ? p.terreno : p.construccion;
  return m2 ? pesos.format(p.precio / m2) : "—";
}

type Fila = { titulo: string; nota?: string; valor: (p: Propiedad) => ReactNode };

const FILAS: Fila[] = [
  { titulo: "Colonia", valor: (p) => nombreColonia(p.colonia) },
  { titulo: "Recámaras", valor: (p) => (p.tipo === "terreno" ? "—" : p.recamaras) },
  { titulo: "Baños", valor: (p) => (p.tipo === "terreno" ? "—" : banos(p.banos)) },
  { titulo: "Estacionamiento", valor: (p) => (p.estacionamientos ? `${p.estacionamientos} autos` : "—") },
  { titulo: "Construcción", valor: (p) => (p.construccion ? `${p.construccion} m²` : "—") },
  { titulo: "Terreno", valor: (p) => (p.terreno ? `${p.terreno} m²` : "—") },
  { titulo: "Frente × fondo", valor: (p) => medidas(p) ?? "—" },
  {
    titulo: "Precio por m²",
    nota: "De construcción; en terrenos, de terreno.",
    valor: precioPorM2,
  },
  { titulo: "Fachada", valor: (p) => `al ${p.orientacion}` },
  { titulo: "Sol en el frente", nota: "En junio.", valor: solEnElFrente },
  {
    titulo: "Antigüedad",
    valor: (p) => (p.antiguedad === null ? "—" : p.antiguedad === 1 ? "1 año" : `${p.antiguedad} años`),
  },
  ...(Object.keys(EXTRAS) as Extra[]).map((e) => ({
    titulo: EXTRAS[e],
    valor: (p: Propiedad) => (p.extras.includes(e) ? "Sí" : "No"),
  })),
  {
    titulo: "Pago mensual",
    nota: `Con ${ENGANCHE * 100} % de enganche, ${PLAZO} años y ${TASA_REFERENCIA} %. En renta, la renta.`,
    valor: (p) =>
      p.operacion === "venta"
        ? pesos.format(pagoMensual(p.precio * (1 - ENGANCHE), TASA_REFERENCIA, PLAZO))
        : `${pesos.format(p.precio)} de renta`,
  },
  {
    titulo: "Ingreso que suelen pedir",
    valor: (p) =>
      pesos.format(
        p.operacion === "venta"
          ? pagoMensual(p.precio * (1 - ENGANCHE), TASA_REFERENCIA, PLAZO) / PARTE_DEL_INGRESO
          : p.precio * 3,
      ),
  },
];

export function ComparadorConUrl() {
  const params = useSearchParams();
  const slugs = (params.get("p") ?? "").split(",").filter(Boolean).slice(0, 3);
  const props = slugs.map((s) => PROPIEDADES.find((p) => p.slug === s)).filter((p) => p !== undefined);

  if (props.length < 2) {
    return (
      <div className="mt-6 max-w-xl">
        <p className="text-lg leading-relaxed text-tinta-suave">
          Para comparar se necesitan al menos dos propiedades. Guárdalas con el marcador de su foto y
          compáralas desde tus guardadas.
        </p>
        <Link
          href="/guardadas"
          className="mt-6 inline-block rounded-full bg-tinta px-6 py-3 font-medium text-cal hover:bg-palo-oscuro"
        >
          Ir a guardadas
        </Link>
      </div>
    );
  }

  const mensaje = `Hola, estoy comparando estas propiedades: ${props.map((p) => p.folio).join(", ")}. ¿Me dan más información?`;

  return (
    <>
      <div className="-mx-5 mt-8 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <table className="cifras w-full min-w-[640px] border-collapse text-left text-[15px]">
          <caption className="sr-only">Comparación de {props.length} propiedades</caption>
          <thead>
            <tr>
              <td className="sticky left-0 z-10 w-40 bg-cal sm:w-52" />
              {props.map((p) => (
                <th key={p.slug} scope="col" className="w-1/3 min-w-[200px] px-3 pb-5 align-top font-normal">
                  <div className="relative aspect-[4/3] overflow-hidden bg-cal-oscura">
                    {p.fotos[0] ? (
                      <Image
                        src={p.fotos[0]}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 360px, 220px"
                        className="object-cover"
                      />
                    ) : (
                      p.frente &&
                      p.fondo && (
                        <PlanoLote
                          frente={p.frente}
                          fondo={p.fondo}
                          orientacion={p.orientacion}
                          variante="completo"
                          className="absolute inset-0 m-auto h-[88%] w-auto"
                        />
                      )
                    )}
                  </div>
                  <Link
                    href={`/propiedades/${p.slug}`}
                    className="mt-3 block font-semibold hover:underline underline-offset-4"
                  >
                    {titulo(p)}
                  </Link>
                  <span className="mt-0.5 block text-lg font-semibold text-bugambilia">
                    {precio(p.precio, p.operacion)}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {FILAS.map((f) => (
              <tr key={f.titulo} className="border-t border-cantera">
                <th
                  scope="row"
                  className="sticky left-0 z-10 bg-cal py-2.5 pr-3 align-top font-normal text-tinta-suave"
                >
                  {f.titulo}
                  {f.nota && <span className="block text-[13px] leading-snug">{f.nota}</span>}
                </th>
                {props.map((p) => (
                  <td key={p.slug} className="px-3 py-2.5 align-top font-medium">
                    {f.valor(p)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
        <a
          href={enlaceWhatsApp(mensaje)}
          className="rounded-full bg-bugambilia px-7 py-3.5 text-lg font-medium text-white hover:bg-bugambilia-oscura"
        >
          Preguntar por estas {props.length}
        </a>
        <Link href="/guardadas" className="font-medium text-palo-oscuro hover:underline underline-offset-4">
          Cambiar cuáles comparo
        </Link>
      </div>
    </>
  );
}
