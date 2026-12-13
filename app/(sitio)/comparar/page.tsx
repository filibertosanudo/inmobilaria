import type { Metadata } from "next";
import { Suspense } from "react";
import { ComparadorConUrl } from "@/components/Comparador";

export const metadata: Metadata = {
  title: "Comparar propiedades",
  robots: { index: false },
};

export default function Comparar() {
  return (
    <div className="mx-auto max-w-7xl px-5 pt-6 sm:px-8 lg:pt-12">
      <h1 className="semiancho text-3xl font-semibold sm:text-4xl">Comparar</h1>
      {/* Cuáles se comparan viene en la URL, para poder compartir la comparación. */}
      <Suspense fallback={<p className="mt-6 text-tinta-suave">Cargando la comparación…</p>}>
        <ComparadorConUrl />
      </Suspense>
    </div>
  );
}
