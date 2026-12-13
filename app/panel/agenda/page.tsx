import type { Metadata } from "next";
import { Agenda } from "@/components/panel/Agenda";

export const metadata: Metadata = { title: "Agenda" };

export default function PaginaAgenda() {
  return <Agenda />;
}
