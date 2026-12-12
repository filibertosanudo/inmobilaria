"use client";

import "leaflet/dist/leaflet.css";
import type * as Leaflet from "leaflet";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { banos, precio, precioCorto, titulo } from "@/lib/formato";
import { ubicacion, type Propiedad } from "@/lib/propiedades";

/**
 * Las propiedades en un mapa de Hermosillo, con su precio en cada marcador.
 * Leaflet se carga solo en el navegador; el mapa base es de CARTO, sobre
 * datos de OpenStreetMap.
 */

export const MAPA_BASE = "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";
export const ATRIBUCION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>';
export const HERMOSILLO: [number, number] = [29.1, -110.98];

const PLURAL = { casa: "casas", departamento: "departamentos", terreno: "terrenos" } as const;

/** Ancho aproximado de una etiqueta de precio, en píxeles, para saber si dos se enciman. */
const anchoEtiqueta = (texto: string) => 18 + texto.length * 8.5;

type Grupo = { miembros: Propiedad[]; lat: number; lng: number };

/**
 * Junta las propiedades cuyas etiquetas se enciman al zoom actual. Las
 * etiquetas cuelgan del punto con el mismo desplazamiento, así que basta con
 * comparar los puntos en pantalla.
 */
function agrupar(mapa: Leaflet.Map, propiedades: Propiedad[], zoom: number): Grupo[] {
  const puntos = propiedades.map((p) => {
    const { lat, lng } = ubicacion(p);
    const px = mapa.project([lat, lng], zoom);
    return { p, lat, lng, x: px.x, y: px.y, ancho: anchoEtiqueta(precioCorto(p.precio, p.operacion)) };
  });
  const seEnciman = (a: (typeof puntos)[number], b: (typeof puntos)[number]) =>
    Math.abs(a.x - b.x) < (a.ancho + b.ancho) / 2 + 4 && Math.abs(a.y - b.y) < 32;
  const grupos: (typeof puntos)[] = [];
  for (const punto of puntos) {
    const juntos = grupos.filter((g) => g.some((otro) => seEnciman(punto, otro)));
    // Si toca a varios grupos, se vuelven uno solo.
    const unido = juntos.flat().concat(punto);
    for (const g of juntos) grupos.splice(grupos.indexOf(g), 1);
    grupos.push(unido);
  }
  return grupos.map((g) => ({
    miembros: g.map((x) => x.p),
    lat: g.reduce((s, x) => s + x.lat, 0) / g.length,
    lng: g.reduce((s, x) => s + x.lng, 0) / g.length,
  }));
}

export const escaparHtml = (t: string) =>
  t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function MapaPropiedades({
  propiedades,
  className,
  conTarjeta = true,
}: {
  propiedades: Propiedad[];
  className?: string;
  /** Al tocar un marcador, una tarjeta con la foto y el enlace a la ficha. */
  conTarjeta?: boolean;
}) {
  const contenedor = useRef<HTMLDivElement>(null);
  const mapa = useRef<Leaflet.Map | null>(null);
  const capa = useRef<Leaflet.LayerGroup | null>(null);
  const [L, setL] = useState<typeof Leaflet | null>(null);
  const [elegida, setElegida] = useState<string | null>(null);
  const [zoom, setZoom] = useState(12);

  // Crear el mapa una sola vez.
  useEffect(() => {
    let vigente = true;
    import("leaflet").then((modulo) => {
      if (!vigente || !contenedor.current) return;
      const leaflet = modulo.default;
      const m = leaflet.map(contenedor.current, {
        center: HERMOSILLO,
        zoom: 12,
        scrollWheelZoom: false,
        zoomSnap: 0.25,
      });
      leaflet
        .tileLayer(MAPA_BASE, {
          attribution: ATRIBUCION,
          subdomains: "abcd",
          maxZoom: 19,
        })
        .addTo(m);
      capa.current = leaflet.layerGroup().addTo(m);
      m.on("zoomend", () => setZoom(m.getZoom()));
      mapa.current = m;
      setL(leaflet);
    });
    return () => {
      vigente = false;
      mapa.current?.remove();
      mapa.current = null;
    };
  }, []);

  const clave = propiedades.map((p) => p.slug).join(",");

  // Los marcadores, cada vez que cambian los resultados, la elegida o el zoom.
  useEffect(() => {
    if (!L || !mapa.current || !capa.current) return;
    capa.current.clearLayers();
    const m = mapa.current;
    for (const grupo of agrupar(m, propiedades, zoom)) {
      if (grupo.miembros.length > 1) {
        const tipos = new Set(grupo.miembros.map((x) => x.tipo));
        const nombre = tipos.size === 1 ? PLURAL[grupo.miembros[0].tipo] : "propiedades";
        const texto = `${grupo.miembros.length} ${nombre}`;
        const activa = grupo.miembros.some((x) => x.slug === elegida);
        L.marker([grupo.lat, grupo.lng], {
          icon: L.divIcon({
            className: "pin-lindero",
            html: `<span class="pin-precio grupo${activa ? " activa" : ""}">${escaparHtml(texto)}</span>`,
            iconSize: [0, 0],
            iconAnchor: [0, 0],
          }),
          title: `${texto}: ${grupo.miembros.map((x) => precioCorto(x.precio, x.operacion)).join(", ")}. Acercar`,
          zIndexOffset: activa ? 1000 : 500,
          riseOnHover: true,
          keyboard: conTarjeta,
          interactive: conTarjeta,
        })
          .on("click", () =>
            m.fitBounds(
              L.latLngBounds(
                grupo.miembros.map((x) => {
                  const { lat, lng } = ubicacion(x);
                  return [lat, lng] as [number, number];
                }),
              ),
              { padding: [80, 80], maxZoom: 18 },
            ),
          )
          .addTo(capa.current);
        continue;
      }
      const p = grupo.miembros[0];
      const activa = p.slug === elegida;
      const icono = L.divIcon({
        className: "pin-lindero",
        html: `<span class="pin-precio${activa ? " activa" : ""}">${escaparHtml(precioCorto(p.precio, p.operacion))}</span>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });
      L.marker([grupo.lat, grupo.lng], {
        icon: icono,
        title: `${titulo(p)}, ${precio(p.precio, p.operacion)}`,
        zIndexOffset: activa ? 1000 : 0,
        riseOnHover: true,
        keyboard: conTarjeta,
        interactive: conTarjeta,
      })
        .on("click", () => setElegida(p.slug))
        .addTo(capa.current);
    }
    return () => {
      capa.current?.clearLayers();
    };
  }, [L, clave, elegida, conTarjeta, zoom]); // eslint-disable-line react-hooks/exhaustive-deps

  // Encuadrar cuando cambian los resultados (no al elegir una).
  useEffect(() => {
    if (!L || !mapa.current || propiedades.length === 0) return;
    const limites = L.latLngBounds(
      propiedades.map((p) => {
        const { lat, lng } = ubicacion(p);
        return [lat, lng] as [number, number];
      }),
    );
    mapa.current.fitBounds(limites, {
      padding: [48, 48],
      maxZoom: 16,
      animate: false,
    });
  }, [L, clave]); // eslint-disable-line react-hooks/exhaustive-deps

  const p = conTarjeta ? propiedades.find((x) => x.slug === elegida) : undefined;

  return (
    <div className={`relative isolate overflow-hidden bg-cal-oscura ${className ?? ""}`}>
      <div ref={contenedor} className="absolute inset-0" aria-label="Mapa de propiedades" role="region" />
      {p && (
        <div className="absolute inset-x-3 bottom-3 z-[1000] flex gap-3 bg-cal p-3 shadow-[0_8px_30px_-8px_rgb(31_42_36/0.5)] sm:right-auto sm:w-[380px]">
          <div className="relative aspect-[4/3] w-28 shrink-0 bg-cal-oscura">
            {p.fotos[0] && <Image src={p.fotos[0]} alt="" fill sizes="112px" className="object-cover" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="cifras font-semibold text-bugambilia">{precio(p.precio, p.operacion)}</p>
            <Link href={`/propiedades/${p.slug}`} className="font-medium hover:underline underline-offset-4">
              {titulo(p)}
            </Link>
            <p className="cifras mt-0.5 text-[14px] text-tinta-suave">
              {p.tipo === "terreno"
                ? `${p.terreno}\u00a0m² de terreno`
                : `${p.recamaras}\u00a0rec., ${banos(p.banos)}\u00a0baños, ${p.construccion}\u00a0m²`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setElegida(null)}
            aria-label="Cerrar"
            className="-mt-1 -mr-1 grid size-8 shrink-0 place-items-center text-xl leading-none text-tinta-suave hover:text-tinta"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
