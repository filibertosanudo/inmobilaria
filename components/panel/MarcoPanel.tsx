"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { reiniciarDemo } from "@/lib/panel/almacen";

const SECCIONES = [
  { href: "/panel", nombre: "Resumen", icono: "M3 12l9-8 9 8M5 10v10h5v-6h4v6h5V10" },
  {
    href: "/panel/prospectos",
    nombre: "Prospectos",
    icono:
      "M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M22 19v-1a4 4 0 0 0-3-3.9M16 3.1a3.5 3.5 0 0 1 0 6.8",
  },
  { href: "/panel/agenda", nombre: "Agenda", icono: "M4 5h16v15H4zM4 9h16M8 3v4M16 3v4" },
  { href: "/panel/propiedades", nombre: "Propiedades", icono: "M4 21V8l8-5 8 5v13M9 21v-6h6v6" },
];

function Icono({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

function activa(ruta: string, href: string) {
  return href === "/panel" ? ruta === "/panel" : ruta.startsWith(href);
}

/** Aviso de que es una demo, con el botón para volver a empezar. */
function AvisoDemo({ compacto = false }: { compacto?: boolean }) {
  const [listo, setListo] = useState(false);
  return (
    <div
      className={
        compacto ? "flex items-center gap-3 text-[13px]" : "rounded-xl border border-cantera p-3 text-[13px]"
      }
    >
      <p className="text-tinta-suave">
        {compacto
          ? "Demo en tu navegador."
          : "Demo: los datos viven solo en tu navegador. Muévelos sin miedo."}
      </p>
      <button
        type="button"
        onClick={() => {
          reiniciarDemo();
          setListo(true);
          setTimeout(() => setListo(false), 2000);
        }}
        className={`shrink-0 font-medium text-palo-oscuro underline-offset-4 hover:underline ${compacto ? "" : "mt-2"}`}
      >
        {listo ? "Listo, como nuevo" : "Reiniciar demo"}
      </button>
    </div>
  );
}

export function MarcoPanel({ children }: { children: ReactNode }) {
  const ruta = usePathname();
  return (
    <div className="flex min-h-dvh flex-1 flex-col lg:flex-row">
      {/* Computadora: barra lateral */}
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-cantera bg-cal-oscura px-4 py-6 lg:flex">
        <Link href="/panel" className="px-2">
          <span className="ancho block text-lg font-bold tracking-wide">LINDERO</span>
          <span className="block text-[13px] text-tinta-suave">Panel de asesores</span>
        </Link>
        <nav aria-label="Panel" className="mt-8 space-y-1">
          {SECCIONES.map((s) => (
            <Link
              key={s.href}
              href={s.href}
              aria-current={activa(ruta, s.href) ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg px-2 py-2 text-[15px] ${
                activa(ruta, s.href) ? "bg-tinta text-cal" : "hover:bg-cal"
              }`}
            >
              <Icono d={s.icono} />
              {s.nombre}
            </Link>
          ))}
        </nav>
        <div className="mt-auto space-y-4">
          <AvisoDemo />
          <div className="flex items-center gap-3 px-2">
            <span
              className="grid size-9 place-items-center rounded-full bg-palo-oscuro text-[13px] font-semibold text-white"
              aria-hidden="true"
            >
              MF
            </span>
            <span className="text-[14px] leading-tight">
              Mariana Félix
              <span className="block text-tinta-suave">Asesora</span>
            </span>
          </div>
          <Link href="/" className="block px-2 text-[14px] text-tinta-suave hover:text-tinta hover:underline">
            Ver el sitio público
          </Link>
        </div>
      </aside>

      {/* Celular: barra de arriba */}
      <header className="flex items-center justify-between gap-4 border-b border-cantera bg-cal-oscura px-5 py-3 lg:hidden">
        <Link href="/panel" className="leading-tight">
          <span className="ancho block font-bold tracking-wide">LINDERO</span>
          <span className="block text-[12px] text-tinta-suave">Panel de asesores</span>
        </Link>
        <AvisoDemo compacto />
      </header>

      <main className="min-w-0 flex-1 px-5 pt-6 pb-28 sm:px-8 lg:px-10 lg:pt-8 lg:pb-12">{children}</main>

      {/* Celular: pestañas abajo, al alcance del pulgar */}
      <nav
        aria-label="Panel"
        className="fixed inset-x-0 bottom-0 z-[1000] grid grid-cols-4 border-t border-cantera bg-cal pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {SECCIONES.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            aria-current={activa(ruta, s.href) ? "page" : undefined}
            className={`flex flex-col items-center gap-0.5 py-2 text-[12px] ${
              activa(ruta, s.href) ? "font-semibold text-tinta" : "text-tinta-suave"
            }`}
          >
            <Icono d={s.icono} />
            {s.nombre}
          </Link>
        ))}
      </nav>
    </div>
  );
}
