import type { Metadata } from "next";
import { Suspense } from "react";
import { BuscadorConUrl, BuscadorEnEspera } from "@/components/Buscador";
import { negocio } from "@/lib/negocio";

export const metadata: Metadata = {
  title: `Casas, departamentos y terrenos en ${negocio.ciudad}`,
  description: `Busca por colonia, precio, recámaras y lo que necesitas: alberca, minisplits, paneles solares. Propiedades en venta y renta en ${negocio.ciudad}.`,
  alternates: { canonical: "/propiedades" },
};

export default function Propiedades() {
  return (
    <div className="mx-auto max-w-7xl px-5 pt-6 sm:px-8 lg:pt-12">
      {/*
        Los filtros se leen de la URL en el navegador. Mientras, se muestra la
        búsqueda de entrada, que es lo mismo que ve quien llega sin filtros.
      */}
      <Suspense fallback={<BuscadorEnEspera />}>
        <BuscadorConUrl />
      </Suspense>
    </div>
  );
}
