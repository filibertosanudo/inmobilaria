"use client";

import "leaflet/dist/leaflet.css";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { ATRIBUCION, HERMOSILLO, MAPA_BASE, escaparHtml } from "@/components/MapaPropiedades";
import { COLONIAS } from "@/lib/propiedades";

/** Las colonias en el mapa, numeradas como en la lista; cada punto lleva a su colonia. */
export function MapaColonias({ className }: { className?: string }) {
  const contenedor = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    let vigente = true;
    let quitar: (() => void) | undefined;
    import("leaflet").then(({ default: L }) => {
      if (!vigente || !contenedor.current) return;
      const m = L.map(contenedor.current, {
        center: HERMOSILLO,
        zoom: 12,
        scrollWheelZoom: false,
        zoomSnap: 0.25,
      });
      L.tileLayer(MAPA_BASE, { attribution: ATRIBUCION, subdomains: "abcd", maxZoom: 19 }).addTo(m);
      COLONIAS.forEach((c, i) => {
        L.marker([c.lat, c.lng], {
          icon: L.divIcon({
            className: "pin-lindero",
            html: `<span class="pin-numero" aria-hidden="true">${i + 1}</span>`,
            iconSize: [28, 28],
            iconAnchor: [14, 14],
          }),
          title: `${i + 1}. ${c.nombre}`,
          alt: c.nombre,
          riseOnHover: true,
        })
          .bindTooltip(escaparHtml(c.nombre), {
            direction: "top",
            offset: [0, -14],
            className: "tip-colonia",
          })
          .on("click", () => router.push(`/colonias/${c.slug}`))
          .addTo(m);
      });
      m.fitBounds(L.latLngBounds(COLONIAS.map((c) => [c.lat, c.lng] as [number, number])), {
        padding: [40, 40],
        animate: false,
      });
      quitar = () => m.remove();
    });
    return () => {
      vigente = false;
      quitar?.();
    };
  }, [router]);

  return (
    <div className={`relative isolate overflow-hidden bg-cal-oscura ${className ?? ""}`}>
      <div ref={contenedor} className="absolute inset-0" role="region" aria-label="Mapa de colonias" />
    </div>
  );
}
