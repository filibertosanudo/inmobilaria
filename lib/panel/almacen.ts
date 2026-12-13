"use client";

import { useSyncExternalStore } from "react";
import { fechaLarga, horaEnHermosillo, hoyEnHermosillo } from "@/lib/fechas";
import {
  ETAPAS,
  ASESORES,
  recorrer,
  sembrar,
  type CambioPropiedad,
  type DatosPanel,
  type Etapa,
  type EstadoVisita,
  type Interes,
  type Origen,
  type Prospecto,
  type Visita,
} from "@/lib/panel/datos";

/**
 * Los datos del panel en la demo: viven en el localStorage de quien la prueba,
 * así cada visitante tiene su propia copia y puede mover todo sin romper la de
 * nadie. Las pestañas abiertas se enteran de los cambios de las otras.
 *
 * Todas las escrituras pasan por `cambiar`, que es lo que en producción se
 * vuelve una llamada al servidor.
 */

const CLAVE = "lindero-panel";
const oyentes = new Set<() => void>();
let cache: DatosPanel | null = null;

function valido(x: unknown): x is DatosPanel {
  const d = x as DatosPanel;
  return Boolean(d && d.version === 1 && Array.isArray(d.prospectos) && Array.isArray(d.visitas));
}

function leer(): DatosPanel {
  if (cache) return cache;
  const hoy = hoyEnHermosillo();
  let datos: DatosPanel | null = null;
  try {
    const crudo = JSON.parse(localStorage.getItem(CLAVE) ?? "null");
    if (valido(crudo)) datos = recorrer(crudo, hoy);
  } catch {
    // Datos dañados o localStorage bloqueado: se empieza de nuevo.
  }
  cache = datos ?? sembrar(hoy);
  guardar(cache);
  return cache;
}

function guardar(datos: DatosPanel) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(datos));
  } catch {
    // Modo privado o sin espacio: la demo sigue funcionando en memoria.
  }
}

function suscribir(avisar: () => void) {
  oyentes.add(avisar);
  const deOtraPestana = (e: StorageEvent) => {
    if (e.key !== CLAVE) return;
    cache = null;
    avisar();
  };
  window.addEventListener("storage", deOtraPestana);
  return () => {
    oyentes.delete(avisar);
    window.removeEventListener("storage", deOtraPestana);
  };
}

/** Los datos del panel; `null` mientras se dibuja en el servidor. */
export function usePanel(): DatosPanel | null {
  return useSyncExternalStore(suscribir, leer, () => null);
}

function cambiar(fn: (d: DatosPanel) => DatosPanel) {
  cache = fn(leer());
  guardar(cache);
  oyentes.forEach((o) => o());
}

const nuevoId = (prefijo: string) =>
  `${prefijo}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function nota(texto: string, sistema = false) {
  return { id: nuevoId("n"), dia: hoyEnHermosillo(), hora: horaEnHermosillo(), texto, sistema };
}

function conProspecto(id: string, fn: (p: Prospecto) => Prospecto) {
  cambiar((d) => ({ ...d, prospectos: d.prospectos.map((p) => (p.id === id ? fn(p) : p)) }));
}

export function moverEtapa(id: string, etapa: Etapa) {
  const nombre = ETAPAS.find((e) => e.valor === etapa)!.nombre;
  conProspecto(id, (p) =>
    p.etapa === etapa ? p : { ...p, etapa, notas: [...p.notas, nota(`Pasó a ${nombre}.`, true)] },
  );
}

export function agregarNota(id: string, texto: string) {
  conProspecto(id, (p) => ({ ...p, notas: [...p.notas, nota(texto)] }));
}

export function programarSeguimiento(id: string, dia: string | null) {
  conProspecto(id, (p) => ({ ...p, seguimiento: dia }));
}

export function asignar(id: string, asesor: string) {
  const nombre = ASESORES.find((a) => a.id === asesor)?.nombre ?? asesor;
  conProspecto(id, (p) =>
    p.asesor === asesor ? p : { ...p, asesor, notas: [...p.notas, nota(`Se asignó a ${nombre}.`, true)] },
  );
}

export function cambiarEstadoVisita(id: string, estado: EstadoVisita) {
  cambiar((d) => ({ ...d, visitas: d.visitas.map((v) => (v.id === id ? { ...v, estado } : v)) }));
}

export function agendarVisita(v: Omit<Visita, "id" | "propio" | "estado">) {
  const visita: Visita = { ...v, id: nuevoId("v"), estado: "pendiente", propio: true };
  cambiar((d) => ({
    ...d,
    visitas: [...d.visitas, visita],
    prospectos: d.prospectos.map((p) =>
      p.id === v.prospecto
        ? {
            ...p,
            etapa: p.etapa === "nuevo" || p.etapa === "contactado" ? "visita" : p.etapa,
            notas: [...p.notas, nota(`Visita agendada el ${fechaLarga(v.dia)} a las ${v.hora}.`, true)],
          }
        : p,
    ),
  }));
  return visita.id;
}

export function cambiarPropiedad(slug: string, cambio: CambioPropiedad) {
  cambiar((d) => ({
    ...d,
    propiedades: { ...d.propiedades, [slug]: { ...d.propiedades[slug], ...cambio } },
  }));
}

/** Reparte los prospectos nuevos entre los asesores, al que tenga menos abiertos. */
function asesorConMenosCarga(d: DatosPanel): string {
  const abiertos = (id: string) =>
    d.prospectos.filter((p) => p.asesor === id && p.etapa !== "cerrado" && p.etapa !== "perdido").length;
  return [...ASESORES].sort((a, b) => abiertos(a.id) - abiertos(b.id))[0].id;
}

export type NuevoProspecto = {
  nombre: string;
  telefono: string;
  interes: Interes;
  origen: Origen;
  propiedad: string | null;
  presupuesto: number | null;
  mensaje: string;
  /** Si pidió visita desde el sitio. */
  visita?: { dia: string; hora: string };
  /** Si pidió aviso de una búsqueda: su URL. */
  busqueda?: string;
  /** Si pidió ver varias en una salida: cada casa con su hora. */
  recorrido?: { propiedad: string; dia: string; hora: string }[];
};

/** Un prospecto nuevo, desde el sitio o desde el panel. Devuelve su id. */
export function registrarProspecto(n: NuevoProspecto): string {
  const id = nuevoId("p");
  cambiar((d) => {
    const asesor = asesorConMenosCarga(d);
    const hoy = hoyEnHermosillo();
    const prospecto: Prospecto = {
      id,
      nombre: n.nombre.trim() || "Sin nombre",
      telefono: n.telefono.trim(),
      interes: n.interes,
      origen: n.origen,
      propiedad: n.propiedad,
      presupuesto: n.presupuesto,
      ...(n.busqueda && { busqueda: n.busqueda }),
      etapa: n.visita || n.recorrido?.length ? "visita" : "nuevo",
      asesor,
      creado: hoy,
      seguimiento: hoy,
      notas: [nota(n.mensaje, true)],
      propio: true,
    };
    const visitas = n.visita
      ? [
          ...d.visitas,
          {
            id: nuevoId("v"),
            prospecto: id,
            propiedad: n.propiedad ?? "",
            dia: n.visita.dia,
            hora: n.visita.hora,
            estado: "pendiente" as const,
            asesor,
            propio: true,
          },
        ]
      : n.recorrido?.length
        ? [
            ...d.visitas,
            ...n.recorrido.map((r) => ({
              id: nuevoId("v"),
              prospecto: id,
              propiedad: r.propiedad,
              dia: r.dia,
              hora: r.hora,
              estado: "pendiente" as const,
              asesor,
              propio: true,
            })),
          ]
        : d.visitas;
    return { ...d, prospectos: [prospecto, ...d.prospectos], visitas };
  });
  return id;
}

/** Vuelve a los datos de muestra. */
export function reiniciarDemo() {
  cambiar(() => sembrar(hoyEnHermosillo()));
}
