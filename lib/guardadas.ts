"use client";

import { useSyncExternalStore } from "react";

/**
 * Las propiedades que el visitante guarda, en su propio navegador: sin cuenta
 * ni registro. Se sincronizan entre pestañas.
 */

const CLAVE = "lindero:guardadas";
const VACIO: readonly string[] = Object.freeze([]);
const oyentes = new Set<() => void>();
let cache: readonly string[] | null = null;

function leer(): readonly string[] {
  if (cache) return cache;
  try {
    const crudo = JSON.parse(localStorage.getItem(CLAVE) ?? "[]");
    cache = Array.isArray(crudo) ? Object.freeze(crudo.filter((x) => typeof x === "string")) : VACIO;
  } catch {
    cache = VACIO;
  }
  return cache;
}

function escribir(slugs: string[]) {
  cache = Object.freeze(slugs);
  try {
    localStorage.setItem(CLAVE, JSON.stringify(slugs));
  } catch {
    // Navegación privada sin almacenamiento: se queda en memoria esta visita.
  }
  oyentes.forEach((o) => o());
}

function suscribir(oyente: () => void) {
  oyentes.add(oyente);
  const deOtraPestana = (e: StorageEvent) => {
    if (e.key === CLAVE) {
      cache = null;
      oyente();
    }
  };
  window.addEventListener("storage", deOtraPestana);
  return () => {
    oyentes.delete(oyente);
    window.removeEventListener("storage", deOtraPestana);
  };
}

/** Los slugs guardados; en el servidor y antes de hidratar, ninguno. */
export function useGuardadas(): readonly string[] {
  return useSyncExternalStore(suscribir, leer, () => VACIO);
}

export function alternarGuardada(slug: string) {
  const actuales = leer();
  escribir(actuales.includes(slug) ? actuales.filter((s) => s !== slug) : [slug, ...actuales]);
}

export function quitarGuardada(slug: string) {
  escribir(leer().filter((s) => s !== slug));
}
