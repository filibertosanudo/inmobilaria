"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * El encabezado se queda pegado arriba, pero se esconde al bajar para dejarle
 * la pantalla a las fotos y reaparece en cuanto el visitante sube un poco.
 * Publica su altura visible en --encabezado para que los elementos fijos de
 * la página (el mapa, la columna de la ficha) se recorran y no queden debajo.
 */

/** Cuánto hay que desplazarse en un sentido antes de esconder o mostrar. */
const UMBRAL = 8;
/** Cerca del inicio de la página siempre se ve. */
const ZONA_INICIO = 80;

export function CabeceraFija({ children }: { children: ReactNode }) {
  const caja = useRef<HTMLDivElement>(null);
  const [oculta, setOculta] = useState(false);
  const [conBorde, setConBorde] = useState(false);

  useEffect(() => {
    let anterior = window.scrollY;
    let pendiente = false;
    const revisar = () => {
      pendiente = false;
      const y = window.scrollY;
      setConBorde(y > 4);
      // Si el teclado está en el menú, no se esconde.
      if (caja.current?.contains(document.activeElement)) {
        setOculta(false);
      } else if (y < ZONA_INICIO) {
        setOculta(false);
      } else if (y > anterior + UMBRAL) {
        setOculta(true);
      } else if (y < anterior - UMBRAL) {
        setOculta(false);
      } else {
        return;
      }
      anterior = y;
    };
    const alDesplazar = () => {
      if (!pendiente) {
        pendiente = true;
        requestAnimationFrame(revisar);
      }
    };
    window.addEventListener("scroll", alDesplazar, { passive: true });
    revisar();
    return () => window.removeEventListener("scroll", alDesplazar);
  }, []);

  useEffect(() => {
    const alto = caja.current?.offsetHeight ?? 0;
    const raiz = document.documentElement;
    raiz.style.setProperty("--encabezado", oculta ? "0px" : `${alto}px`);
    // El botón flotante de WhatsApp se esconde junto con el encabezado.
    raiz.dataset.encabezado = oculta ? "oculto" : "visible";
  }, [oculta]);

  return (
    <div
      ref={caja}
      onFocus={() => setOculta(false)}
      className={`sticky top-0 z-[1100] bg-cal transition-[translate,box-shadow] duration-300 ease-out motion-reduce:transition-none ${
        oculta ? "-translate-y-full" : "translate-y-0"
      } ${conBorde ? "shadow-[0_1px_0_var(--color-cantera)]" : ""}`}
    >
      {children}
    </div>
  );
}
