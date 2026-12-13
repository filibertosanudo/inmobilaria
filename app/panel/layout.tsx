import type { Metadata } from "next";
import { MarcoPanel } from "@/components/panel/MarcoPanel";

export const metadata: Metadata = {
  title: { default: "Panel de asesores", template: "%s · Panel de asesores" },
  description: "Prospectos, visitas y propiedades de Lindero en un solo lugar.",
  robots: { index: false, follow: false },
};

/** El panel de los asesores: fuera del sitio público, con su propia navegación. */
export default function LayoutPanel({ children }: LayoutProps<"/panel">) {
  return <MarcoPanel>{children}</MarcoPanel>;
}
