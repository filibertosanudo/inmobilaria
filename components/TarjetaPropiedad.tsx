import Image from "next/image";
import Link from "next/link";
import { FotoCompartida } from "@/components/FotoCompartida";
import { BotonGuardar } from "@/components/BotonGuardar";
import { PlanoLote } from "@/components/PlanoLote";
import { SelloTarjeta } from "@/components/SelloEstado";
import { banos, medidas, precio, titulo } from "@/lib/formato";
import type { Propiedad } from "@/lib/propiedades";

/** Una propiedad en una lista: foto, precio y lo que se pregunta primero. */
export function TarjetaPropiedad({ p, sizes }: { p: Propiedad; sizes: string }) {
  const nombre = titulo(p);
  return (
    <article className="group relative">
      <div className="relative aspect-[4/3] overflow-hidden bg-cal-oscura">
        {p.fotos[0] ? (
          <FotoCompartida slug={p.slug}>
            <Image src={p.fotos[0]} alt={nombre} fill sizes={sizes} className="object-cover" />
          </FotoCompartida>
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
        <SelloTarjeta p={p} />
        <BotonGuardar slug={p.slug} nombre={nombre} />
      </div>
      <div className="mt-3 flex items-start justify-between gap-4">
        <div>
          <p className="cifras text-lg font-semibold text-bugambilia">{precio(p.precio, p.operacion)}</p>
          <h3 className="mt-0.5 font-medium">
            <Link
              href={`/propiedades/${p.slug}`}
              className="after:absolute after:inset-0 group-hover:underline underline-offset-4"
            >
              {nombre}
            </Link>
          </h3>
          <p className="cifras mt-1 flex flex-wrap gap-x-3 text-[15px] text-tinta-suave">
            {p.tipo !== "terreno" && (
              <>
                <span>{p.recamaras} rec.</span>
                <span>{banos(p.banos)} baños</span>
              </>
            )}
            {p.tipo === "terreno" ? (
              <span>{p.terreno} m² de terreno</span>
            ) : (
              <span>{p.construccion} m² construidos</span>
            )}
          </p>
          {p.frente && p.fondo && (
            <p className="cifras mt-0.5 text-[15px] text-tinta-suave">
              Lote de {medidas(p)}, fachada al {p.orientacion}
            </p>
          )}
        </div>
        {p.frente && p.fondo && p.fotos[0] && (
          <PlanoLote
            frente={p.frente}
            fondo={p.fondo}
            orientacion={p.orientacion}
            className="mt-1 size-12 shrink-0"
          />
        )}
      </div>
    </article>
  );
}
