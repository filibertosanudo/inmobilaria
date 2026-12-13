import type { Metadata } from "next";
import { Precalificador } from "@/components/Precalificador";
import { negocio } from "@/lib/negocio";

export const metadata: Metadata = {
  title: `¿Hasta cuánto te alcanza para una casa en ${negocio.ciudad}?`,
  description:
    "Con lo que ganas y lo que tienes ahorrado, calcula el precio tope de tu casa, la mensualidad y el enganche, y mira las casas que ya te alcanzan.",
  alternates: { canonical: "/credito" },
};

export default function Credito() {
  return (
    <div className="mx-auto max-w-7xl px-5 pt-6 pb-10 sm:px-8 lg:pt-12">
      <h1 className="semiancho text-3xl font-semibold sm:text-4xl">¿Hasta cuánto te alcanza?</h1>
      <p className="mt-3 mb-10 max-w-xl text-lg text-tinta-suave">
        Antes de enamorarte de una casa: con lo que ganas y lo que tienes ahorrado, el precio que te puede
        prestar un banco.
      </p>
      <Precalificador />
    </div>
  );
}
