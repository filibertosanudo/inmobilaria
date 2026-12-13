import type { Metadata } from "next";
import { Inventario } from "@/components/panel/Inventario";

export const metadata: Metadata = { title: "Propiedades" };

export default function PaginaInventario() {
  return <Inventario />;
}
