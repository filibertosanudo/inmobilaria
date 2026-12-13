import type { Metadata } from "next";
import { ListaGuardadas } from "@/components/ListaGuardadas";

export const metadata: Metadata = {
  title: "Propiedades guardadas",
  robots: { index: false },
};

export default function Guardadas() {
  return (
    <div className="mx-auto max-w-7xl px-5 pt-6 sm:px-8 lg:pt-12">
      <h1 className="semiancho text-3xl font-semibold sm:text-4xl">Guardadas</h1>
      <ListaGuardadas />
    </div>
  );
}
