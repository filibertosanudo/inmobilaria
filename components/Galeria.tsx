"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { FotoCompartida } from "@/components/FotoCompartida";

/**
 * Las fotos de la ficha. En el celular se deslizan con el dedo; en pantallas
 * grandes se ven en mosaico. Al tocar una se abre en pantalla completa, donde
 * también se desliza o se cambia con las flechas del teclado.
 */

/** Índice de la foto que ocupa el centro de una pista con desplazamiento horizontal. */
function fotoVisible(pista: HTMLElement) {
  return Math.round(pista.scrollLeft / pista.clientWidth);
}

function irA(pista: HTMLElement | null, i: number, suave = true) {
  pista?.scrollTo({ left: i * pista.clientWidth, behavior: suave ? "smooth" : "instant" });
}

export function Galeria({ fotos, nombre, slug }: { fotos: string[]; nombre: string; slug: string }) {
  const pista = useRef<HTMLDivElement>(null);
  const [actual, setActual] = useState(0);
  const [abierta, setAbierta] = useState<number | null>(null);
  const total = fotos.length;
  const textoFoto = (i: number) => `${nombre}, foto ${i + 1} de ${total}`;

  const alDesplazar = useCallback(() => {
    if (pista.current) setActual(fotoVisible(pista.current));
  }, []);

  return (
    <>
      <div className="relative mt-5">
        <div
          ref={pista}
          onScroll={alDesplazar}
          className="-mx-5 flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-[2fr_1fr] sm:gap-2 sm:overflow-visible [&::-webkit-scrollbar]:hidden"
        >
          {fotos.map((f, i) => {
            const foto = (
              <Image
                src={f}
                alt={textoFoto(i)}
                fill
                preload={i === 0}
                sizes={i === 0 ? "(min-width: 640px) 66vw, 100vw" : "(min-width: 640px) 33vw, 100vw"}
                className="object-cover"
              />
            );
            return (
              <button
                key={f}
                type="button"
                onClick={() => setAbierta(i)}
                aria-label={`Ver en pantalla completa: ${textoFoto(i)}`}
                className={`relative aspect-[4/3] w-full shrink-0 cursor-zoom-in snap-center bg-cal-oscura ${
                  i === 0 ? "sm:row-span-2" : i > 2 ? "sm:hidden" : ""
                }`}
              >
                {i === 0 ? <FotoCompartida slug={slug}>{foto}</FotoCompartida> : foto}
              </button>
            );
          })}
        </div>
        {total > 1 && (
          <>
            {/* En el celular, cuál foto se ve; en pantallas grandes, el atajo para verlas todas. */}
            <p
              aria-hidden="true"
              className="cifras pointer-events-none absolute right-3 bottom-3 rounded-full bg-tinta/80 px-3 py-1 text-[14px] text-cal sm:hidden"
            >
              {actual + 1} / {total}
            </p>
            <button
              type="button"
              onClick={() => setAbierta(0)}
              className="absolute bottom-3 left-3 hidden rounded-full bg-cal px-4 py-2 text-[15px] font-medium shadow-[0_4px_14px_-4px_rgb(31_42_36/0.4)] hover:bg-cal-oscura sm:block"
            >
              Ver las {total} fotos
            </button>
          </>
        )}
      </div>
      {abierta !== null && (
        <Visor fotos={fotos} inicio={abierta} textoFoto={textoFoto} alCerrar={() => setAbierta(null)} />
      )}
    </>
  );
}

function Visor({
  fotos,
  inicio,
  textoFoto,
  alCerrar,
}: {
  fotos: string[];
  inicio: number;
  textoFoto: (i: number) => string;
  alCerrar: () => void;
}) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const pista = useRef<HTMLDivElement>(null);
  const [actual, setActual] = useState(inicio);
  const total = fotos.length;

  useEffect(() => {
    const d = dialogo.current;
    if (!d) return;
    d.showModal();
    irA(pista.current, inicio, false);
    // Que la página de atrás no se desplace mientras se ven las fotos.
    const raiz = document.documentElement;
    const antes = raiz.style.overflow;
    raiz.style.overflow = "hidden";
    return () => {
      raiz.style.overflow = antes;
    };
  }, [inicio]);

  const mover = (paso: number) => irA(pista.current, Math.min(total - 1, Math.max(0, actual + paso)));

  return (
    <dialog
      ref={dialogo}
      aria-label="Fotos en pantalla completa"
      onClose={alCerrar}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") mover(1);
        if (e.key === "ArrowLeft") mover(-1);
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-tinta p-0 text-cal backdrop:bg-tinta"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between px-5 py-3">
          <p className="cifras text-[15px]" aria-live="polite">
            {actual + 1} de {total}
          </p>
          <button
            type="button"
            onClick={() => dialogo.current?.close()}
            className="rounded-full px-4 py-2 text-[15px] font-medium hover:bg-cal/10"
            autoFocus
          >
            Cerrar
          </button>
        </div>
        <div className="relative min-h-0 flex-1">
          <div
            ref={pista}
            onScroll={() => pista.current && setActual(fotoVisible(pista.current))}
            className="flex h-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {fotos.map((f, i) => (
              <div key={f} className="relative h-full w-full shrink-0 snap-center">
                <Image
                  src={f}
                  alt={textoFoto(i)}
                  fill
                  sizes="100vw"
                  quality={85}
                  className="object-contain"
                />
              </div>
            ))}
          </div>
          {total > 1 && (
            <>
              <BotonFlecha
                lado="izquierda"
                onClick={() => mover(-1)}
                desactivado={actual === 0}
                etiqueta="Foto anterior"
              />
              <BotonFlecha
                lado="derecha"
                onClick={() => mover(1)}
                desactivado={actual === total - 1}
                etiqueta="Foto siguiente"
              />
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}

function BotonFlecha({
  lado,
  onClick,
  desactivado,
  etiqueta,
}: {
  lado: "izquierda" | "derecha";
  onClick: () => void;
  desactivado: boolean;
  etiqueta: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={desactivado}
      aria-label={etiqueta}
      className={`absolute top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-cal/10 hover:bg-cal/20 disabled:opacity-30 sm:grid ${
        lado === "izquierda" ? "left-4" : "right-4"
      }`}
    >
      <svg
        viewBox="0 0 10 10"
        className={`size-4 ${lado === "izquierda" ? "rotate-180" : ""}`}
        aria-hidden="true"
      >
        <path d="M3 1 L7 5 L3 9" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    </button>
  );
}
