import type { Metadata } from "next";
import { TableroProspectos } from "@/components/panel/TableroProspectos";

export const metadata: Metadata = { title: "Prospectos" };

export default function PaginaProspectos() {
  return <TableroProspectos />;
}
