import { ViewTransition, type ReactNode } from "react";

/**
 * Marca la foto principal de una propiedad para que, al navegar, la misma foto
 * crezca de la tarjeta a la ficha (y regrese al volver). Solo debe haber una
 * por propiedad en cada página.
 */
export function FotoCompartida({ slug, children }: { slug: string; children: ReactNode }) {
  return (
    <ViewTransition name={`foto-${slug}`} share="morph" default="none">
      {children}
    </ViewTransition>
  );
}
