"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Una hoja que entra por la derecha en la computadora y ocupa la pantalla en
 * el celular. Es un <dialog> modal: atrapa el foco, cierra con Escape y
 * devuelve el foco a lo que la abrió.
 */
export function Hoja({
  abierta,
  alCerrar,
  titulo,
  children,
  ancho = "max-w-xl",
}: {
  abierta: boolean;
  alCerrar: () => void;
  titulo: string;
  children: ReactNode;
  ancho?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierta && !d.open) {
      d.showModal();
      document.documentElement.style.overflow = "hidden";
    }
    if (!abierta && d.open) d.close();
  }, [abierta]);
  // Si la hoja desaparece abierta (por ejemplo, al navegar), la página vuelve a desplazarse.
  useEffect(() => () => void (document.documentElement.style.overflow = ""), []);

  return (
    <dialog
      ref={ref}
      aria-label={titulo}
      onClose={() => {
        document.documentElement.style.overflow = "";
        alCerrar();
      }}
      onClick={(e) => {
        // Un clic en el fondo oscuro (fuera del contenido) cierra la hoja.
        if (e.target === ref.current) ref.current?.close();
      }}
      className={`m-0 ml-auto h-dvh max-h-none w-full ${ancho} overflow-y-auto bg-cal text-tinta backdrop:bg-tinta/40 sm:border-l sm:border-cantera`}
    >
      {abierta && (
        <div className="px-5 pt-4 pb-10 sm:px-7">
          <div className="sticky top-0 z-10 -mx-5 flex justify-end bg-cal/95 px-5 py-2 backdrop-blur sm:-mx-7 sm:px-7">
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="rounded-full border border-cantera px-4 py-1.5 text-[14px] font-medium hover:border-tinta"
            >
              Cerrar
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
