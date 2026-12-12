"use client";

import Link from "next/link";
import { alternarGuardada, useGuardadas } from "@/lib/guardadas";

function Marcador({ lleno }: { lleno: boolean }) {
  return (
    <svg viewBox="0 0 16 20" className="h-[1.05em] w-auto" aria-hidden="true">
      <path
        d="M2 1.5h12v17l-6-4.2-6 4.2z"
        fill={lleno ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Guardar una propiedad para verla después o compararla. "sobreFoto" va en la
 * esquina de la foto de una tarjeta; "boton" va en la ficha.
 */
export function BotonGuardar({
  slug,
  nombre,
  variante = "sobreFoto",
}: {
  slug: string;
  nombre: string;
  variante?: "sobreFoto" | "boton";
}) {
  const guardada = useGuardadas().includes(slug);
  const accion = guardada ? `Quitar ${nombre} de guardadas` : `Guardar ${nombre}`;

  if (variante === "boton") {
    return (
      <button
        type="button"
        onClick={() => alternarGuardada(slug)}
        aria-pressed={guardada}
        className="inline-flex items-center gap-2 rounded-full border border-cantera px-4 py-2 font-medium hover:border-tinta"
      >
        <Marcador lleno={guardada} />
        {guardada ? "Guardada" : "Guardar"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => alternarGuardada(slug)}
      aria-pressed={guardada}
      aria-label={accion}
      title={accion}
      className={`absolute top-3 right-3 z-10 grid size-10 place-items-center rounded-full text-lg ${
        guardada ? "bg-tinta text-cal" : "bg-cal/90 text-tinta hover:bg-cal"
      }`}
    >
      <Marcador lleno={guardada} />
    </button>
  );
}

/** El enlace del encabezado, con cuántas hay guardadas. */
export function EnlaceGuardadas() {
  const n = useGuardadas().length;
  return (
    <Link
      href="/guardadas"
      className="cifras inline-flex items-center gap-1.5 hover:underline underline-offset-4"
    >
      <Marcador lleno={n > 0} />
      {/* En el celular solo el ícono y el número, para que quepa el menú. */}
      <span className="sr-only sm:not-sr-only">Guardadas</span>
      {n > 0 && (
        <span className="font-semibold">
          <span className="sr-only">: </span>
          {n}
        </span>
      )}
    </Link>
  );
}
