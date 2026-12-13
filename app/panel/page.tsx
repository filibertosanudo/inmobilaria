import type { Metadata } from "next";
import { Resumen } from "@/components/panel/Resumen";

export const metadata: Metadata = { title: "Resumen" };

export default function PaginaResumen() {
  return <Resumen />;
}
